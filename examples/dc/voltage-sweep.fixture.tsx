import { dcVoltageSweepCircuitJson } from "examples/data/circuit-to-svg/non-transient"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={dcVoltageSweepCircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
