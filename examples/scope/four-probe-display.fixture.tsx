import type { CircuitJson } from "circuit-json"
import results from "examples/data/circuit-to-svg/multi-probe.json"
import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={results.scope as CircuitJson}
    containerStyle={{ height: "100%" }}
  />
)
