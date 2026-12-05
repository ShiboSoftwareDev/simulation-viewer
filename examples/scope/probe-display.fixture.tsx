import { scopeCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={scopeCircuit}
    containerStyle={{ height: "100%" }}
  />
)
