import { colorsCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={colorsCircuit}
    containerStyle={{ height: "100%" }}
  />
)
