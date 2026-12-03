import { useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { prepareChannelData, prepareEyeDiagramData } from "./data/channelData"
import {
  getSimulationOptions,
  prepareSimulationData,
} from "./data/prepareSimulationData"
import type {
  AcSweepView,
  SimulationCircuitJson,
  SimulationData,
} from "./data/types"
import { Workspace } from "./components/Workspace"
import { styles } from "./components/styles"

export type AcSweepDisplay = AcSweepView | "both"
export interface SimulationViewerProps {
  circuitJson: SimulationCircuitJson
  simulationExperimentId?: string
  onSimulationChange?: (simulationExperimentId: string) => void
  acSweepView?: AcSweepDisplay
  onAcSweepViewChange?: (view: AcSweepDisplay) => void
  theme?: "light" | "dark"
  onThemeChange?: (theme: "light" | "dark") => void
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
  | { models: SimulationData[]; error?: never }
  | { error: string; models?: never }

export function SimulationViewer({
  circuitJson,
  simulationExperimentId,
  onSimulationChange,
  acSweepView: controlledAcView,
  onAcSweepViewChange,
  theme: controlledTheme,
  onThemeChange,
  isLoading = false,
  error,
  width,
  height = 640,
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
  const [localAcView, setLocalAcView] = useState<AcSweepDisplay>("both")
  const [localTheme, setLocalTheme] = useState<"light" | "dark">("light")
  const theme = controlledTheme ?? localTheme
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
      const data = eyeId
        ? prepareEyeDiagramData({ circuitJson, eyeDiagramId: eyeId })
        : active.kind === "channel"
          ? prepareChannelData({ circuitJson, simulationId: activeId })
          : prepareSimulationData({
              circuitJson,
              simulationExperimentId: activeId,
              acSweepView: acView === "both" ? "magnitude" : acView,
            })
      const models = [data]
      if (data.kind === "ac-sweep" && acView === "both")
        models.push(
          prepareSimulationData({
            circuitJson,
            simulationExperimentId: activeId,
            acSweepView: "phase",
          }),
        )
      return { models }
    } catch (cause) {
      return { error: cause instanceof Error ? cause.message : String(cause) }
    }
  }, [circuitJson, activeId, active, eyeId, acView, isLoading, error])
  const data = result?.models?.[0]
  const renderError = error ?? result?.error
  const selectors = active && (
    <>
      {options.length > 1 ? (
        <select
          aria-label="Simulation"
          value={activeId}
          title={active.name}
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
      ) : (
        <span className="simv-name" title={active.name}>
          {active.name}
        </span>
      )}
      {active.eyes.length > 0 && (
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
      )}
      {data?.kind === "ac-sweep" && (
        <select
          className="simv-ac-view"
          aria-label="AC view"
          value={acView}
          onChange={(event) => {
            const view = event.target.value as AcSweepDisplay
            setLocalAcView(view)
            onAcSweepViewChange?.(view)
          }}
        >
          <option value="both">Magnitude + phase</option>
          <option value="magnitude">Magnitude</option>
          <option value="phase">Phase</option>
        </select>
      )}
    </>
  )
  let message: ReactNode
  if (isLoading)
    message = (
      <Message title="Running simulation…">
        Waiting for simulation results.
      </Message>
    )
  else if (renderError)
    message = (
      <Message title="Unable to display simulation" error>
        {renderError}
      </Message>
    )
  else if (!active)
    message = (
      <Message title="No simulation found">
        Open Circuit JSON containing saved simulation results.
      </Message>
    )
  else if (
    !data ||
    (!data.series.some((series) =>
      (series.windows ?? [series.points]).some((points) => points.length > 0),
    ) &&
      data.operatingPoints.length === 0)
  )
    message = (
      <Message title="No recorded results">
        This simulation has no saved samples yet.
      </Message>
    )

  return (
    <div
      className={`simv ${className}`}
      data-theme={theme}
      style={{ width: width ?? "100%", height, ...containerStyle }}
      aria-label="Simulation viewer"
      aria-busy={isLoading}
    >
      <style>{styles}</style>
      {message ? (
        <>
          {active && (
            <div className="simv-toolbar">
              <div className="simv-selectors">{selectors}</div>
            </div>
          )}
          {message}
        </>
      ) : (
        <Workspace
          key={`${activeId}:${eyeId}`}
          models={result!.models!}
          selectors={selectors}
          plotHeight={plotHeight}
          theme={theme}
          onThemeChange={(value) => {
            setLocalTheme(value)
            onThemeChange?.(value)
          }}
        />
      )}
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
      <span className="simv-message-mark" aria-hidden="true">
        {error ? "!" : "∿"}
      </span>
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  )
}
