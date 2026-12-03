import { transientCircuit } from "examples/data/circuit-to-svg"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={transientCircuit}
    theme="dark"
    containerStyle={{ height: "100%" }}
  />
)
