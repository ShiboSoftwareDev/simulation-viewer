import { expect, test } from "bun:test"
import { channelCircuit } from "../examples/data/channel-eye"
import { createLargeCircuit } from "../examples/data/circuit-to-svg/large-recording"
import { scopeCircuit } from "../examples/data/circuit-to-svg/transient"
import {
  prepareEyeDiagramData,
  prepareSimulationData,
  toSimulationCsv,
} from "../lib/data"

test("CSV preserves every original sample and its full numeric precision", () => {
  const data = prepareSimulationData({
    circuitJson: createLargeCircuit(),
    simulationExperimentId: "saved_waveform",
  })
  const csv = toSimulationCsv(data)
  const lines = csv.trimEnd().split("\r\n")
  expect(lines.length).toBe(200002)
  const point = data.series[0]!.points[175421]!
  expect(lines[175422]).toBe(
    `${data.series[0]!.label},${point.x},ms,${point.y},V`,
  )
})

test("CSV quotes labels and exports physical units instead of scope divisions", () => {
  const data = prepareSimulationData({
    circuitJson: scopeCircuit,
    simulationExperimentId: "exp-probe-display-test",
  })
  data.series = [data.series[0]!]
  data.series[0]!.label = 'CH1, "output"'
  const csv = toSimulationCsv(data)
  expect(csv).toMatch(/"CH1, ""output""",0,ms,3.25,V/)
  expect(csv).not.toMatch(/,div/)
})

test("eye CSV exports the raw recording with an explicit absolute-time heading", () => {
  const data = prepareEyeDiagramData({
    circuitJson: channelCircuit,
    eyeDiagramId: "receiver-eye",
  })
  const lines = toSimulationCsv(data).trimEnd().split("\r\n")
  expect(lines[0]).toBe("signal,Recorded time,x_unit,value,unit")
  expect(lines.length).toBe(data.series[0]!.points.length + 1)
  expect(lines.length).toBe(2002)
})
