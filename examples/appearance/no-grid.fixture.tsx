import { transientCircuit } from "examples/data/circuit-to-svg"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={transientCircuit}
    hideGrid
    containerStyle={{ height: "100%" }}
  />
)
