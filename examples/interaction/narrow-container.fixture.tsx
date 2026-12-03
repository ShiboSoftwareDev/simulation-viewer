import { transientCircuit } from "examples/data/circuit-to-svg"
import { SimulationViewer } from "lib"

export default () => (
  <div style={{ width: 320, maxWidth: "100%", height: "100%" }}>
    <SimulationViewer
      circuitJson={transientCircuit}
      containerStyle={{ height: "100%" }}
    />
  </div>
)
