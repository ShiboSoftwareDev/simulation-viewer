import { useState } from "react"
import { createRoot } from "react-dom/client"
import type { CircuitJson } from "circuit-json"
import { SimulationViewer } from "../src"
import { Icon } from "../src/components/Icon"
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
  const [theme, setTheme] = useState<"light" | "dark">("light")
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
    <main data-theme={theme}>
      <header className="demo-header">
        <div className="demo-brand">
          <span className="demo-logo">
            <Icon name="wave" />
          </span>
          <h1>Simulation</h1>
          <span className="demo-subtitle">Circuit JSON</span>
        </div>
        <div className="demo-toolbar">
          <label>
            <span className="demo-example-label">Example</span>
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
            <span>Open JSON</span>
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
      </header>
      {fileError && <p role="alert">{fileError}</p>}
      <SimulationViewer
        key={fixture}
        circuitJson={circuit}
        theme={theme}
        onThemeChange={setTheme}
        containerStyle={{ flex: 1, minHeight: 0, height: "100%" }}
      />
      <footer>
        <span>
          {fixture === "uploaded"
            ? "Local file · processed in your browser"
            : "Synthetic examples · open JSON to inspect your saved results"}
        </span>
        <a
          href="https://github.com/ShiboSoftwareDev/simulation-viewer"
          target="_blank"
          rel="noreferrer"
        >
          Source ↗
        </a>
      </footer>
    </main>
  )
}

createRoot(document.getElementById("root")!).render(<App />)
