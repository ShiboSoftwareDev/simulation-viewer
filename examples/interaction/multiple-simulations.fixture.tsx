import { multipleSimulations } from "examples/data/circuit-to-svg"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={multipleSimulations}
    containerStyle={{ height: "100%" }}
  />
)
