import { parameterOperatingPointCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={parameterOperatingPointCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
