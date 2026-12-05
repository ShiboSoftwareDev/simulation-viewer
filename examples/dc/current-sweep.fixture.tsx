import { dcCurrentSweepCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={dcCurrentSweepCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
