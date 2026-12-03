import type {
  AnyCircuitElement,
  SimulationAnalysisResult,
  SimulationOscilloscopeTrace,
  SimulationTransientCurrentGraph,
  SimulationTransientVoltageGraph,
} from "circuit-json"
import { formatValue } from "./format"
import type {
  AcSweepView,
  Sample,
  ScopeDisplay,
  SimulationCircuitJson,
  SimulationData,
  SimulationOption,
  SimulationSeries,
} from "./types"

export const SERIES_COLORS = [
  "#2563eb",
  "#d97706",
  "#08916f",
  "#9333ea",
  "#dc2626",
  "#087e9b",
] as const

export function isAnalysisResult(
  element: AnyCircuitElement,
): element is SimulationAnalysisResult {
  return [
    "simulation_transient_voltage_graph",
    "simulation_transient_current_graph",
    "simulation_dc_operating_point_voltage",
    "simulation_dc_operating_point_current",
    "simulation_dc_sweep_voltage_graph",
    "simulation_dc_sweep_current_graph",
    "simulation_ac_sweep_voltage_graph",
    "simulation_ac_sweep_current_graph",
  ].includes(element.type)
}

export function getSimulationOptions(
  circuitJson: SimulationCircuitJson,
): SimulationOption[] {
  return circuitJson.flatMap((element): SimulationOption[] => {
    if (
      element.type === "simulation_experiment" &&
      element.experiment_type !== "pcb_return_current"
    ) {
      return [
        {
          id: element.simulation_experiment_id,
          name: element.name,
          kind: "spice",
          eyes: [],
        },
      ]
    }
    if (element.type !== "simulation_pcb_transient_channel_simulation")
      return []
    const id = element.simulation_pcb_transient_channel_simulation_id
    return [
      {
        id,
        name: element.name ?? "Channel simulation",
        kind: "channel",
        eyes: circuitJson.flatMap((eye) =>
          eye.type === "simulation_eye_diagram" &&
          eye.simulation_pcb_transient_channel_simulation_id === id
            ? [{ id: eye.simulation_eye_diagram_id, name: eye.name }]
            : [],
        ),
      },
    ]
  })
}

export function getResultId(result: SimulationAnalysisResult): string {
  switch (result.type) {
    case "simulation_transient_voltage_graph":
      return result.simulation_transient_voltage_graph_id
    case "simulation_transient_current_graph":
      return result.simulation_transient_current_graph_id
    case "simulation_dc_operating_point_voltage":
      return result.simulation_dc_operating_point_voltage_id
    case "simulation_dc_operating_point_current":
      return result.simulation_dc_operating_point_current_id
    case "simulation_dc_sweep_voltage_graph":
      return result.simulation_dc_sweep_voltage_graph_id
    case "simulation_dc_sweep_current_graph":
      return result.simulation_dc_sweep_current_graph_id
    case "simulation_ac_sweep_voltage_graph":
      return result.simulation_ac_sweep_voltage_graph_id
    case "simulation_ac_sweep_current_graph":
      return result.simulation_ac_sweep_current_graph_id
  }
}

export function pairSamples(
  xs: readonly number[],
  ys: readonly number[],
  id: string,
): Sample[] {
  if (xs.length !== ys.length)
    throw new Error(
      `Result "${id}" has ${xs.length} coordinates and ${ys.length} values`,
    )
  return xs.map((x, index) => {
    const y = ys[index]!
    if (!Number.isFinite(x) || !Number.isFinite(y))
      throw new Error(
        `Result "${id}" contains a non-finite sample at index ${index}`,
      )
    return { x, y }
  })
}

function getTransientPoints(
  result: SimulationTransientVoltageGraph | SimulationTransientCurrentGraph,
): Sample[] {
  const values =
    result.type === "simulation_transient_voltage_graph"
      ? result.voltage_levels
      : result.current_levels
  const id = getResultId(result)
  if (
    !Number.isFinite(result.start_time_ms) ||
    !Number.isFinite(result.time_per_step) ||
    result.time_per_step <= 0
  )
    throw new Error(`Result "${id}" has invalid transient timing`)
  const timestamps =
    result.timestamps_ms ??
    values.map(
      (_, index) => result.start_time_ms + index * result.time_per_step,
    )
  const points = pairSamples(timestamps, values, id)
  if (
    points.some((point, index) => index > 0 && point.x <= points[index - 1]!.x)
  )
    throw new Error(`Result "${id}" timestamps must be strictly increasing`)
  return points
}

function getMetadata(
  result: SimulationAnalysisResult,
  circuitJson: SimulationCircuitJson,
  index: number,
): Pick<SimulationSeries, "id" | "label" | "color" | "scope"> {
  const id = getResultId(result)
  const current = result.type.includes("current")
  const probe = circuitJson.find((element) => {
    if (
      current
        ? element.type !== "simulation_current_probe"
        : element.type !== "simulation_voltage_probe"
    )
      return false
    const probeId =
      "simulation_current_probe_id" in element
        ? element.simulation_current_probe_id
        : "simulation_voltage_probe_id" in element
          ? element.simulation_voltage_probe_id
          : undefined
    const resultProbeId =
      "simulation_current_probe_id" in result
        ? result.simulation_current_probe_id
        : "simulation_voltage_probe_id" in result
          ? result.simulation_voltage_probe_id
          : undefined
    return resultProbeId
      ? probeId === resultProbeId
      : "source_component_id" in result &&
          "source_component_id" in element &&
          Boolean(result.source_component_id) &&
          element.source_component_id === result.source_component_id
  })
  const probeId =
    probe?.type === "simulation_voltage_probe"
      ? probe.simulation_voltage_probe_id
      : probe?.type === "simulation_current_probe"
        ? probe.simulation_current_probe_id
        : undefined
  const trace = circuitJson.find(
    (element): element is SimulationOscilloscopeTrace =>
      element.type === "simulation_oscilloscope_trace" &&
      (("simulation_transient_voltage_graph_id" in result &&
        element.simulation_transient_voltage_graph_id === id) ||
        ("simulation_transient_current_graph_id" in result &&
          element.simulation_transient_current_graph_id === id) ||
        Boolean(
          probeId &&
            (current
              ? element.simulation_current_probe_id === probeId
              : element.simulation_voltage_probe_id === probeId),
        )),
  )
  const probeName = probe && "name" in probe ? probe.name : undefined
  const coordinate = result.simulation_parameter_sweep_coordinate
  const sourceProbeName =
    "source_probe_name" in result &&
    typeof result.source_probe_name === "string"
      ? result.source_probe_name
      : undefined
  const baseLabel =
    trace?.display_name ??
    (coordinate && result.name
      ? result.name
      : probeName
        ? `${current ? "I" : "V"}(${probeName})`
        : sourceProbeName
          ? `${current ? "I" : "V"}(${sourceProbeName})`
          : (result.name ?? id))
  const unitsPerDiv = current ? trace?.amps_per_div : trace?.volts_per_div
  let scope: ScopeDisplay | undefined
  if (unitsPerDiv !== undefined) {
    if (!Number.isFinite(unitsPerDiv) || unitsPerDiv <= 0)
      throw new Error(
        `Trace for "${id}" requires a positive units-per-division value`,
      )
    scope = {
      center: trace?.display_center_value ?? 0,
      offsetDivs: trace?.display_center_offset_divs ?? 0,
      unitsPerDiv,
    }
    if (!Number.isFinite(scope.center) || !Number.isFinite(scope.offsetDivs))
      throw new Error(`Trace for "${id}" has invalid scope display values`)
  }
  return {
    id,
    label: coordinate
      ? `${baseLabel} (${formatValue(coordinate.parameter_value, coordinate.parameter_unit)})`
      : baseLabel,
    color:
      result.color ??
      trace?.color ??
      (probe && "color" in probe ? probe.color : undefined) ??
      SERIES_COLORS[index % SERIES_COLORS.length]!,
    scope,
  }
}

export function prepareSimulationData({
  circuitJson,
  simulationExperimentId,
  acSweepView = "magnitude",
}: {
  circuitJson: SimulationCircuitJson
  simulationExperimentId: string
  acSweepView?: AcSweepView
}): SimulationData {
  const experiment = circuitJson.find(
    (element) =>
      element.type === "simulation_experiment" &&
      element.simulation_experiment_id === simulationExperimentId,
  )
  if (!experiment || experiment.type !== "simulation_experiment")
    throw new Error(`Simulation "${simulationExperimentId}" was not found`)
  if (experiment.experiment_type === "pcb_return_current")
    throw new Error(
      "Return-current field visualizations belong in the PCB viewer",
    )
  const kind =
    experiment.experiment_type === "spice_ac_analysis"
      ? "ac-sweep"
      : experiment.experiment_type === "spice_dc_sweep"
        ? "dc-sweep"
        : experiment.experiment_type === "spice_dc_operating_point"
          ? "operating-point"
          : "transient"
  const logarithmic =
    kind === "ac-sweep" && experiment.ac_sweep_type !== "linear"
  const data: SimulationData = {
    id: simulationExperimentId,
    name: experiment.name,
    kind,
    xAxis: {
      label:
        kind === "ac-sweep"
          ? "Frequency"
          : kind === "dc-sweep"
            ? "DC sweep"
            : "Time",
      unit:
        kind === "ac-sweep"
          ? "Hz"
          : kind === "dc-sweep"
            ? (experiment.dc_sweep_unit ?? "")
            : "ms",
      scale: logarithmic ? "log" : "linear",
    },
    series: [],
    operatingPoints: [],
    warnings: [],
  }
  const results = circuitJson
    .filter(isAnalysisResult)
    .filter(
      (result) => result.simulation_experiment_id === simulationExperimentId,
    )
  for (const [index, result] of results.entries()) {
    const metadata = getMetadata(result, circuitJson, index)
    const current = result.type.includes("current")
    let points: Sample[]
    switch (result.type) {
      case "simulation_dc_operating_point_voltage":
      case "simulation_dc_operating_point_current": {
        const value =
          result.type === "simulation_dc_operating_point_voltage"
            ? result.voltage
            : result.current
        if (!Number.isFinite(value))
          throw new Error(
            `Result "${metadata.id}" has a non-finite operating point`,
          )
        data.operatingPoints.push({
          ...metadata,
          value,
          unit: current ? "A" : "V",
        })
        continue
      }
      case "simulation_transient_voltage_graph":
      case "simulation_transient_current_graph":
        if (kind !== "transient") continue
        points = getTransientPoints(result)
        break
      case "simulation_dc_sweep_voltage_graph":
      case "simulation_dc_sweep_current_graph":
        if (kind !== "dc-sweep") continue
        data.xAxis.unit = result.sweep_unit
        points = pairSamples(
          result.sweep_values,
          result.type === "simulation_dc_sweep_voltage_graph"
            ? result.voltage_levels
            : result.current_levels,
          metadata.id,
        )
        break
      case "simulation_ac_sweep_voltage_graph":
      case "simulation_ac_sweep_current_graph": {
        if (kind !== "ac-sweep") continue
        const complex =
          result.type === "simulation_ac_sweep_voltage_graph"
            ? result.complex_voltages
            : result.complex_currents
        const values = complex.map(({ re, im }) => {
          if (!Number.isFinite(re) || !Number.isFinite(im))
            throw new Error(
              `Result "${metadata.id}" has a non-finite complex sample`,
            )
          return acSweepView === "phase"
            ? (Math.atan2(im, re) * 180) / Math.PI
            : Math.hypot(re, im)
        })
        const paired = pairSamples(result.frequencies_hz, values, metadata.id)
        points = logarithmic ? paired.filter((point) => point.x > 0) : paired
        if (points.length !== paired.length)
          data.warnings.push(
            `${metadata.label}: omitted ${paired.length - points.length} non-positive frequency samples from the logarithmic plot.`,
          )
        break
      }
    }
    let direction = 0
    for (let pointIndex = 1; pointIndex < points.length; pointIndex++) {
      const nextDirection = Math.sign(
        points[pointIndex]!.x - points[pointIndex - 1]!.x,
      )
      if (nextDirection !== 0 && direction !== 0 && nextDirection !== direction)
        throw new Error(`Result "${metadata.id}" coordinates must be monotonic`)
      if (nextDirection !== 0) direction = nextDirection
    }
    const phase = kind === "ac-sweep" && acSweepView === "phase"
    data.series.push({
      ...metadata,
      scope: kind === "transient" ? metadata.scope : undefined,
      points,
      quantity: phase ? "phase" : current ? "current" : "voltage",
      unit: phase ? "°" : current ? "A" : "V",
    })
  }
  return data
}

export function getDisplayY(point: Sample, series: SimulationSeries): number {
  return series.scope
    ? series.scope.offsetDivs +
        (point.y - series.scope.center) / series.scope.unitsPerDiv
    : point.y
}
