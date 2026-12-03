import { parameterAcSweepCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={parameterAcSweepCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
