import { useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { prepareChannelData, prepareEyeDiagramData } from "./data/channelData"
import { formatValue } from "./data/format"
import {
  getSimulationOptions,
  prepareSimulationData,
} from "./data/prepareSimulationData"
import type {
  AcSweepView,
  SimulationCircuitJson,
  SimulationData,
  SimulationSeries,
} from "./data/types"
import { SimulationChart } from "./components/SimulationChart"
import { styles } from "./components/styles"

export interface SimulationViewerProps {
  circuitJson: SimulationCircuitJson
  simulationExperimentId?: string
  onSimulationChange?: (simulationExperimentId: string) => void
  acSweepView?: AcSweepView
  onAcSweepViewChange?: (view: AcSweepView) => void
  isLoading?: boolean
  error?: string | null
  width?: number
  height?: number
  plotHeight?: number
  className?: string
  containerStyle?: CSSProperties
  /** @deprecated The standalone viewer always displays graphs without a schematic. */
  hideSchematic?: boolean
}

type RenderResult =
  | { data: SimulationData; error?: never }
  | { error: string; data?: never }

export function SimulationViewer({
  circuitJson,
  simulationExperimentId,
  onSimulationChange,
  acSweepView: controlledAcView,
  onAcSweepViewChange,
  isLoading = false,
  error,
  width,
  height,
  plotHeight,
  className = "",
  containerStyle,
}: SimulationViewerProps): React.JSX.Element {
  const options = useMemo(
    () => getSimulationOptions(circuitJson),
    [circuitJson],
  )
  const [selectedId, setSelectedId] = useState<string>()
  const [selectedEye, setSelectedEye] = useState<{
    simulationId: string
    eyeId: string
  }>()
  const [localAcView, setLocalAcView] = useState<AcSweepView>("magnitude")
  const acView = controlledAcView ?? localAcView
  const activeId =
    simulationExperimentId ??
    (options.some((option) => option.id === selectedId)
      ? selectedId
      : options[0]?.id)
  const active = options.find((option) => option.id === activeId)
  const eyeId =
    selectedEye &&
    selectedEye.simulationId === activeId &&
    active?.eyes.some((eye) => eye.id === selectedEye.eyeId)
      ? selectedEye.eyeId
      : ""
  const result = useMemo((): RenderResult | undefined => {
    if (!activeId || isLoading || error) return undefined
    try {
      if (!active) throw new Error(`Simulation "${activeId}" was not found`)
      return {
        data: eyeId
          ? prepareEyeDiagramData({ circuitJson, eyeDiagramId: eyeId })
          : active.kind === "channel"
            ? prepareChannelData({ circuitJson, simulationId: activeId })
            : prepareSimulationData({
                circuitJson,
                simulationExperimentId: activeId,
                acSweepView: acView,
              }),
      }
    } catch (cause) {
      return { error: cause instanceof Error ? cause.message : String(cause) }
    }
  }, [circuitJson, activeId, active, eyeId, acView, isLoading, error])
  const renderError = error ?? result?.error
  let content: ReactNode
  if (isLoading)
    content = (
      <Message title="Running simulation…">
        Waiting for simulation results.
      </Message>
    )
  else if (renderError)
    content = (
      <Message title="Unable to display simulation" error>
        {renderError}
      </Message>
    )
  else if (!active)
    content = (
      <Message title="No simulation found">
        Pass Circuit JSON containing saved simulation results.
      </Message>
    )
  else if (
    !result?.data ||
    (!result.data.series.some((series) =>
      (series.windows ?? [series.points]).some((points) => points.length > 0),
    ) &&
      result.data.operatingPoints.length === 0)
  )
    content = (
      <Message title="No recorded results">
        This simulation has no saved samples yet.
      </Message>
    )
  else
    content = (
      <Results
        key={`${activeId}:${eyeId}:${acView}`}
        data={result.data}
        plotHeight={plotHeight}
      />
    )

  return (
    <div
      className={`simv ${className}`}
      style={{ width: width ?? "100%", height, ...containerStyle }}
      aria-label="Simulation viewer"
      aria-busy={isLoading}
    >
      <style>{styles}</style>
      {active && (
        <div className="simv-toolbar">
          {options.length > 1 ? (
            <label>
              Simulation
              <select
                aria-label="Simulation"
                value={activeId}
                onChange={(event) => {
                  setSelectedId(event.target.value)
                  setSelectedEye(undefined)
                  onSimulationChange?.(event.target.value)
                }}
              >
                {options.map((option, index) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                    {options
                      .slice(0, index)
                      .some((previous) => previous.name === option.name)
                      ? ` (${options.slice(0, index).filter((previous) => previous.name === option.name).length + 1})`
                      : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="simv-name">{active.name}</div>
          )}
          {active.eyes.length > 0 && (
            <label>
              Result
              <select
                aria-label="Result"
                value={eyeId}
                onChange={(event) =>
                  setSelectedEye({
                    simulationId: active.id,
                    eyeId: event.target.value,
                  })
                }
              >
                <option value="">Waveforms</option>
                {active.eyes.map((eye) => (
                  <option key={eye.id} value={eye.id}>
                    {eye.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {result?.data?.kind === "ac-sweep" && (
            <label>
              AC view
              <select
                aria-label="AC view"
                value={acView}
                onChange={(event) => {
                  const view = event.target.value as AcSweepView
                  setLocalAcView(view)
                  onAcSweepViewChange?.(view)
                }}
              >
                <option value="magnitude">Magnitude</option>
                <option value="phase">Phase</option>
              </select>
            </label>
          )}
        </div>
      )}
      {content}
    </div>
  )
}

function Message({
  title,
  children,
  error = false,
}: {
  title: string
  children: ReactNode
  error?: boolean
}): React.JSX.Element {
  return (
    <div className="simv-message" role={error ? "alert" : "status"}>
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  )
}

function Results({
  data,
  plotHeight,
}: {
  data: SimulationData
  plotHeight?: number
}): React.JSX.Element {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const visible = useMemo(
    () =>
      data.series.filter(
        (series) =>
          !hidden.has(series.id) &&
          (series.windows ?? [series.points]).some(
            (points) => points.length > 0,
          ),
      ),
    [data.series, hidden],
  )
  const groups = useMemo(() => {
    const map = new Map<string, SimulationSeries[]>()
    for (const series of visible) {
      const key = series.scope ? "scope" : series.quantity
      map.set(key, [...(map.get(key) ?? []), series])
    }
    return [...map.entries()]
  }, [visible])
  return (
    <div className="simv-content">
      {data.warnings.map((warning) => (
        <p className="simv-notice" key={warning}>
          {warning}
        </p>
      ))}
      {groups.map(([key, series]) => (
        <SimulationChart
          key={key}
          data={data}
          series={series}
          title={
            key === "scope"
              ? "Oscilloscope"
              : key === "voltage"
                ? "Voltage"
                : key === "current"
                  ? "Current"
                  : "Phase"
          }
          unit={key === "scope" ? "div" : series[0]!.unit}
          plotHeight={plotHeight}
        />
      ))}
      {visible.length === 0 && data.series.length > 0 && (
        <Message title="All traces hidden">
          Select a trace below to show it.
        </Message>
      )}
      {data.operatingPoints.length > 0 && (
        <table className="simv-table" aria-label="DC operating points">
          <thead>
            <tr>
              <th scope="col">Measurement</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {data.operatingPoints.map((point) => (
              <tr key={point.id}>
                <td>{point.label}</td>
                <td>{formatValue(point.value, point.unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {data.series.length > 0 && (
        <div className="simv-legend" aria-label="Traces">
          {data.series.map((series) => (
            <button
              key={series.id}
              type="button"
              aria-pressed={!hidden.has(series.id)}
              onClick={() =>
                setHidden((previous) => {
                  const next = new Set(previous)
                  if (next.has(series.id)) next.delete(series.id)
                  else next.add(series.id)
                  return next
                })
              }
            >
              <span
                className="simv-swatch"
                style={{ backgroundColor: series.color }}
              />
              <span>
                <span className="simv-label">{series.label}</span>
                <span className="simv-detail">
                  {series.points.length.toLocaleString("en-US")} samples
                  {series.windows
                    ? ` · ${series.windows.length.toLocaleString("en-US")} eye windows`
                    : ""}
                  {series.scope
                    ? ` · ${formatValue(series.scope.unitsPerDiv, series.unit)}/div · center ${formatValue(series.scope.center, series.unit)} · offset ${series.scope.offsetDivs} div`
                    : ""}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
