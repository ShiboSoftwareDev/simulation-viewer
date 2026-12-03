import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { channelCircuit } from "../examples/data/channel-eye"
import {
  acCircuit,
  multipleSimulations as allCircuits,
  biasCircuit,
  transientCircuit,
} from "../examples/data/circuit-to-svg"
import { AnalogSimulationViewer, SimulationViewer } from "../lib"
import { readValue } from "../lib/utils/measurements"

test("compact measurement labels normalize prefix boundaries and degree symbols", () => {
  expect(readValue(0.000999999999, "V")).toBe("1 mV")
  expect(readValue(-999.999999, "V")).toBe("-1 kV")
  expect(readValue(-45, "°")).toBe("-45°")
})

test("server rendering produces native charts and no image/transform navigation", () => {
  const html = renderToStaticMarkup(
    <SimulationViewer circuitJson={transientCircuit} />,
  )
  expect(html).toMatch(/<svg/)
  expect(html).toMatch(/Voltage versus Time/)
  expect(html).toMatch(/Current versus Time/)
  expect(html).not.toMatch(/<img|blob:|cursor:grab|matrix\(/)
})

test("loading, absent experiments, pending results and render errors have distinct states", () => {
  expect(
    renderToStaticMarkup(<SimulationViewer circuitJson={[]} isLoading />),
  ).toMatch(/Running simulation/)
  expect(renderToStaticMarkup(<SimulationViewer circuitJson={[]} />)).toMatch(
    /No simulation found/,
  )
  expect(
    renderToStaticMarkup(
      <SimulationViewer circuitJson={[transientCircuit[0]!]} />,
    ),
  ).toMatch(/No recorded results/)
  const error = renderToStaticMarkup(
    <SimulationViewer
      circuitJson={transientCircuit}
      simulationExperimentId="missing"
    />,
  )
  expect(error).toMatch(/role="alert"/)
  expect(error).toMatch(/Unable to display simulation/)
  expect(error).not.toMatch(/No simulation found/)
})

test("DC operating points render as a measurement table", () => {
  const html = renderToStaticMarkup(
    <SimulationViewer circuitJson={biasCircuit} />,
  )
  expect(html).toMatch(/DC operating points/)
  expect(html).toMatch(/3.3 V/)
  expect(html).toMatch(/1.2 A/)
  expect(html).not.toMatch(/class="simv-plot"/)
})

test("AC defaults to linked magnitude and phase, with a controlled single-pane option", () => {
  const both = renderToStaticMarkup(
    <SimulationViewer circuitJson={acCircuit} />,
  )
  expect(both).toMatch(/Voltage versus Frequency/)
  expect(both).toMatch(/Phase versus Frequency/)
  const phase = renderToStaticMarkup(
    <SimulationViewer
      circuitJson={acCircuit}
      acSweepView="phase"
      theme="dark"
    />,
  )
  expect(phase).toMatch(/data-theme="dark"/)
  expect(phase).toMatch(/Phase versus Frequency/)
  expect(phase).not.toMatch(/Voltage versus Frequency/)
})

test("compatibility export uses the same independent viewer", () => {
  expect(AnalogSimulationViewer).toBe(SimulationViewer)
  expect(
    renderToStaticMarkup(
      <AnalogSimulationViewer
        circuitJson={transientCircuit}
        hideSchematic={false}
      />,
    ),
  ).toMatch(/Voltage versus Time/)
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
  expect(html).toMatch(/Phase versus Frequency/)
  expect(html).not.toMatch(
    /<select|<aside|<header|<footer|Export CSV|Display settings|Compare/,
  )
  expect([...html.matchAll(/<svg /g)].length).toBe(1)
  expect(html).toMatch(/height:300px/)
})

test("a host can select an eye without displaying result controls", () => {
  const html = renderToStaticMarkup(
    <SimulationViewer
      circuitJson={channelCircuit}
      eyeDiagramId="receiver-eye"
      showControls={false}
    />,
  )
  expect(html).toMatch(/42 eye windows/)
  expect(html).not.toMatch(/<select/)
  expect(
    [...html.matchAll(/data-series-id="receiver-recording"/g)].length,
  ).toBe(42)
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
  expect(ids.length).toBe(4)
  expect(new Set(ids).size).toBe(4)
})
