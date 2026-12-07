import { SimulationViewer } from "lib"

export default () => (
  <SimulationViewer
    circuitJson={[]}
    error="Simulation failed to converge."
    containerStyle={{ height: "100%" }}
  />
)
