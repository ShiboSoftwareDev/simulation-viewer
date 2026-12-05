import { parameterTransientCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={parameterTransientCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
