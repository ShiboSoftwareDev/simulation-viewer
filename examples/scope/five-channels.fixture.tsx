import { fiveChannelScopeCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={fiveChannelScopeCircuit}
    containerStyle={{ height: "100%" }}
  />
)
