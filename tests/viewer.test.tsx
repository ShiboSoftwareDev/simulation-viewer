import assert from "node:assert/strict"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"
import { AnalogSimulationViewer, SimulationViewer } from "../src"
import { acCircuit, biasCircuit, transientCircuit } from "../demo/fixtures"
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
  assert.match(html, /2.5 nA/)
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
