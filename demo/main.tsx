import { useMemo, useState } from "react"
import { createRoot } from "react-dom/client"
import type { CircuitJson } from "circuit-json"
import {
  SimulationViewer,
  getSimulationOptions,
  prepareChannelData,
  prepareEyeDiagramData,
  prepareSimulationData,
  toSimulationCsv,
  type AcSweepDisplay,
} from "../src"
import {
  acCircuit,
  multipleSimulations,
  transientCircuit,
  upstreamFixtures,
  upstreamRevision,
} from "../fixtures/circuit-to-svg"
import "./style.css"

function App(): React.JSX.Element {
  const [fixture, setFixture] = useState("transient")
  const [uploaded, setUploaded] = useState<CircuitJson>()
  const [fileError, setFileError] = useState<string>()
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [showGrid, setShowGrid] = useState(true)
  const [showControls, setShowControls] = useState(true)
  const [simulationId, setSimulationId] = useState<string>()
  const [eyeId, setEyeId] = useState("")
  const [acView, setAcView] = useState<AcSweepDisplay>("both")
  const selectedFixture = upstreamFixtures.find((entry) => entry.id === fixture)
  const circuit = useMemo(() => {
    if (fixture === "uploaded") return uploaded ?? []
    if (fixture === "empty") return []
    if (fixture === "all") return multipleSimulations
    if (fixture === "error")
      return transientCircuit.map((element) =>
        element.type === "simulation_transient_voltage_graph"
          ? { ...element, timestamps_ms: [0] }
          : element,
      )
    return (
      upstreamFixtures.find((entry) => entry.id === fixture)?.load() ??
      transientCircuit
    )
  }, [fixture, uploaded])
  const options = useMemo(() => getSimulationOptions(circuit), [circuit])
  const active =
    options.find((option) => option.id === simulationId) ?? options[0]
  const activeEyeId = active?.eyes.some((eye) => eye.id === eyeId) ? eyeId : ""
  const embedded = new URLSearchParams(window.location.search).has("embedded")
  const exportCsv = (): void => {
    if (!active) return
    const data = activeEyeId
      ? prepareEyeDiagramData({
          circuitJson: circuit,
          eyeDiagramId: activeEyeId,
        })
      : active.kind === "channel"
        ? prepareChannelData({ circuitJson: circuit, simulationId: active.id })
        : prepareSimulationData({
            circuitJson: circuit,
            simulationExperimentId: active.id,
            acSweepView: acView === "both" ? "magnitude" : acView,
          })
    let csv = toSimulationCsv(data)
    if (data.kind === "ac-sweep" && acView === "both")
      csv += toSimulationCsv(
        prepareSimulationData({
          circuitJson: circuit,
          simulationExperimentId: active.id,
          acSweepView: "phase",
        }),
      )
        .split("\r\n")
        .slice(1)
        .join("\r\n")
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    )
    const link = document.createElement("a")
    link.href = url
    link.download = "simulation.csv"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <main aria-label="Simulation viewer examples">
      <div className="demo-controls">
        <label>
          Example{" "}
          <select
            aria-label="Example"
            value={fixture}
            onChange={(event) => {
              setFixture(event.target.value)
              setSimulationId(undefined)
              setEyeId("")
            }}
          >
            <optgroup label="circuit-to-svg examples">
              {upstreamFixtures.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Viewer states">
              <option value="all">Multiple simulations</option>
              <option value="empty">Empty</option>
              <option value="error">Invalid recording</option>
            </optgroup>
            {uploaded && <option value="uploaded">Local file</option>}
          </select>
        </label>
        <label className="demo-file">
          Open JSON
          <input
            type="file"
            accept="application/json,.json"
            aria-label="Open Circuit JSON"
            onChange={async (event) => {
              const file = event.target.files?.[0]
              if (!file) return
              try {
                const value: unknown = JSON.parse(await file.text())
                if (
                  !Array.isArray(value) ||
                  value.some(
                    (entry) =>
                      !entry ||
                      typeof entry !== "object" ||
                      typeof entry.type !== "string",
                  )
                )
                  throw new Error(
                    "Choose a Circuit JSON array of records with a type field.",
                  )
                setUploaded(value as CircuitJson)
                setFixture("uploaded")
                setSimulationId(undefined)
                setEyeId("")
                setFileError(undefined)
              } catch (cause) {
                setFileError(
                  cause instanceof Error ? cause.message : String(cause),
                )
              }
            }}
          />
        </label>
        <details className="demo-options">
          <summary>Demo options</summary>
          <div>
            <label>
              Theme{" "}
              <select
                aria-label="Host theme"
                value={theme}
                onChange={(event) =>
                  setTheme(event.target.value as "light" | "dark")
                }
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={showGrid}
                onChange={(event) => setShowGrid(event.target.checked)}
              />
              Grid
            </label>
            <label>
              <input
                type="checkbox"
                checked={showControls}
                onChange={(event) => setShowControls(event.target.checked)}
              />
              Viewer selectors
            </label>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!active || fixture === "error"}
            >
              Export CSV
            </button>
          </div>
        </details>
      </div>
      {fileError && <p role="alert">{fileError}</p>}
      {embedded ? (
        <div className="demo-embeds">
          <section>
            <h2>Transient</h2>
            <SimulationViewer circuitJson={transientCircuit} height={500} />
          </section>
          <section>
            <h2>AC response</h2>
            <SimulationViewer
              circuitJson={acCircuit}
              height={500}
              theme={theme}
              showControls={false}
            />
          </section>
        </div>
      ) : (
        <div className="demo-frame">
          <SimulationViewer
            circuitJson={circuit}
            simulationExperimentId={active?.id}
            onSimulationChange={(id) => {
              setSimulationId(id)
              setEyeId("")
            }}
            eyeDiagramId={activeEyeId}
            onEyeDiagramChange={setEyeId}
            acSweepView={acView}
            onAcSweepViewChange={setAcView}
            theme={theme}
            showGrid={showGrid}
            showControls={showControls}
            containerStyle={{ height: "100%" }}
          />
        </div>
      )}
      <p className="demo-note">
        {selectedFixture ? (
          <a
            href={`https://github.com/tscircuit/circuit-to-svg/blob/${upstreamRevision}/${selectedFixture.source}`}
            target="_blank"
            rel="noreferrer"
          >
            Source: circuit-to-svg
          </a>
        ) : (
          "Viewer state example"
        )}{" "}
        · JSON files are read locally.
      </p>
    </main>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
