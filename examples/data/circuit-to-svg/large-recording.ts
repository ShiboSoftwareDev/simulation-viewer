// Adapted from tscircuit/circuit-to-svg at 8c0c6c67833fcb74fab0f2fc0626b87a59f4fd4b.
// ISC license; see THIRD_PARTY_NOTICES.md and examples/data/README.md.
import type { CircuitJson } from "circuit-json"

// tests/sim/simulation-graph-large-node.test.ts: Node child input
export function createLargeCircuit(): CircuitJson {
  const count = 200_001
  const voltageLevels = Array.from(
    { length: count },
    (_, i) => (5 * i) / (count - 1),
  )
  voltageLevels[90_000] = -2
  voltageLevels[150_000] = 7

  return [
    {
      type: "simulation_experiment",
      simulation_experiment_id: "saved_waveform",
      name: "VOUT: all samples, including narrow extrema",
      experiment_type: "spice_transient_analysis",
      start_time_ms: 0,
      end_time_ms: 10,
    },
    {
      type: "simulation_transient_voltage_graph",
      simulation_transient_voltage_graph_id: "vout",
      simulation_experiment_id: "saved_waveform",
      name: "VOUT",
      start_time_ms: 0,
      end_time_ms: 10,
      time_per_step: 0.00005,
      voltage_levels: voltageLevels,
    },
  ]
}
