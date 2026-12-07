import type { CircuitJson } from "circuit-json"
import { createLargeCircuit } from "../../examples/data/circuit-to-svg/large-recording"
import multiProbeResults from "../../examples/data/circuit-to-svg/multi-probe.json" with {
  type: "json",
}
import * as analysis from "../../examples/data/circuit-to-svg/non-transient"
import * as transient from "../../examples/data/circuit-to-svg/transient"

export const upstreamCases: {
  id: string
  path: string
  load: () => CircuitJson
}[] = [
  {
    id: "transient",
    path: "examples/transient/voltage-and-current.fixture.tsx",
    load: () => transient.mixedTransientCircuit,
  },
  {
    id: "voltage",
    path: "examples/transient/voltage-graphs.fixture.tsx",
    load: () => transient.voltageTransientCircuit,
  },
  {
    id: "probes",
    path: "examples/transient/probe-names.fixture.tsx",
    load: () => transient.probeNamesCircuit,
  },
  {
    id: "multi-probe",
    path: "examples/transient/multiple-probes.fixture.tsx",
    load: () => multiProbeResults.graphs as CircuitJson,
  },
  {
    id: "four-probe-display",
    path: "examples/scope/four-probe-display.fixture.tsx",
    load: () => multiProbeResults.scope as CircuitJson,
  },
  {
    id: "scope",
    path: "examples/scope/probe-display.fixture.tsx",
    load: () => transient.scopeCircuit,
  },
  {
    id: "scope-mixed",
    path: "examples/scope/voltage-and-current.fixture.tsx",
    load: () => transient.mixedScopeCircuit,
  },
  {
    id: "scope-four",
    path: "examples/scope/four-channels.fixture.tsx",
    load: () => transient.fourChannelScopeCircuit,
  },
  {
    id: "scope-five",
    path: "examples/scope/five-channels.fixture.tsx",
    load: () => transient.fiveChannelScopeCircuit,
  },
  {
    id: "dac",
    path: "examples/transient/dac-output-and-filter.fixture.tsx",
    load: () => transient.dacCircuit,
  },
  {
    id: "long-labels",
    path: "examples/transient/long-signal-names.fixture.tsx",
    load: () => transient.longLabelsCircuit,
  },
  {
    id: "overlapping",
    path: "examples/transient/overlapping-traces.fixture.tsx",
    load: () => transient.overlappingCircuit,
  },
  {
    id: "start-time",
    path: "examples/transient/nonzero-start-time.fixture.tsx",
    load: () => transient.nonzeroStartCircuit,
  },
  {
    id: "colors",
    path: "examples/transient/graph-colors.fixture.tsx",
    load: () => transient.colorsCircuit,
  },
  {
    id: "large",
    path: "examples/transient/large-recording.fixture.tsx",
    load: createLargeCircuit,
  },
  {
    id: "bias",
    path: "examples/dc/operating-point.fixture.tsx",
    load: () => analysis.dcOperatingPointCircuitJson,
  },
  {
    id: "dc",
    path: "examples/dc/voltage-sweep.fixture.tsx",
    load: () => analysis.dcVoltageSweepCircuitJson,
  },
  {
    id: "dc-current",
    path: "examples/dc/current-sweep.fixture.tsx",
    load: () => analysis.dcCurrentSweepCircuitJson,
  },
  {
    id: "ac",
    path: "examples/ac/decade.fixture.tsx",
    load: () => analysis.acDecadeSweepCircuitJson,
  },
  {
    id: "ac-linear",
    path: "examples/ac/linear.fixture.tsx",
    load: () => analysis.acLinearSweepCircuitJson,
  },
  {
    id: "ac-octave",
    path: "examples/ac/octave.fixture.tsx",
    load: () => analysis.acOctaveSweepCircuitJson,
  },
  {
    id: "parameter-transient",
    path: "examples/parameter-sweeps/transient.fixture.tsx",
    load: () => analysis.parameterTransientCircuitJson,
  },
  {
    id: "parameter-dc",
    path: "examples/parameter-sweeps/dc.fixture.tsx",
    load: () => analysis.parameterDcSweepCircuitJson,
  },
  {
    id: "parameter-ac",
    path: "examples/parameter-sweeps/ac.fixture.tsx",
    load: () => analysis.parameterAcSweepCircuitJson,
  },
  {
    id: "parameter-bias",
    path: "examples/parameter-sweeps/operating-point.fixture.tsx",
    load: () => analysis.parameterOperatingPointCircuitJson,
  },
]
