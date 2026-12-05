import { useEffect, useId, useMemo, useRef, useState } from "react"
import { type Axis, project, reduceSamples } from "../data/axes"
import { formatNumber, getDisplayUnit } from "../data/format"
import { getDisplayY } from "../data/prepare-simulation-data"
import type { SimulationData, SimulationSeries } from "../data/types"
import { findNearestSample, readValue } from "../utils/measurements"

export { findNearestSample } from "../utils/measurements"

export function* axisValues(
  series: readonly SimulationSeries[],
  coordinate: "x" | "y",
): Generator<number> {
  for (const entry of series)
    for (const path of entry.windows ?? [entry.points])
      for (const point of path)
        yield coordinate === "x" ? point.x : getDisplayY(point, entry)
}

export interface ChartPane {
  id: string
  title: string
  unit: string
  data: SimulationData
  series: SimulationSeries[]
  yAxis: Axis
}

export function SimulationChart({
  pane,
  visible,
  xAxis,
  axisLeft,
  cursorX,
  onToggle,
  grid,
  plotHeight,
  onHover,
  onPlace,
  onRelease,
  onStep,
}: {
  pane: ChartPane
  visible: ReadonlySet<string>
  xAxis: Axis
  axisLeft: number
  cursorX: number | null
  onToggle: (id: string) => void
  grid: boolean
  plotHeight?: number
  onHover: (x: number | null, referenceId?: string) => void
  onPlace: (x: number, referenceId?: string) => void
  onRelease?: () => void
  onStep: (key: string, referenceId?: string) => void
}): React.JSX.Element {
  const frameRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 800, height: 260 })
  const id = useId().replaceAll(":", "")
  useEffect(() => {
    const element = frameRef.current
    if (!element) return
    const resize = (): void => {
      const bounds = element.getBoundingClientRect()
      setSize({
        width: Math.max(180, bounds.width),
        height: Math.max(180, bounds.height),
      })
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const { width, height } = size
  const series = useMemo(
    () => pane.series.filter((entry) => visible.has(entry.id)),
    [pane.series, visible],
  )
  // Stable scales make visibility changes predictable; all panes share x.
  const yAxis = pane.yAxis
  const xUnit = getDisplayUnit(
    Math.max(Math.abs(xAxis.min), Math.abs(xAxis.max)),
    pane.data.xAxis.unit,
  )
  const yUnit = getDisplayUnit(
    Math.max(Math.abs(yAxis.min), Math.abs(yAxis.max)),
    pane.unit,
  )
  const left = axisLeft
  const right = width - 24
  const top = 12
  const bottom = height - 44
  const xTicks: { value: number; label: string; x: number }[] = []
  let previousTickEnd = -Infinity
  const candidates = [...new Set([xAxis.min, ...xAxis.ticks, xAxis.max])].sort(
    (a, b) => a - b,
  )
  const endLabel = readTick(xAxis.max)
  const endStart = right - endLabel.length * 3.4
  function readTick(tick: number): string {
    const display =
      xAxis.scale === "log" ? getDisplayUnit(tick, pane.data.xAxis.unit) : xUnit
    const prefix =
      xAxis.scale === "log"
        ? display.unit.slice(0, -pane.data.xAxis.unit.length)
        : ""
    return `${formatNumber(tick * display.factor)}${prefix}`
  }
  for (const tick of candidates) {
    const display =
      xAxis.scale === "log" ? getDisplayUnit(tick, pane.data.xAxis.unit) : xUnit
    const prefix =
      xAxis.scale === "log"
        ? display.unit.slice(0, -pane.data.xAxis.unit.length)
        : ""
    const label = `${formatNumber(tick * display.factor)}${prefix}`
    const x = project(tick, xAxis, left, right)
    const halfWidth = label.length * 3.4
    if (tick !== xAxis.max && x + halfWidth > endStart - 14) continue
    if (x - halfWidth <= previousTickEnd + 14 || x + halfWidth > width - 4)
      continue
    xTicks.push({ value: tick, label, x })
    previousTickEnd = x + halfWidth
  }
  const paths = useMemo(
    () =>
      series.flatMap((entry) =>
        (entry.windows ?? [entry.points]).map((points, index) => ({
          id: `${entry.id}-${index}`,
          series: entry,
          d: reduceSamples(points, Math.max(1, right - left))
            .map((point, index) => {
              const x = project(point.x, xAxis, left, right)
              const y = project(getDisplayY(point, entry), yAxis, bottom, top)
              return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`
            })
            .join(" "),
          single: points.length === 1 ? points[0] : undefined,
        })),
      ),
    [series, xAxis, yAxis, right, bottom, left],
  )
  const allowCursor = pane.data.kind !== "eye"
  const coordinate = (
    event: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>,
  ): number => {
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) * width) / bounds.width
    const ratio = Math.max(
      0,
      Math.min(1, (x - left) / Math.max(1, right - left)),
    )
    return xAxis.scale === "log"
      ? 10 **
          (Math.log10(xAxis.min) +
            ratio * (Math.log10(xAxis.max) - Math.log10(xAxis.min)))
      : xAxis.min + ratio * (xAxis.max - xAxis.min)
  }
  const cursor = (value: number): React.JSX.Element => {
    const x = project(value, xAxis, left, right)
    return (
      <g className="simv-cursor" data-cursor="sample">
        <line x1={x} x2={x} y1={top} y2={bottom} strokeDasharray="4 4" />
        {series.map((entry) => {
          const sample = findNearestSample(entry.points, value)
          return sample ? (
            <circle
              key={entry.id}
              cx={project(sample.x, xAxis, left, right)}
              cy={project(getDisplayY(sample, entry), yAxis, bottom, top)}
              r="3"
              fill={entry.color}
              stroke="var(--simv-bg)"
              strokeWidth="1.5"
            />
          ) : null
        })}
      </g>
    )
  }

  return (
    <section
      className="simv-chart"
      aria-label={pane.title}
      style={plotHeight !== undefined ? { flex: "0 0 auto" } : undefined}
    >
      <div className="simv-chart-heading">
        <h3>{pane.title}</h3>
        {allowCursor && cursorX !== null && (
          <div className="simv-coordinate-actions">
            <output
              className="simv-coordinate"
              aria-label={`${pane.title} sample coordinate`}
            >
              {readValue(cursorX, pane.data.xAxis.unit)}
            </output>
            {onRelease && (
              <button
                type="button"
                className="simv-unpin"
                onClick={() => {
                  onRelease()
                  frameRef.current?.focus({ preventScroll: true })
                }}
              >
                Unpin
              </button>
            )}
          </div>
        )}
      </div>
      <div
        className="simv-legend"
        // biome-ignore lint/a11y/useSemanticElements: Chart trace controls form a named group, not a form fieldset.
        role="group"
        aria-label={`${pane.title} traces`}
      >
        {pane.series.map((entry) => {
          const point =
            cursorX !== null && allowCursor
              ? findNearestSample(entry.points, cursorX)
              : undefined
          const description = `${entry.label} · ${entry.points.length.toLocaleString("en-US")} samples${entry.windows ? ` · ${entry.windows.length.toLocaleString("en-US")} eye windows` : ""}${entry.scope ? ` · ${readValue(entry.scope.unitsPerDiv, entry.unit)}/div · center ${readValue(entry.scope.center, entry.unit)} · offset ${entry.scope.offsetDivs} div` : ""}`
          return (
            <button
              type="button"
              key={entry.id}
              className="simv-trace"
              aria-label={`Toggle ${entry.label}`}
              aria-pressed={visible.has(entry.id)}
              title={description}
              onClick={() => onToggle(entry.id)}
            >
              <span className="simv-trace-label">
                <span
                  className="simv-trace-line"
                  style={{ background: entry.color }}
                />
                {entry.label}
              </span>
              <span className="simv-trace-value" aria-hidden="true">
                {point && visible.has(entry.id)
                  ? readValue(point.y, entry.unit)
                  : "\u00a0"}
              </span>
            </button>
          )
        })}
      </div>
      <div
        ref={frameRef}
        className="simv-plot"
        style={
          plotHeight !== undefined
            ? { height: Math.max(180, plotHeight), flex: "0 0 auto" }
            : undefined
        }
        tabIndex={allowCursor ? 0 : undefined}
        role={allowCursor ? "group" : undefined}
        aria-label={
          allowCursor
            ? `${pane.title} sample inspector. Click or tap to pin or move to a sample. Use left and right arrow keys; Enter to pin; Escape or Unpin to release.`
            : undefined
        }
        onKeyDown={(event) => {
          if (
            !allowCursor ||
            ![
              "ArrowLeft",
              "ArrowRight",
              "Home",
              "End",
              "Escape",
              "Enter",
            ].includes(event.key)
          )
            return
          event.preventDefault()
          onStep(event.key, series[0]?.id)
        }}
      >
        <svg
          role="img"
          aria-label={`${pane.title} versus ${pane.data.xAxis.label}`}
          width="100%"
          height="100%"
          viewBox={`0 0 ${width} ${height}`}
          onPointerMove={(event) =>
            allowCursor && onHover(coordinate(event), series[0]?.id)
          }
          onPointerLeave={() => onHover(null)}
          onClick={(event) =>
            allowCursor && onPlace(coordinate(event), series[0]?.id)
          }
        >
          <title>{`${pane.title} versus ${pane.data.xAxis.label}`}</title>
          <defs>
            <clipPath id={`${id}-plot`}>
              <rect
                x={left}
                y={top}
                width={Math.max(1, right - left)}
                height={Math.max(1, bottom - top)}
              />
            </clipPath>
          </defs>
          <rect
            x={left}
            y={top}
            width={Math.max(1, right - left)}
            height={Math.max(1, bottom - top)}
            fill="var(--simv-bg)"
          />
          {yAxis.ticks.map((tick) => {
            const y = project(tick, yAxis, bottom, top)
            const label = formatNumber(tick * yUnit.factor)
            return (
              <g key={tick}>
                {grid && (
                  <line
                    x1={left}
                    x2={right}
                    y1={y}
                    y2={y}
                    stroke={
                      tick === 0 ? "var(--simv-zero)" : "var(--simv-grid)"
                    }
                  />
                )}
                <text x={left - 12} y={y + 4} textAnchor="end" fontSize={11}>
                  {label}
                </text>
              </g>
            )
          })}
          {xTicks.map(({ value, label, x }) => (
            <g key={value}>
              {grid && (
                <line
                  x1={x}
                  x2={x}
                  y1={top}
                  y2={bottom}
                  stroke="var(--simv-grid)"
                />
              )}
              <line
                x1={x}
                x2={x}
                y1={bottom}
                y2={bottom + 4}
                stroke="var(--simv-border)"
              />
              <text
                data-axis="x"
                x={x}
                y={bottom + 19}
                textAnchor="middle"
                fontSize={11}
              >
                {label}
              </text>
            </g>
          ))}
          <line
            x1={left}
            x2={right}
            y1={bottom}
            y2={bottom}
            stroke="var(--simv-border)"
          />
          <text
            x={left - 12}
            y={top - 2}
            textAnchor="end"
            fontSize="11"
            className="simv-axis-unit"
          >
            {yUnit.unit}
          </text>
          <text
            x={(width + left - 24) / 2}
            y={height - 4}
            textAnchor="middle"
            fontSize="11"
          >
            {pane.data.xAxis.label}
            {xUnit.unit
              ? ` (${xAxis.scale === "log" ? pane.data.xAxis.unit : xUnit.unit})`
              : ""}
          </text>
          <g clipPath={`url(#${id}-plot)`}>
            {paths.map(({ id: pathId, series: entry, d, single }) =>
              single ? (
                <circle
                  key={pathId}
                  cx={project(single.x, xAxis, left, right)}
                  cy={project(getDisplayY(single, entry), yAxis, bottom, top)}
                  r="4"
                  fill={entry.color}
                />
              ) : (
                <path
                  key={pathId}
                  data-series-id={entry.id}
                  d={d}
                  fill="none"
                  stroke={entry.color}
                  strokeWidth={pane.data.kind === "eye" ? 1 : 1.6}
                  opacity={pane.data.kind === "eye" ? 0.22 : 1}
                  vectorEffect="non-scaling-stroke"
                />
              ),
            )}
            {allowCursor && cursorX !== null && cursor(cursorX)}
          </g>
        </svg>
        {series.length === 0 && (
          // biome-ignore lint/a11y/useSemanticElements: This live status describes trace visibility rather than a calculated form output.
          <div className="simv-pane-empty" role="status">
            All traces hidden
          </div>
        )}
      </div>
    </section>
  )
}
