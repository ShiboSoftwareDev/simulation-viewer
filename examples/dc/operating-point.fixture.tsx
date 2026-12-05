import { dcOperatingPointCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={dcOperatingPointCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
