import { mixedTransientCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={mixedTransientCircuit}
    containerStyle={{ height: "100%" }}
  />
)
