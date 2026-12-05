import { useMemo, useState } from "react"
import { buildAxis } from "../data/axes"
import { formatNumber, formatValue, getDisplayUnit } from "../data/format"
import type { SimulationData, SimulationSeries } from "../data/types"
import { findNearestSample, readValue } from "../utils/measurements"
import { type ChartPane, SimulationChart, axisValues } from "./SimulationChart"

export function SimulationResults({
  models,
  plotHeight,
  showGrid,
}: {
  models: SimulationData[]
  plotHeight?: number
  showGrid: boolean
}): React.JSX.Element {
  const data = models[0]!
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [hover, setHover] = useState<number | null>(null)
  const [held, setHeld] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState("")
  const cursorX = held ?? hover
  const visible = useMemo(
    () =>
      new Set(
        data.series
          .filter((entry) => !hidden.has(entry.id))
          .map((entry) => entry.id),
      ),
    [data.series, hidden],
  )
  const panes = useMemo(
    () =>
      models.flatMap((model, index) => {
        const groups = new Map<string, SimulationSeries[]>()
        for (const series of model.series) {
          const key = series.scope ? "scope" : series.quantity
          groups.set(key, [...(groups.get(key) ?? []), series])
        }
        return [...groups].map(
          ([key, series]): ChartPane => ({
            id: `${index}:${key}`,
            data: model,
            series,
            yAxis: buildAxis(axisValues(series, "y")),
            title:
              key === "scope"
                ? "Oscilloscope"
                : key === "current"
                  ? "Current"
                  : key === "phase"
                    ? "Phase"
                    : "Voltage",
            unit: key === "scope" ? "div" : series[0]!.unit,
          }),
        )
      }),
    [models],
  )
  const xAxis = useMemo(
    () =>
      buildAxis(axisValues(data.series, "x"), {
        scale: data.xAxis.scale,
        padding: false,
      }),
    [data.series, data.xAxis.scale],
  )
  const axisLeft = useMemo(
    () =>
      Math.max(
        52,
        ...panes.flatMap((pane) => {
          const axis = pane.yAxis
          const unit = getDisplayUnit(
            Math.max(Math.abs(axis.min), Math.abs(axis.max)),
            pane.unit,
          )
          return axis.ticks.map(
            (tick) => formatNumber(tick * unit.factor).length * 6.7 + 20,
          )
        }),
      ),
    [panes],
  )
  const release = (): void => {
    setHeld(null)
    setHover(null)
    setAnnouncement("Sample released.")
  }
  const snap = (x: number, referenceId?: string): number =>
    findNearestSample(
      data.series.find((entry) => entry.id === referenceId)?.points ?? [],
      x,
    )?.x ?? x
  const toggle = (id: string): void =>
    setHidden((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const step = (key: string, referenceId?: string): void => {
    if (key === "Escape") {
      release()
      return
    }
    const reference = data.series.find((entry) => entry.id === referenceId)
    if (!reference?.points.length) return
    const points = reference.points
    const nearest = findNearestSample(points, cursorX ?? points[0]!.x)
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
    setHeld(points[next]!.x)
    setAnnouncement(
      `${reference.label}: ${readValue(points[next]!.y, reference.unit)} at ${readValue(points[next]!.x, data.xAxis.unit)}.`,
    )
  }

  return (
    <div
      className="simv-results"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) release()
      }}
    >
      <div className="simv-sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      {[...new Set(models.flatMap((model) => model.warnings))].map(
        (warning) => (
          <p className="simv-notice" role="alert" key={warning}>
            {warning}
          </p>
        ),
      )}
      {panes.map((pane) => (
        <SimulationChart
          key={pane.id}
          pane={pane}
          visible={visible}
          xAxis={xAxis}
          axisLeft={axisLeft}
          cursorX={cursorX}
          grid={showGrid}
          plotHeight={plotHeight}
          onToggle={toggle}
          onHover={(x, id) => {
            if (held === null) setHover(x === null ? null : snap(x, id))
          }}
          onPlace={(x, id) => {
            const next = snap(x, id)
            if (held === next) release()
            else setHeld(next)
          }}
          onStep={step}
        />
      ))}
      {data.operatingPoints.length > 0 && (
        <table className="simv-table" aria-label="DC operating points">
          <thead>
            <tr>
              <th scope="col">Signal</th>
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
                <td>{formatValue(point.value, point.unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
