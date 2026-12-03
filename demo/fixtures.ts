import type { CircuitJson } from "circuit-json"

const transientId = "startup"
const time = Array.from({ length: 1201 }, (_, index) => index / 100)
export const transientCircuit: CircuitJson = [
  {
    type: "simulation_experiment",
    simulation_experiment_id: transientId,
    name: "Power supply startup",
    experiment_type: "spice_transient_analysis",
    start_time_ms: 0,
    end_time_ms: 12,
    time_per_step: 0.01,
  },
  {
    type: "simulation_transient_voltage_graph",
    simulation_transient_voltage_graph_id: "output",
    simulation_experiment_id: transientId,
    name: "VOUT",
    timestamps_ms: time,
    start_time_ms: 0,
    end_time_ms: 12,
    time_per_step: 0.01,
    voltage_levels: time.map(
      (t) =>
        3.3 * (1 - Math.exp(-t / 1.5)) +
        0.12 * Math.sin(14 * t) * Math.exp(-t / 3),
    ),
    color: "#2563eb",
  },
  {
    type: "simulation_transient_voltage_graph",
    simulation_transient_voltage_graph_id: "reference",
    simulation_experiment_id: transientId,
    name: "Reference · 3.3 V",
    start_time_ms: 0,
    end_time_ms: 12,
    time_per_step: 0.01,
    voltage_levels: time.map(() => 3.3),
    color: "#d97706",
  },
  {
    type: "simulation_transient_current_graph",
    simulation_transient_current_graph_id: "load",
    simulation_experiment_id: transientId,
    name: "Load current",
    start_time_ms: 0,
    end_time_ms: 12,
    time_per_step: 0.01,
    current_levels: time.map((t) => 0.025 * (1 - Math.exp(-t / 2))),
    color: "#08916f",
  },
]

const acId = "low-pass"
const frequencies = Array.from(
  { length: 241 },
  (_, index) => 10 ** (1 + index / 48),
)
export const acCircuit: CircuitJson = [
  {
    type: "simulation_experiment",
    simulation_experiment_id: acId,
    name: "Low-pass frequency response",
    experiment_type: "spice_ac_analysis",
    ac_sweep_type: "decade",
    ac_start_frequency_hz: 10,
    ac_stop_frequency_hz: 1_000_000,
    ac_samples_per_interval: 48,
  },
  {
    type: "simulation_ac_sweep_voltage_graph",
    simulation_ac_sweep_voltage_graph_id: "gain",
    simulation_experiment_id: acId,
    simulation_voltage_probe_id: "vout",
    name: "VOUT",
    frequencies_hz: frequencies,
    complex_voltages: frequencies.map((f) => {
      const ratio = f / 1000
      return { re: 1 / (1 + ratio ** 2), im: -ratio / (1 + ratio ** 2) }
    }),
  },
]

export const biasCircuit: CircuitJson = [
  {
    type: "simulation_experiment",
    simulation_experiment_id: "bias",
    name: "DC operating point",
    experiment_type: "spice_dc_operating_point",
  },
  {
    type: "simulation_dc_operating_point_voltage",
    simulation_dc_operating_point_voltage_id: "bias-out",
    simulation_experiment_id: "bias",
    simulation_voltage_probe_id: "bias-v",
    name: "VOUT",
    voltage: 3.3,
  },
  {
    type: "simulation_dc_operating_point_current",
    simulation_dc_operating_point_current_id: "bias-load",
    simulation_experiment_id: "bias",
    simulation_current_probe_id: "bias-i",
    name: "Load leakage",
    current: 2.5e-9,
  },
]

export const dcSweepCircuit: CircuitJson = [
  {
    type: "simulation_experiment",
    simulation_experiment_id: "dc",
    name: "DC input sweep",
    experiment_type: "spice_dc_sweep",
    dc_sweep_voltage_source_id: "vin",
    dc_sweep_start: 0,
    dc_sweep_stop: 5,
    dc_sweep_step: 0.1,
    dc_sweep_unit: "V",
  },
  {
    type: "simulation_dc_sweep_voltage_graph",
    simulation_dc_sweep_voltage_graph_id: "dc-out",
    simulation_experiment_id: "dc",
    simulation_voltage_probe_id: "dc-v",
    name: "VOUT",
    sweep_values: Array.from({ length: 51 }, (_, i) => i / 10),
    sweep_unit: "V",
    voltage_levels: Array.from({ length: 51 }, (_, i) => Math.min(3.3, i / 10)),
  },
]

export const scopeCircuit: CircuitJson = [
  ...transientCircuit,
  {
    type: "simulation_oscilloscope_trace",
    simulation_oscilloscope_trace_id: "scope-output",
    simulation_transient_voltage_graph_id: "output",
    display_name: "CH1 · Output",
    volts_per_div: 0.5,
    display_center_value: 1.65,
    display_center_offset_divs: 0,
  },
  {
    type: "simulation_oscilloscope_trace",
    simulation_oscilloscope_trace_id: "scope-load",
    simulation_transient_current_graph_id: "load",
    display_name: "CH2 · Load",
    amps_per_div: 0.005,
    display_center_value: 0.0125,
    display_center_offset_divs: -3,
  },
]

export function createLargeCircuit(): CircuitJson {
  const count = 200_001
  return [
    {
      type: "simulation_experiment",
      simulation_experiment_id: "large",
      name: "200,001-sample recording",
      experiment_type: "spice_transient_analysis",
      start_time_ms: 0,
      end_time_ms: 20,
      time_per_step: 0.0001,
    },
    {
      type: "simulation_transient_voltage_graph",
      simulation_transient_voltage_graph_id: "large-voltage",
      simulation_experiment_id: "large",
      name: "VOUT · isolated extrema preserved",
      start_time_ms: 0,
      end_time_ms: 20,
      time_per_step: 0.0001,
      voltage_levels: Array.from({ length: count }, (_, i) =>
        i === 80_005 ? -2 : i === 140_003 ? 7 : 3.3 + 0.05 * Math.sin(i / 500),
      ),
    },
  ]
}

const uiMs = 0.001
const eyeTimes = Array.from({ length: 2001 }, (_, index) => (index * uiMs) / 40)
// Deterministic synthetic recording for the demo, not a solver result.
const bits = Array.from({ length: 60 }, (_, index) =>
  (index * 17 + (index >> 1) * 3) % 7 < 3 ? 1 : 0,
)
export const channelCircuit: CircuitJson = [
  {
    type: "simulation_pcb_transient_channel_simulation",
    simulation_pcb_transient_channel_simulation_id: "channel-sim",
    name: "Recorded receiver signal",
    bit_rate_bps: 1_000_000,
    allow_unrouted_traces: false,
  },
  {
    type: "simulation_pcb_driver_receiver_channel",
    simulation_pcb_driver_receiver_channel_id: "dq0",
    simulation_pcb_transient_channel_simulation_id: "channel-sim",
    name: "DQ0",
    driver: { source_port_id: "tx" },
    receivers: [{ source_port_id: "rx" }],
    bit_rate_bps: 1_000_000,
    pattern: "prbs7",
    offset_ms: 0,
  },
  {
    type: "simulation_signal_waveform_result",
    simulation_signal_waveform_result_id: "receiver-recording",
    simulation_pcb_driver_receiver_channel_id: "dq0",
    source_port_id: "rx",
    timestamps_ms: eyeTimes,
    voltage_levels: eyeTimes.map((t, index) => {
      const phase = t / uiMs
      const bit = Math.floor(phase)
      const previous = bits[Math.max(0, bit - 1)] ?? 0
      const next = bits[bit] ?? 0
      return (
        1.8 *
          (previous + (next - previous) * (1 - Math.exp(-(phase - bit) * 12))) +
        0.025 * Math.sin(index * 1.7)
      )
    }),
  },
  {
    type: "simulation_eye_diagram",
    simulation_eye_diagram_id: "receiver-eye",
    name: "Receiver eye",
    simulation_pcb_transient_channel_simulation_id: "channel-sim",
    start_time_ms: 0.005,
    end_time_ms: 0.048,
  },
]

export const allCircuits: CircuitJson = [
  ...transientCircuit,
  ...acCircuit,
  ...dcSweepCircuit,
  ...biasCircuit,
  ...channelCircuit,
]
