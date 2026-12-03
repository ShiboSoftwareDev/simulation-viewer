import { transientCircuit } from "examples/data/circuit-to-svg"
import { SimulationViewer } from "lib"

const circuitJson = transientCircuit.map((record) =>
  record.type === "simulation_transient_voltage_graph"
    ? { ...record, timestamps_ms: [0] }
    : record,
)

export default () => (
  <SimulationViewer
    circuitJson={circuitJson}
    containerStyle={{ height: "100%" }}
  />
)
