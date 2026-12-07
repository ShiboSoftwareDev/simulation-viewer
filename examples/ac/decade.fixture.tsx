import { acDecadeSweepCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={acDecadeSweepCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
