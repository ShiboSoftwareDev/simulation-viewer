import assert from "node:assert/strict"
import test from "node:test"
import { createLargeCircuit } from "../fixtures/circuit-to-svg/large-recording"
import { scopeCircuit } from "../fixtures/circuit-to-svg/transient"
import { channelCircuit } from "./fixtures/channel-eye"
import {
  prepareSimulationData,
  prepareEyeDiagramData,
  toSimulationCsv,
} from "../src/data"

test("CSV preserves every original sample and its full numeric precision", () => {
  const data = prepareSimulationData({
    circuitJson: createLargeCircuit(),
    simulationExperimentId: "saved_waveform",
  })
  const csv = toSimulationCsv(data)
  const lines = csv.trimEnd().split("\r\n")
  assert.equal(lines.length, 200002)
  const point = data.series[0]!.points[175421]!
  assert.equal(
    lines[175422],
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
  assert.match(csv, /"CH1, ""output""",0,ms,3.25,V/)
  assert.doesNotMatch(csv, /,div/)
})

test("eye CSV exports the raw recording with an explicit absolute-time heading", () => {
  const data = prepareEyeDiagramData({
    circuitJson: channelCircuit,
    eyeDiagramId: "receiver-eye",
  })
  const lines = toSimulationCsv(data).trimEnd().split("\r\n")
  assert.equal(lines[0], "signal,Recorded time,x_unit,value,unit")
  assert.equal(lines.length, data.series[0]!.points.length + 1)
  assert.equal(lines.length, 2002)
})
