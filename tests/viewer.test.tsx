import assert from "node:assert/strict"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"
import { AnalogSimulationViewer, SimulationViewer } from "../src"
import {
  acCircuit,
  multipleSimulations as allCircuits,
  biasCircuit,
  transientCircuit,
} from "../fixtures/circuit-to-svg"
import { channelCircuit } from "./fixtures/channel-eye"
import { readValue } from "../src/components/measurements"

test("compact measurement labels normalize prefix boundaries and degree symbols", () => {
  assert.equal(readValue(0.000999999999, "V"), "1 mV")
  assert.equal(readValue(-999.999999, "V"), "-1 kV")
  assert.equal(readValue(-45, "°"), "-45°")
})

test("server rendering produces native charts and no image/transform navigation", () => {
  const html = renderToStaticMarkup(
    <SimulationViewer circuitJson={transientCircuit} />,
  )
  assert.match(html, /<svg/)
  assert.match(html, /Voltage versus Time/)
  assert.match(html, /Current versus Time/)
  assert.doesNotMatch(html, /<img|blob:|cursor:grab|matrix\(/)
})

test("loading, absent experiments, pending results and render errors have distinct states", () => {
  assert.match(
    renderToStaticMarkup(<SimulationViewer circuitJson={[]} isLoading />),
    /Running simulation/,
  )
  assert.match(
    renderToStaticMarkup(<SimulationViewer circuitJson={[]} />),
    /No simulation found/,
  )
  assert.match(
    renderToStaticMarkup(
      <SimulationViewer circuitJson={[transientCircuit[0]!]} />,
    ),
    /No recorded results/,
  )
  const error = renderToStaticMarkup(
    <SimulationViewer
      circuitJson={transientCircuit}
      simulationExperimentId="missing"
    />,
  )
  assert.match(error, /role="alert"/)
  assert.match(error, /Unable to display simulation/)
  assert.doesNotMatch(error, /No simulation found/)
})

test("DC operating points render as a measurement table", () => {
  const html = renderToStaticMarkup(
    <SimulationViewer circuitJson={biasCircuit} />,
  )
  assert.match(html, /DC operating points/)
  assert.match(html, /3.3 V/)
  assert.match(html, /1.2 A/)
  assert.doesNotMatch(html, /class="simv-plot"/)
})

test("AC defaults to linked magnitude and phase, with a controlled single-pane option", () => {
  const both = renderToStaticMarkup(
    <SimulationViewer circuitJson={acCircuit} />,
  )
  assert.match(both, /Voltage versus Frequency/)
  assert.match(both, /Phase versus Frequency/)
  const phase = renderToStaticMarkup(
    <SimulationViewer
      circuitJson={acCircuit}
      acSweepView="phase"
      theme="dark"
    />,
  )
  assert.match(phase, /data-theme="dark"/)
  assert.match(phase, /Phase versus Frequency/)
  assert.doesNotMatch(phase, /Voltage versus Frequency/)
})

test("compatibility export uses the same independent viewer", () => {
  assert.equal(AnalogSimulationViewer, SimulationViewer)
  assert.match(
    renderToStaticMarkup(
      <AnalogSimulationViewer
        circuitJson={transientCircuit}
        hideSchematic={false}
      />,
    ),
    /Voltage versus Time/,
  )
})

test("hosts can render controlled results without selectors or application chrome", () => {
  const html = renderToStaticMarkup(
    <SimulationViewer
      circuitJson={allCircuits}
      simulationExperimentId="simulation_experiment_ac_decade_sweep"
      acSweepView="phase"
      showControls={false}
      showGrid={false}
      height={300}
    />,
  )
  assert.match(html, /Phase versus Frequency/)
  assert.doesNotMatch(
    html,
    /<select|<aside|<header|<footer|Export CSV|Display settings|Compare/,
  )
  assert.equal([...html.matchAll(/<svg /g)].length, 1)
  assert.match(html, /height:300px/)
})

test("a host can select an eye without displaying result controls", () => {
  const html = renderToStaticMarkup(
    <SimulationViewer
      circuitJson={channelCircuit}
      eyeDiagramId="receiver-eye"
      showControls={false}
    />,
  )
  assert.match(html, /42 eye windows/)
  assert.doesNotMatch(html, /<select/)
  assert.equal(
    [...html.matchAll(/data-series-id="receiver-recording"/g)].length,
    42,
  )
})

test("multiple server-rendered viewers have unique clipping identifiers", () => {
  const html = renderToStaticMarkup(
    <>
      <SimulationViewer circuitJson={transientCircuit} />
      <SimulationViewer circuitJson={transientCircuit} />
    </>,
  )
  const ids = [...html.matchAll(/<clipPath id="([^"]+)"/g)].map(
    (match) => match[1],
  )
  assert.equal(ids.length, 4)
  assert.equal(new Set(ids).size, 4)
})
