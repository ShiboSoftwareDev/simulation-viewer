import { createLargeCircuit } from "examples/data/circuit-to-svg/large-recording"
import { SimulationViewer } from "lib"
import { useMemo } from "react"

export default function LargeRecordingFixture() {
  const circuitJson = useMemo(createLargeCircuit, [])
  return (
    <SimulationViewer
      circuitJson={circuitJson}
      containerStyle={{ height: "100%" }}
    />
  )
}
