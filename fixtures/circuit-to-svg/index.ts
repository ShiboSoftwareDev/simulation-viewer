import type { CircuitJson } from "circuit-json"
import * as transient from "./transient"
import * as analysis from "./non-transient"
import { createLargeCircuit } from "./large-recording"

export const upstreamRevision = "8c0c6c67833fcb74fab0f2fc0626b87a59f4fd4b"
const transientSource = "tests/sim/simulation-graph.test.ts"
const analysisSource = "tests/fixtures/non-transient-simulation-results.ts"

export interface UpstreamFixture {
  id: string
  label: string
  source: string
  load: () => CircuitJson
}

export const upstreamFixtures: readonly UpstreamFixture[] = [
  {
    id: "transient",
    label: "Transient voltage + current",
    source: transientSource,
    load: () => transient.mixedTransientCircuit,
  },
  {
    id: "voltage",
    label: "Transient voltage graphs",
    source: transientSource,
    load: () => transient.voltageTransientCircuit,
  },
  {
    id: "probes",
    label: "Probe names",
    source: transientSource,
    load: () => transient.probeNamesCircuit,
  },
  {
    id: "scope",
    label: "Scope probe display",
    source: transientSource,
    load: () => transient.scopeCircuit,
  },
  {
    id: "scope-mixed",
    label: "Scope voltage + current",
    source: transientSource,
    load: () => transient.mixedScopeCircuit,
  },
  {
    id: "scope-four",
    label: "Four-channel scope",
    source: transientSource,
    load: () => transient.fourChannelScopeCircuit,
  },
  {
    id: "scope-five",
    label: "Five-channel scope",
    source: transientSource,
    load: () => transient.fiveChannelScopeCircuit,
  },
  {
    id: "dac",
    label: "DAC8560 output and filter",
    source: "tests/sim/simulation-graph-dac-legend-width.test.ts",
    load: () => transient.dacCircuit,
  },
  {
    id: "long-labels",
    label: "Long signal names",
    source: "tests/sim/simulation-graph-long-legend-names.test.ts",
    load: () => transient.longLabelsCircuit,
  },
  {
    id: "overlapping",
    label: "Overlapping traces",
    source: "tests/sim/simulation-graph-overlapping-lines.test.ts",
    load: () => transient.overlappingCircuit,
  },
  {
    id: "start-time",
    label: "Nonzero start time",
    source: "tests/sim/simulation-graph-start-time.test.ts",
    load: () => transient.nonzeroStartCircuit,
  },
  {
    id: "colors",
    label: "Graph and probe colors",
    source: "tests/sim/simulation-graph-colors.test.ts",
    load: () => transient.colorsCircuit,
  },
  {
    id: "large",
    label: "Saved waveform · 200,001 samples",
    source: "tests/sim/simulation-graph-large-node.test.ts",
    load: createLargeCircuit,
  },
  {
    id: "bias",
    label: "DC operating point",
    source: analysisSource,
    load: () => analysis.dcOperatingPointCircuitJson,
  },
  {
    id: "dc",
    label: "DC voltage sweep",
    source: analysisSource,
    load: () => analysis.dcVoltageSweepCircuitJson,
  },
  {
    id: "dc-current",
    label: "DC current sweep",
    source: analysisSource,
    load: () => analysis.dcCurrentSweepCircuitJson,
  },
  {
    id: "ac",
    label: "AC decade sweep",
    source: analysisSource,
    load: () => analysis.acDecadeSweepCircuitJson,
  },
  {
    id: "ac-linear",
    label: "AC linear sweep",
    source: analysisSource,
    load: () => analysis.acLinearSweepCircuitJson,
  },
  {
    id: "ac-octave",
    label: "AC octave sweep",
    source: analysisSource,
    load: () => analysis.acOctaveSweepCircuitJson,
  },
  {
    id: "parameter-transient",
    label: "Parameter sweep · transient",
    source: analysisSource,
    load: () => analysis.parameterTransientCircuitJson,
  },
  {
    id: "parameter-dc",
    label: "Parameter sweep · DC",
    source: analysisSource,
    load: () => analysis.parameterDcSweepCircuitJson,
  },
  {
    id: "parameter-ac",
    label: "Parameter sweep · AC",
    source: analysisSource,
    load: () => analysis.parameterAcSweepCircuitJson,
  },
  {
    id: "parameter-bias",
    label: "Parameter sweep · operating point",
    source: analysisSource,
    load: () => analysis.parameterOperatingPointCircuitJson,
  },
]

export const transientCircuit = transient.mixedTransientCircuit
export const acCircuit = analysis.acDecadeSweepCircuitJson
export const biasCircuit = analysis.dcOperatingPointCircuitJson
// Compose existing records without changing their samples or IDs.
export const multipleSimulations: CircuitJson = [
  ...transientCircuit,
  ...acCircuit,
  ...biasCircuit,
]
