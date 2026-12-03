import { acLinearSweepCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={acLinearSweepCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
