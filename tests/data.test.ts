import assert from "node:assert/strict"
import test from "node:test"
import type { CircuitJson, SimulationTransientVoltageGraph } from "circuit-json"
import {
  buildAxis,
  foldEyeWindows,
  formatValue,
  getDisplayY,
  getSimulationOptions,
  prepareChannelData,
  prepareEyeDiagramData,
  prepareSimulationData,
  project,
  reduceSamples,
} from "../src/data"
import { findNearestSample } from "../src/components/SimulationChart"
import {
  acCircuit,
  biasCircuit,
  transientCircuit,
} from "../fixtures/circuit-to-svg"
import { createLargeCircuit } from "../fixtures/circuit-to-svg/large-recording"
import { mixedScopeCircuit as scopeCircuit } from "../fixtures/circuit-to-svg/transient"
import { dcVoltageSweepCircuitJson as dcSweepCircuit } from "../fixtures/circuit-to-svg/non-transient"
import { channelCircuit } from "./fixtures/channel-eye"
import {
  acDecadeSweepCircuitJson,
  acLinearSweepCircuitJson,
  acOctaveSweepCircuitJson,
  dcCurrentSweepCircuitJson,
  dcOperatingPointCircuitJson,
  dcVoltageSweepCircuitJson,
  parameterAcSweepCircuitJson,
  parameterDcSweepCircuitJson,
  parameterOperatingPointCircuitJson,
  parameterTransientCircuitJson,
} from "../fixtures/circuit-to-svg/non-transient"

const transientVoltageGraph = transientCircuit.find(
  (record): record is SimulationTransientVoltageGraph =>
    record.type === "simulation_transient_voltage_graph",
)!

test("reads adaptive transient timestamps and keeps voltage/current in physical units", () => {
  const circuit: CircuitJson = [
    transientCircuit[0]!,
    {
      ...transientVoltageGraph,
      timestamps_ms: [0, 0.3, 2],
      voltage_levels: [0, 1, 3.3],
    },
  ]
  const result = prepareSimulationData({
    circuitJson: circuit,
    simulationExperimentId: "exp-mixed-test",
  })
  assert.deepEqual(result.series[0]!.points, [
    { x: 0, y: 0 },
    { x: 0.3, y: 1 },
    { x: 2, y: 3.3 },
  ])
  assert.equal(result.xAxis.unit, "ms")
  assert.deepEqual(
    prepareSimulationData({
      circuitJson: transientCircuit,
      simulationExperimentId: "exp-mixed-test",
    }).series.map((series) => series.unit),
    ["V", "A"],
  )
})

for (const [name, circuit] of Object.entries({
  dcOperatingPointCircuitJson,
  dcVoltageSweepCircuitJson,
  dcCurrentSweepCircuitJson,
  acDecadeSweepCircuitJson,
  acLinearSweepCircuitJson,
  acOctaveSweepCircuitJson,
  parameterAcSweepCircuitJson,
  parameterDcSweepCircuitJson,
  parameterOperatingPointCircuitJson,
  parameterTransientCircuitJson,
})) {
  test(`accepts existing circuit-to-svg fixture: ${name}`, () => {
    const before = structuredClone(circuit)
    const option = getSimulationOptions(circuit)[0]!
    const data = prepareSimulationData({
      circuitJson: circuit,
      simulationExperimentId: option.id,
    })
    assert.ok(data.series.length + data.operatingPoints.length > 0)
    assert.deepEqual(
      circuit,
      before,
      "preparing results must not mutate saved data",
    )
    if (name.startsWith("parameter"))
      assert.ok(
        [...data.series, ...data.operatingPoints].every((entry) =>
          entry.label.includes("Ω"),
        ),
      )
  })
}

test("AC magnitude, phase and logarithmic x retain the actual frequency values", () => {
  const magnitude = prepareSimulationData({
    circuitJson: acDecadeSweepCircuitJson,
    simulationExperimentId: "simulation_experiment_ac_decade_sweep",
  })
  const phase = prepareSimulationData({
    circuitJson: acDecadeSweepCircuitJson,
    simulationExperimentId: magnitude.id,
    acSweepView: "phase",
  })
  assert.equal(magnitude.xAxis.scale, "log")
  assert.equal(magnitude.series[0]!.points[2]!.x, 1000)
  assert.ok(
    Math.abs(magnitude.series[0]!.points[2]!.y - Math.hypot(0.7, -0.35)) <
      1e-12,
  )
  assert.ok(Math.abs(phase.series[0]!.points[2]!.y + 26.565051177) < 1e-8)
  assert.equal(phase.series[0]!.unit, "°")
  const axis = buildAxis([10, 100, 1000], { scale: "log" })
  assert.equal(project(100, axis, 0, 100), 50)
})

test("zero-Hz log samples produce a visible warning without changing the recording", () => {
  const circuit = acCircuit.map((entry) =>
    entry.type === "simulation_ac_sweep_voltage_graph"
      ? {
          ...entry,
          frequencies_hz: [0, 100, 1000],
          complex_voltages: [
            { re: 1, im: 0 },
            { re: 0.5, im: 0 },
            { re: 0.1, im: 0 },
          ],
        }
      : entry,
  )
  const result = prepareSimulationData({
    circuitJson: circuit,
    simulationExperimentId: "simulation_experiment_ac_decade_sweep",
  })
  assert.equal(result.series[0]!.points.length, 2)
  assert.match(result.warnings[0]!, /1 non-positive/)
  assert.equal(
    circuit.find((entry) => entry.type === "simulation_ac_sweep_voltage_graph")!
      .frequencies_hz.length,
    3,
  )
})

test("operating-point records do not suppress transient waveforms in a mixed experiment", () => {
  const bias = biasCircuit
    .filter((entry) => entry.type !== "simulation_experiment")
    .map((entry) => ({ ...entry, simulation_experiment_id: "exp-mixed-test" }))
  const result = prepareSimulationData({
    circuitJson: [...transientCircuit, ...bias],
    simulationExperimentId: "exp-mixed-test",
  })
  assert.equal(result.series.length, 2)
  assert.equal(result.operatingPoints.length, 2)
  assert.equal(result.kind, "transient")
})

test("scope divisions transform display values while keeping raw measurements", () => {
  const data = prepareSimulationData({
    circuitJson: scopeCircuit,
    simulationExperimentId: "exp-mixed-display-test",
  })
  const output = data.series[0]!
  const load = data.series[1]!
  assert.equal(output.label, "Vo")
  assert.ok(Math.abs(getDisplayY({ x: 0, y: 3.27 }, output) - 3) < 1e-10)
  assert.equal(getDisplayY({ x: 0, y: 0.01 }, load), -1)
  assert.equal(output.points[0]!.y, 3.23)
})

test("probe names and colors resolve without importing a renderer", () => {
  const circuit: CircuitJson = [
    transientCircuit[0]!,
    {
      ...transientVoltageGraph,
      simulation_voltage_probe_id: "probe",
      color: undefined,
    },
    {
      type: "simulation_voltage_probe",
      simulation_voltage_probe_id: "probe",
      signal_input_source_net_id: "output-net",
      name: "Output rail",
      color: "#123456",
    },
  ]
  const data = prepareSimulationData({
    circuitJson: circuit,
    simulationExperimentId: "exp-mixed-test",
  })
  assert.equal(data.series[0]!.label, "V(Output rail)")
  assert.equal(data.series[0]!.color, "#123456")
})

test("200,001 samples render without argument spreading and retain isolated extrema", () => {
  const result = prepareSimulationData({
    circuitJson: createLargeCircuit(),
    simulationExperimentId: "saved_waveform",
  })
  const points = result.series[0]!.points
  assert.equal(points.length, 200_001)
  const reduced = reduceSamples(points, 500)
  assert.ok(reduced.length <= 2000)
  assert.ok(reduced.some((point) => point.y === -2))
  assert.ok(reduced.some((point) => point.y === 7))
  assert.equal(reduced[0], points[0])
  assert.equal(reduced.at(-1), points.at(-1))
  const axis = buildAxis(
    (function* () {
      for (const point of points) yield point.y
    })(),
  )
  assert.ok(axis.min < -2 && axis.max > 7)
  assert.equal(points.length, 200_001)
})

test("nanoamp values and a narrow nonzero axis keep distinct labels", () => {
  assert.equal(formatValue(2e-9, "A"), "2 nA")
  assert.equal(formatValue(0.000001, "ms"), "1 ns")
  const axis = buildAxis([1, 1 + 1e-9])
  const labels = axis.ticks.map((tick) => formatValue(tick, "V"))
  assert.equal(new Set(labels).size, labels.length)
  assert.ok(axis.ticks.length > 1)
})

test("descending DC sweeps retain order and cursor lookup finds nearest raw sample", () => {
  const circuit = dcSweepCircuit.map((entry) =>
    entry.type === "simulation_dc_sweep_voltage_graph"
      ? { ...entry, sweep_values: [5, 3, 0], voltage_levels: [3.3, 3, 0] }
      : entry,
  )
  const points = prepareSimulationData({
    circuitJson: circuit,
    simulationExperimentId: "simulation_experiment_dc_voltage_sweep",
  }).series[0]!.points
  assert.deepEqual(
    points.map((point) => point.x),
    [5, 3, 0],
  )
  assert.equal(findNearestSample(points, 2.9)?.y, 3)
})

test("empty data, missing simulations and malformed samples remain distinguishable", () => {
  assert.deepEqual(getSimulationOptions([]), [])
  assert.equal(
    prepareSimulationData({
      circuitJson: [transientCircuit[0]!],
      simulationExperimentId: "exp-mixed-test",
    }).series.length,
    0,
  )
  assert.throws(
    () =>
      prepareSimulationData({
        circuitJson: [],
        simulationExperimentId: "missing",
      }),
    /not found/,
  )
  for (const patch of [
    { timestamps_ms: [0] },
    { voltage_levels: [Number.NaN] },
    { time_per_step: 0 },
    { timestamps_ms: [2, 1], voltage_levels: [0, 1] },
  ]) {
    const circuit: CircuitJson = [
      transientCircuit[0]!,
      { ...transientVoltageGraph, ...patch },
    ]
    assert.throws(() =>
      prepareSimulationData({
        circuitJson: circuit,
        simulationExperimentId: "exp-mixed-test",
      }),
    )
  }
})

test("nonfinite complex inputs are rejected even when atan2 would produce a finite phase", () => {
  const circuit = acCircuit.map((entry) =>
    entry.type === "simulation_ac_sweep_voltage_graph"
      ? {
          ...entry,
          frequencies_hz: [1],
          complex_voltages: [{ re: Infinity, im: 1 }],
        }
      : entry,
  )
  assert.throws(
    () =>
      prepareSimulationData({
        circuitJson: circuit,
        simulationExperimentId: "simulation_experiment_ac_decade_sweep",
        acSweepView: "phase",
      }),
    /non-finite complex/,
  )
})

test("eye folding preserves interior adaptive samples and interpolates only boundaries", () => {
  const samples = [
    { x: 0, y: 0 },
    { x: 0.7, y: 7 },
    { x: 1.1, y: 11 },
    { x: 1.9, y: 19 },
    { x: 2.2, y: 22 },
    { x: 3.4, y: 34 },
    { x: 4, y: 40 },
  ]
  const windows = foldEyeWindows(samples, {
    unitIntervalMs: 1,
    originMs: 0.25,
    startMs: 0.25,
    endMs: 3.9,
  })
  assert.equal(windows.length, 2)
  assert.deepEqual(windows[0]![0], { x: 0, y: 2.5 })
  assert.deepEqual(windows[0]!.at(-1), { x: 2, y: 22.5 })
  assert.ok(windows[0]!.some((point) => point.y === 19))
  assert.ok(windows[1]!.some((point) => point.y === 22))
  assert.equal(samples[3]!.x, 1.9)
})

test("eye gates include only complete windows on the declared clock origin", () => {
  const points = Array.from({ length: 101 }, (_, index) => ({
    x: index / 10,
    y: index,
  }))
  const windows = foldEyeWindows(points, {
    unitIntervalMs: 1,
    originMs: 0.5,
    startMs: 2,
    endMs: 6,
  })
  assert.equal(windows.length, 2)
  assert.equal(windows[0]![0]!.y, 25)
  assert.equal(windows.at(-1)!.at(-1)!.y, 55)
  assert.throws(
    () =>
      foldEyeWindows(points, {
        unitIntervalMs: 1,
        originMs: 0,
        startMs: 0,
        endMs: 1,
      }),
    /complete two-UI/,
  )
  assert.throws(
    () =>
      foldEyeWindows(points, {
        unitIntervalMs: 0.001,
        originMs: 0,
        startMs: 0,
        endMs: 10,
        maxWindows: 10,
      }),
    /limit/,
  )
})

test("published channel and eye records resolve receivers and preserve the recording", () => {
  const before = structuredClone(channelCircuit)
  assert.equal(
    getSimulationOptions(channelCircuit)[0]!.eyes[0]!.id,
    "receiver-eye",
  )
  const data = prepareChannelData({
    circuitJson: channelCircuit,
    simulationId: "channel-sim",
  })
  assert.equal(data.series[0]!.points.length, 2001)
  const eye = prepareEyeDiagramData({
    circuitJson: channelCircuit,
    eyeDiagramId: "receiver-eye",
  })
  assert.equal(eye.series[0]!.windows!.length, 42)
  assert.equal(eye.series[0]!.points.length, 2001)
  assert.deepEqual(channelCircuit, before)
})

test("idle channels are skipped; switching literal patterns remain eligible for eyes", () => {
  const withPattern = (pattern: string): CircuitJson =>
    channelCircuit.map((entry) =>
      entry.type === "simulation_pcb_driver_receiver_channel"
        ? { ...entry, pattern }
        : entry,
    )
  assert.equal(
    prepareEyeDiagramData({
      circuitJson: withPattern("0000"),
      eyeDiagramId: "receiver-eye",
    }).series.length,
    0,
  )
  assert.equal(
    prepareEyeDiagramData({
      circuitJson: withPattern("1010"),
      eyeDiagramId: "receiver-eye",
    }).series.length,
    1,
  )
})

test("missing receiver recordings or invalid eye references fail explicitly", () => {
  assert.throws(
    () =>
      prepareEyeDiagramData({
        circuitJson: channelCircuit.filter(
          (entry) => entry.type !== "simulation_signal_waveform_result",
        ),
        eyeDiagramId: "receiver-eye",
      }),
    /missing a receiver recording/,
  )
  assert.throws(
    () =>
      prepareEyeDiagramData({
        circuitJson: channelCircuit.map((entry) =>
          entry.type === "simulation_eye_diagram"
            ? {
                ...entry,
                simulation_pcb_driver_receiver_channel_ids: ["missing"],
              }
            : entry,
        ),
        eyeDiagramId: "receiver-eye",
      }),
    /missing channel/,
  )
  assert.throws(
    () =>
      prepareChannelData({
        circuitJson: channelCircuit.map((entry) =>
          entry.type === "simulation_signal_waveform_result"
            ? { ...entry, source_port_id: "unknown" }
            : entry,
        ),
        simulationId: "channel-sim",
      }),
    /unknown channel endpoint/,
  )
})
