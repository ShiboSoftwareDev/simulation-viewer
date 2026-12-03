import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { buildAxis } from "../data/axes"
import { toSimulationCsv } from "../data/csv"
import { formatNumber, formatValue, getDisplayUnit } from "../data/format"
import type { SimulationData, SimulationSeries } from "../data/types"
import { Icon } from "./Icon"
import { SignalPanel } from "./SignalPanel"
import { axisValues, SimulationChart, type ChartPane } from "./SimulationChart"
import { findNearestSample, readValue } from "./measurements"

const kindNames: Record<SimulationData["kind"], string> = {
  transient: "Transient analysis",
  "ac-sweep": "AC sweep",
  "dc-sweep": "DC sweep",
  "operating-point": "DC operating point",
  eye: "Receiver eye",
}
const count = (value: number): string => value.toLocaleString("en-US")

export function Workspace({
  models,
  selectors,
  plotHeight,
  theme,
  onThemeChange,
}: {
  models: SimulationData[]
  selectors: ReactNode
  plotHeight?: number
  theme: "light" | "dark"
  onThemeChange: (theme: "light" | "dark") => void
}): React.JSX.Element {
  const data = models[0]!
  const rootRef = useRef<HTMLDivElement>(null)
  const signalsButton = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const displayRef = useRef<HTMLDetailsElement>(null)
  const [narrow, setNarrow] = useState(false)
  const [mobileSignals, setMobileSignals] = useState(false)
  const [desktopSignals, setDesktopSignals] = useState(true)
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [selectedId, setSelectedId] = useState(data.series[0]?.id)
  const [query, setQuery] = useState("")
  const [grid, setGrid] = useState(true)
  const [mode, setMode] = useState<"inspect" | "compare">("inspect")
  const [hover, setHover] = useState<number | null>(null)
  const [pin, setPin] = useState<number | null>(null)
  const [pins, setPins] = useState<{ a: number; b: number }>()
  const [activeCursor, setActiveCursor] = useState<"a" | "b">("a")
  const [exportError, setExportError] = useState<string>()
  const [announcement, setAnnouncement] = useState("")
  const panelOpen = narrow ? mobileSignals : desktopSignals
  useEffect(() => {
    const element = rootRef.current
    if (!element) return
    const resize = (): void =>
      setNarrow(element.getBoundingClientRect().width < 720)
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!narrow || !mobileSignals) return
    searchRef.current?.focus()
    const handler = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault()
        setMobileSignals(false)
        signalsButton.current?.focus()
      }
      if (event.key !== "Tab") return
      const elements = panelRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input, [tabindex="0"]',
      )
      if (!elements?.length) return
      const first = elements[0]!
      const last = elements[elements.length - 1]!
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [narrow, mobileSignals])
  useEffect(() => {
    const close = (event: PointerEvent): void => {
      if (!displayRef.current?.contains(event.target as Node))
        displayRef.current?.removeAttribute("open")
    }
    document.addEventListener("pointerdown", close)
    return () => document.removeEventListener("pointerdown", close)
  }, [])
  const series = data.series
  const visible = useMemo(
    () =>
      new Set(
        series
          .filter((entry) => !hidden.has(entry.id))
          .map((entry) => entry.id),
      ),
    [series, hidden],
  )
  const selected = series.find((entry) => entry.id === selectedId) ?? series[0]
  const reference =
    selected && visible.has(selected.id)
      ? selected
      : series.find((entry) => visible.has(entry.id))
  const panes = useMemo(
    () =>
      models.flatMap((model, modelIndex) => {
        const groups = new Map<string, SimulationSeries[]>()
        for (const entry of model.series) {
          const key = entry.scope ? "scope" : entry.quantity
          groups.set(key, [...(groups.get(key) ?? []), entry])
        }
        return [...groups].map(
          ([key, entries]): ChartPane => ({
            id: `${modelIndex}:${key}`,
            data: model,
            series: entries,
            yAxis: buildAxis(axisValues(entries, "y")),
            title:
              key === "scope"
                ? "Oscilloscope"
                : key === "phase"
                  ? "Phase"
                  : key === "current"
                    ? "Current"
                    : "Voltage",
            unit: key === "scope" ? "div" : entries[0]!.unit,
          }),
        )
      }),
    [models],
  )
  const xAxis = useMemo(
    () =>
      buildAxis(axisValues(series, "x"), {
        scale: data.xAxis.scale,
        padding: false,
      }),
    [series, data.xAxis.scale],
  )
  const axisLeft = useMemo(
    () =>
      Math.max(
        64,
        ...panes.flatMap((pane) => {
          const axis = pane.yAxis
          const unit = getDisplayUnit(
            Math.max(Math.abs(axis.min), Math.abs(axis.max)),
            pane.unit,
          )
          return axis.ticks.map(
            (tick) => formatNumber(tick * unit.factor).length * 6.7 + 24,
          )
        }),
      ),
    [panes],
  )
  const snap = (x: number): number =>
    findNearestSample(reference?.points ?? [], x)?.x ?? x
  const comparing = mode === "compare" && pins !== undefined
  const cursorA = comparing ? pins.a : (pin ?? hover)
  const cursorB = comparing ? pins.b : null
  const clear = (): void => {
    setAnnouncement("Cursors cleared.")
    setPin(null)
    setHover(null)
    setPins(undefined)
    setMode("inspect")
  }
  const place = (x: number): void => {
    const value = snap(x)
    if (comparing) setPins({ ...pins, [activeCursor]: value })
    else setPin(value)
  }
  const step = (key: string): void => {
    const points = reference?.points ?? []
    if (!points.length) return
    if (key === "Escape") {
      clear()
      return
    }
    const position = comparing ? pins[activeCursor] : cursorA
    const nearest = findNearestSample(points, position ?? points[0]!.x)
    const index = nearest ? points.indexOf(nearest) : 0
    const next =
      key === "Home"
        ? 0
        : key === "End"
          ? points.length - 1
          : key === "Enter"
            ? index
            : Math.max(
                0,
                Math.min(
                  points.length - 1,
                  index + (key === "ArrowRight" ? 1 : -1),
                ),
              )
    place(points[next]!.x)
    setAnnouncement(
      `${reference!.label}: ${readValue(points[next]!.y, reference!.unit)} at ${readValue(points[next]!.x, data.xAxis.unit)}. Cursor ${comparing ? activeCursor.toUpperCase() : "A"}.`,
    )
  }
  const compare = (): void => {
    setMode("compare")
    const points = reference?.points ?? []
    setPins({
      a:
        pin ??
        hover ??
        points[Math.floor(points.length * 0.25)]?.x ??
        xAxis.min,
      b: points[Math.floor(points.length * 0.75)]?.x ?? xAxis.max,
    })
  }
  const toggle = (id: string): void =>
    setHidden((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const exportCsv = (): void => {
    try {
      const csv = models
        .map((model, index) =>
          index === 0
            ? toSimulationCsv(model)
            : toSimulationCsv(model).split("\r\n").slice(1).join("\r\n"),
        )
        .join("")
      const url = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      )
      const link = document.createElement("a")
      link.href = url
      link.download = `${data.name.replace(/[^a-zA-Z0-9_-]/g, "-") || "simulation"}.csv`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setExportError(undefined)
    } catch (cause) {
      setExportError(cause instanceof Error ? cause.message : String(cause))
    }
  }
  const canInspect = data.kind !== "eye" && series.length > 0
  const selectedSample =
    selected && cursorA !== null
      ? findNearestSample(selected.points, cursorA)
      : undefined
  const secondarySamples =
    cursorA === null
      ? []
      : models.slice(1).flatMap((model) => {
          const entry = model.series.find((entry) => entry.id === selected?.id)
          const point = entry && findNearestSample(entry.points, cursorA)
          return entry && point ? [{ entry, point }] : []
        })
  const delta =
    selected && cursorA !== null && cursorB !== null
      ? (findNearestSample(selected.points, cursorB)?.y ?? 0) -
        (findNearestSample(selected.points, cursorA)?.y ?? 0)
      : null
  const sampleCount = series.reduce(
    (total, entry) => total + entry.points.length,
    0,
  )
  const closePanel = (): void => {
    setMobileSignals(false)
    signalsButton.current?.focus()
  }

  return (
    <div
      className="simv-workspace"
      ref={rootRef}
      data-narrow={narrow}
      data-sidebar={panelOpen}
      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          !event.defaultPrevented &&
          !displayRef.current?.open &&
          !(narrow && mobileSignals) &&
          !(event.target instanceof HTMLInputElement)
        )
          clear()
      }}
    >
      <div className="simv-sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      <div className="simv-toolbar">
        {series.length > 0 && (
          <button
            ref={signalsButton}
            className="simv-button simv-icon-button"
            aria-label="Signals"
            title="Show or hide signals"
            aria-expanded={panelOpen}
            onClick={() =>
              narrow
                ? setMobileSignals(!mobileSignals)
                : setDesktopSignals(!desktopSignals)
            }
          >
            <Icon name="signals" />
            <span className="simv-signal-toggle-label">Signals</span>
          </button>
        )}
        <div className="simv-selectors">{selectors}</div>
        <div className="simv-tools">
          {canInspect && (
            <div className="simv-segment" aria-label="Cursor mode">
              <button
                aria-pressed={mode === "inspect"}
                onClick={clear}
                title="Inspect recorded samples"
              >
                <Icon name="cursor" />
                <span>Inspect</span>
              </button>
              <button
                aria-pressed={mode === "compare"}
                onClick={compare}
                title="Compare two recorded samples"
              >
                <Icon name="measure" />
                <span>Compare</span>
              </button>
            </div>
          )}
          <button
            className="simv-button simv-export"
            onClick={exportCsv}
            aria-label="Export raw samples as CSV"
            title="Export all original samples as CSV"
          >
            <Icon name="download" />
            <span>Export CSV</span>
          </button>
          <details
            className="simv-display"
            ref={displayRef}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault()
                displayRef.current?.removeAttribute("open")
                displayRef.current?.querySelector("summary")?.focus()
              }
            }}
          >
            <summary
              className="simv-button simv-icon-button"
              aria-label="Display settings"
              title="Display settings"
            >
              <Icon name="settings" />
            </summary>
            <div className="simv-popover">
              <h3>Display</h3>
              <span className="simv-field-label">Appearance</span>
              <div className="simv-segment">
                <button
                  aria-pressed={theme === "light"}
                  onClick={() => onThemeChange("light")}
                >
                  <Icon name="sun" />
                  Light
                </button>
                <button
                  aria-pressed={theme === "dark"}
                  onClick={() => onThemeChange("dark")}
                >
                  <Icon name="moon" />
                  Dark
                </button>
              </div>
              {series.length > 0 && (
                <label className="simv-grid-option">
                  <input
                    type="checkbox"
                    checked={grid}
                    onChange={(event) => setGrid(event.target.checked)}
                  />
                  Show grid
                </label>
              )}
              <p>Scales fit the complete recording.</p>
            </div>
          </details>
        </div>
      </div>
      <div className="simv-analysis-heading">
        <span className="simv-analysis-kind">{kindNames[data.kind]}</span>
        <span>
          {data.kind === "operating-point"
            ? `${count(data.operatingPoints.length)} measurements`
            : `${count(series.length)} ${series.length === 1 ? "signal" : "signals"} · ${xAxis.min === 0 ? "0" : readValue(xAxis.min, data.xAxis.unit)} — ${readValue(xAxis.max, data.xAxis.unit)}`}
        </span>
      </div>
      <div className="simv-body">
        {narrow && mobileSignals && (
          <button
            className="simv-backdrop"
            aria-label="Close signals"
            tabIndex={-1}
            onClick={closePanel}
          />
        )}
        {series.length > 0 && panelOpen && (
          <SignalPanel
            data={data}
            series={series}
            selected={selected}
            visible={visible}
            hidden={hidden}
            query={query}
            setQuery={setQuery}
            setSelectedId={setSelectedId}
            setHidden={setHidden}
            cursorA={cursorA}
            canInspect={canInspect}
            narrow={narrow}
            panelRef={panelRef}
            searchRef={searchRef}
            closePanel={closePanel}
            toggle={toggle}
          />
        )}
        <div className="simv-main">
          {[
            ...new Set(models.flatMap((model) => model.warnings)),
            ...(exportError ? [exportError] : []),
          ].map((warning) => (
            <p className="simv-notice" role="alert" key={warning}>
              {warning}
            </p>
          ))}
          {panes.length > 0 && (
            <div className="simv-plots">
              {panes.map((pane) => (
                <SimulationChart
                  key={pane.id}
                  pane={pane}
                  visible={visible}
                  xAxis={xAxis}
                  axisLeft={axisLeft}
                  selectedId={selected?.id}
                  cursorA={cursorA}
                  cursorB={cursorB}
                  grid={grid}
                  plotHeight={plotHeight}
                  onHover={(x) => {
                    if (!comparing && pin === null)
                      setHover(x === null ? null : snap(x))
                  }}
                  onPlace={place}
                  onStep={step}
                />
              ))}
              {visible.size === 0 && (
                <div className="simv-all-hidden" role="status">
                  <strong>All traces hidden</strong>
                  <button
                    className="simv-button"
                    onClick={() => setHidden(new Set())}
                  >
                    Show all signals
                  </button>
                </div>
              )}
            </div>
          )}
          {data.operatingPoints.length > 0 && (
            <div className="simv-operating">
              <div className="simv-table-heading">
                <h3>Operating point</h3>
                <p>Steady-state values from the saved solution.</p>
              </div>
              <table className="simv-table" aria-label="DC operating points">
                <thead>
                  <tr>
                    <th scope="col">Signal</th>
                    <th scope="col">Quantity</th>
                    <th scope="col">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {data.operatingPoints.map((point) => (
                    <tr key={point.id}>
                      <td>
                        <span
                          className="simv-trace-line"
                          style={{ background: point.color }}
                        />
                        {point.label}
                      </td>
                      <td>{point.unit === "V" ? "Voltage" : "Current"}</td>
                      <td>{formatValue(point.value, point.unit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {canInspect && (
            <div className="simv-measurements" aria-label="Sample measurements">
              {cursorA === null ? (
                <div className="simv-inspect-hint">
                  <Icon name="cursor" />
                  <span>
                    {narrow
                      ? "Tap a plot to inspect a recorded sample."
                      : "Hover to inspect. Click to hold a sample."}
                  </span>
                  <span className="simv-hint-secondary">
                    Arrow keys step through recorded samples.
                  </span>
                </div>
              ) : (
                <>
                  <div className="simv-cursor-reading">
                    <button
                      className="simv-cursor-tag"
                      data-active={comparing && activeCursor === "a"}
                      onClick={() => setActiveCursor("a")}
                      disabled={!comparing}
                      aria-label="Place cursor A"
                    >
                      A
                    </button>
                    <span>
                      <small>
                        {pin !== null || comparing ? "Held" : "Sample"}
                      </small>
                      <b>{readValue(cursorA, data.xAxis.unit)}</b>
                    </span>
                  </div>
                  {cursorB !== null && (
                    <div className="simv-cursor-reading">
                      <button
                        className="simv-cursor-tag simv-cursor-tag-b"
                        data-active={activeCursor === "b"}
                        onClick={() => setActiveCursor("b")}
                        aria-label="Place cursor B"
                      >
                        B
                      </button>
                      <span>
                        <small>Held</small>
                        <b>{readValue(cursorB, data.xAxis.unit)}</b>
                      </span>
                    </div>
                  )}
                  {selectedSample && (
                    <div className="simv-measurement-value">
                      <small>
                        {selected?.label}
                        {comparing ? " at A" : ""}
                      </small>
                      <b>{readValue(selectedSample.y, selected!.unit)}</b>
                    </div>
                  )}
                  {secondarySamples.map(({ entry, point }) => (
                    <div className="simv-measurement-value" key={entry.id}>
                      <small>
                        {entry.quantity === "phase" ? "Phase" : entry.label} at
                        A
                      </small>
                      <b>{readValue(point.y, entry.unit)}</b>
                    </div>
                  ))}
                  {cursorB !== null && (
                    <>
                      <div className="simv-measurement-value">
                        <small>
                          Δ {data.xAxis.label.toLowerCase()} · B − A
                        </small>
                        <b>{readValue(cursorB - cursorA, data.xAxis.unit)}</b>
                      </div>
                      {delta !== null && (
                        <div className="simv-measurement-value">
                          <small>Δ {selected?.label}</small>
                          <b>{readValue(delta, selected!.unit)}</b>
                        </div>
                      )}
                    </>
                  )}
                  <button
                    className="simv-button simv-icon-button simv-clear"
                    aria-label="Clear cursors"
                    onClick={clear}
                    title="Clear cursors (Esc)"
                  >
                    <Icon name="close" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="simv-statusbar">
        <span>
          {data.kind === "operating-point"
            ? "Saved solution"
            : `${visible.size} of ${series.length} ${series.length === 1 ? "signal" : "signals"} visible`}
          <span className="simv-status-separator">·</span>
          {series.length
            ? `${count(sampleCount)} original samples`
            : `${data.operatingPoints.length} measurements`}
        </span>
        <span>
          {comparing
            ? `Click plot to place ${activeCursor.toUpperCase()}`
            : data.kind === "eye"
              ? "Recorded samples · folded at the declared clock"
              : "Saved results"}
        </span>
      </div>
    </div>
  )
}
