import { acOctaveSweepCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={acOctaveSweepCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
