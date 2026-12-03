import { mixedScopeCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={mixedScopeCircuit}
    containerStyle={{ height: "100%" }}
  />
)
