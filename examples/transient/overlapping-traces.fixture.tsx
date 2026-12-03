import { overlappingCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={overlappingCircuit}
    containerStyle={{ height: "100%" }}
  />
)
