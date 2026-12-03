import { nonzeroStartCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={nonzeroStartCircuit}
    containerStyle={{ height: "100%" }}
  />
)
