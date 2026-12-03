import { useState } from "react"
import { createRoot } from "react-dom/client"
import type { CircuitJson } from "circuit-json"
import { SimulationViewer } from "../src"
import {
  allCircuits,
  channelCircuit,
  createLargeCircuit,
  scopeCircuit,
  transientCircuit,
} from "./fixtures"
import "./style.css"

function App(): React.JSX.Element {
  const [fixture, setFixture] = useState("all")
  const [uploaded, setUploaded] = useState<CircuitJson>()
  const [fileError, setFileError] = useState<string>()
  const [large] = useState(createLargeCircuit)
  const circuit =
    fixture === "large"
      ? large
      : fixture === "scope"
        ? scopeCircuit
        : fixture === "eye"
          ? channelCircuit
          : fixture === "empty"
            ? []
            : fixture === "uploaded"
              ? (uploaded ?? [])
              : fixture === "error"
                ? transientCircuit.map((element) =>
                    element.type === "simulation_transient_voltage_graph"
                      ? { ...element, timestamps_ms: [0] }
                      : element,
                  )
                : allCircuits
  return (
    <main>
      <header>
        <span className="eyebrow">CIRCUIT JSON · SIMULATION</span>
        <h1>See the signal.</h1>
        <p>
          A dedicated viewer for saved simulation results. Explore waveforms,
          frequency responses, and receiver eyes.
        </p>
      </header>
      <div className="demo-toolbar">
        <label>
          Example{" "}
          <select
            aria-label="Example"
            value={fixture}
            onChange={(event) => setFixture(event.target.value)}
          >
            <option value="all">Transient, AC, DC & channel results</option>
            <option value="scope">Oscilloscope display</option>
            <option value="eye">Receiver recording & eye</option>
            <option value="large">200,001 samples</option>
            <option value="empty">Empty state</option>
            <option value="error">Malformed recording</option>
            {uploaded && (
              <option value="uploaded">Uploaded Circuit JSON</option>
            )}
          </select>
        </label>
        <label className="upload">
          Open Circuit JSON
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
                setFileError(undefined)
              } catch (cause) {
                setFileError(
                  cause instanceof Error ? cause.message : String(cause),
                )
              }
            }}
          />
        </label>
      </div>
      {fileError && <p role="alert">{fileError}</p>}
      <SimulationViewer key={fixture} circuitJson={circuit} />
      <footer>
        Demo waveforms are synthetic. Open your saved Circuit JSON to inspect
        recorded results locally.
      </footer>
    </main>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
