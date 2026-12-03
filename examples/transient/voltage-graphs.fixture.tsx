import { voltageTransientCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={voltageTransientCircuit}
    containerStyle={{ height: "100%" }}
  />
)
