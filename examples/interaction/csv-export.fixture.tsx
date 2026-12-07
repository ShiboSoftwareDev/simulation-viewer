import { createLargeCircuit } from "examples/data/circuit-to-svg/large-recording"
import { SimulationViewer, getSimulationResult, toSimulationCsv } from "lib"
import { useMemo } from "react"

export default function CsvExportFixture() {
  const circuitJson = useMemo(createLargeCircuit, [])
  const download = () => {
    const simulationResult = getSimulationResult({
      circuitJson,
      simulationExperimentId: "saved_waveform",
    })
    const url = URL.createObjectURL(
      new Blob([toSimulationCsv(simulationResult)], {
        type: "text/csv;charset=utf-8",
      }),
    )
    const link = document.createElement("a")
    link.href = url
    link.download = "simulation.csv"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <>
      <div style={{ padding: 8, height: 40, boxSizing: "border-box" }}>
        <button type="button" onClick={download}>
          Export raw samples
        </button>
      </div>
      <SimulationViewer
        circuitJson={circuitJson}
        containerStyle={{ height: "calc(100% - 40px)" }}
      />
    </>
  )
}
