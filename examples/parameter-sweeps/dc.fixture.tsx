import { parameterDcSweepCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={parameterDcSweepCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
