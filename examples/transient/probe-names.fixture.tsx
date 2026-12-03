import { probeNamesCircuit } from "examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={probeNamesCircuit}
    containerStyle={{ height: "100%" }}
  />
)
