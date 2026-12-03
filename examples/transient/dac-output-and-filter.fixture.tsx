import { dacCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={dacCircuit}
    containerStyle={{ height: "100%" }}
  />
)
