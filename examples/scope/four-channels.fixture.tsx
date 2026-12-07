import { fourChannelScopeCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={fourChannelScopeCircuit}
    containerStyle={{ height: "100%" }}
  />
)
