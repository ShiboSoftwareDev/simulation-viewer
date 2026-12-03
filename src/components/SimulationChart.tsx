import { useEffect, useId, useMemo, useRef, useState } from "react"
import { buildAxis, project, reduceSamples, type Axis } from "../data/axes"
import { formatNumber, formatValue, getDisplayUnit } from "../data/format"
import { getDisplayY } from "../data/prepareSimulationData"
import type { Sample, SimulationData, SimulationSeries } from "../data/types"

export function findNearestSample(
  points: readonly Sample[],
  x: number,
): Sample | undefined {
  if (points.length === 0) return undefined
  const descending = points[0]!.x > points.at(-1)!.x
  let low = 0
  let high = points.length - 1
  while (low < high) {
    const middle = (low + high) >>> 1
    if (descending ? points[middle]!.x > x : points[middle]!.x < x)
      low = middle + 1
    else high = middle
  }
  const candidate = points[low]!
  const previous = points[Math.max(0, low - 1)]!
  return Math.abs(previous.x - x) < Math.abs(candidate.x - x)
    ? previous
    : candidate
}

function* axisValues(
  series: readonly SimulationSeries[],
  coordinate: "x" | "y",
): Generator<number> {
  for (const entry of series) {
    for (const path of entry.windows ?? [entry.points]) {
      for (const point of path)
        yield coordinate === "x" ? point.x : getDisplayY(point, entry)
    }
  }
}

function makePath(
  points: readonly Sample[],
  series: SimulationSeries,
  xAxis: Axis,
  yAxis: Axis,
  width: number,
  height: number,
  left: number,
): string {
  const plotWidth = Math.max(1, width - left - 22)
  return reduceSamples(points, plotWidth)
    .map((point, index) => {
      const x = project(point.x, xAxis, left, width - 22)
      const y = project(getDisplayY(point, series), yAxis, height - 48, 18)
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(" ")
}

export function SimulationChart({
  data,
  series,
  title,
  unit,
  plotHeight = 280,
}: {
  data: SimulationData
  series: SimulationSeries[]
  title: string
  unit: string
  plotHeight?: number
}): React.JSX.Element {
  const frameRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(800)
  const [cursor, setCursor] = useState<number | null>(null)
  const id = useId().replaceAll(":", "")
  useEffect(() => {
    const element = frameRef.current
    if (!element) return
    const resize = (): void =>
      setWidth(Math.max(180, element.getBoundingClientRect().width))
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const height = Math.max(180, plotHeight)
  const xAxis = useMemo(
    () =>
      buildAxis(axisValues(series, "x"), {
        scale: data.xAxis.scale,
        padding: false,
      }),
    [series, data.xAxis.scale],
  )
  const yAxis = useMemo(() => buildAxis(axisValues(series, "y")), [series])
  const xUnit = getDisplayUnit(
    Math.max(Math.abs(xAxis.min), Math.abs(xAxis.max)),
    data.xAxis.unit,
  )
  const yUnit = getDisplayUnit(
    Math.max(Math.abs(yAxis.min), Math.abs(yAxis.max)),
    unit,
  )
  const left = Math.max(
    64,
    ...yAxis.ticks.map(
      (tick) => formatNumber(tick * yUnit.factor).length * 7 + 30,
    ),
  )
  const xTicks: { value: number; label: string; x: number }[] = []
  let previousTickEnd = -Infinity
  for (const tick of xAxis.ticks) {
    const display =
      xAxis.scale === "log" ? getDisplayUnit(tick, data.xAxis.unit) : xUnit
    const prefix =
      xAxis.scale === "log"
        ? display.unit.slice(0, -data.xAxis.unit.length)
        : ""
    const label = `${formatNumber(tick * display.factor)}${prefix}`
    const x = project(tick, xAxis, left, width - 22)
    const halfWidth = label.length * 3.5
    if (x - halfWidth <= previousTickEnd + 8) continue
    xTicks.push({ value: tick, label, x })
    previousTickEnd = x + halfWidth
  }
  const paths = useMemo(
    () =>
      series.flatMap((entry) =>
        (entry.windows ?? [entry.points]).map((points, index) => ({
          id: `${entry.id}-${index}`,
          series: entry,
          d: makePath(points, entry, xAxis, yAxis, width, height, left),
          single: points.length === 1 ? points[0] : undefined,
        })),
      ),
    [series, xAxis, yAxis, width, height, left],
  )
  const cursorX =
    cursor === null ? null : project(cursor, xAxis, left, width - 22)
  const allowCursor = data.kind !== "eye"
  const tickFontSize = width < 400 ? 11 : 12

  return (
    <section className="simv-chart" aria-label={title}>
      <div className="simv-chart-heading">
        <h3>{title}</h3>
        <span>
          {data.kind === "eye" ? "Recorded eye windows" : "Recorded samples"}
        </span>
      </div>
      <div
        ref={frameRef}
        className="simv-plot"
        tabIndex={allowCursor ? 0 : undefined}
        role={allowCursor ? "group" : undefined}
        aria-label={
          allowCursor
            ? `${title} sample inspector. Use left and right arrow keys.`
            : undefined
        }
        onKeyDown={(event) => {
          if (
            !allowCursor ||
            !["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(
              event.key,
            )
          )
            return
          event.preventDefault()
          const points = series[0]?.points ?? []
          if (event.key === "Escape") {
            setCursor(null)
            return
          }
          if (event.key === "Home") {
            setCursor(points[0]?.x ?? null)
            return
          }
          if (event.key === "End") {
            setCursor(points.at(-1)?.x ?? null)
            return
          }
          const nearest = findNearestSample(points, cursor ?? xAxis.min)
          const index = nearest ? points.indexOf(nearest) : 0
          const next = Math.max(
            0,
            Math.min(
              points.length - 1,
              index + (event.key === "ArrowRight" ? 1 : -1),
            ),
          )
          setCursor(points[next]?.x ?? null)
        }}
      >
        <svg
          role="img"
          aria-label={`${title} versus ${data.xAxis.label}`}
          width="100%"
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          onPointerMove={(event) => {
            if (!allowCursor) return
            const bounds = event.currentTarget.getBoundingClientRect()
            const x = ((event.clientX - bounds.left) * width) / bounds.width
            const ratio = Math.max(
              0,
              Math.min(1, (x - left) / Math.max(1, width - left - 22)),
            )
            setCursor(
              xAxis.scale === "log"
                ? 10 **
                    (Math.log10(xAxis.min) +
                      ratio * (Math.log10(xAxis.max) - Math.log10(xAxis.min)))
                : xAxis.min + ratio * (xAxis.max - xAxis.min),
            )
          }}
          onPointerLeave={() => setCursor(null)}
        >
          <title>{`${title} versus ${data.xAxis.label}`}</title>
          <defs>
            <clipPath id={`${id}-plot`}>
              <rect
                x={left}
                y={18}
                width={Math.max(1, width - left - 22)}
                height={height - 66}
              />
            </clipPath>
          </defs>
          {yAxis.ticks.map((tick) => {
            const y = project(tick, yAxis, height - 48, 18)
            return (
              <g key={tick}>
                <line
                  x1={left}
                  x2={width - 22}
                  y1={y}
                  y2={y}
                  stroke="var(--simv-grid)"
                />
                <text
                  x={left - 9}
                  y={y + 4}
                  textAnchor="end"
                  fontSize={tickFontSize}
                >
                  {formatNumber(tick * yUnit.factor)}
                </text>
              </g>
            )
          })}
          {xTicks.map(({ value, label, x }) => {
            return (
              <g key={value}>
                <line
                  x1={x}
                  x2={x}
                  y1={18}
                  y2={height - 48}
                  stroke="var(--simv-grid)"
                />
                <text
                  data-axis="x"
                  x={x}
                  y={height - 28}
                  textAnchor="middle"
                  fontSize={tickFontSize}
                >
                  {label}
                </text>
              </g>
            )
          })}
          <text
            x={16}
            y={(height - 30) / 2}
            transform={`rotate(-90, 16, ${(height - 30) / 2})`}
            textAnchor="middle"
            fontSize={12}
          >
            {yUnit.unit}
          </text>
          <text
            x={(width + left - 22) / 2}
            y={height - 7}
            textAnchor="middle"
            fontSize={12}
          >
            {data.xAxis.label}
            {xUnit.unit
              ? ` (${xAxis.scale === "log" ? data.xAxis.unit : xUnit.unit})`
              : ""}
          </text>
          <g clipPath={`url(#${id}-plot)`}>
            {paths.map(({ id: pathId, series: entry, d, single }) =>
              single ? (
                <circle
                  key={pathId}
                  cx={project(single.x, xAxis, left, width - 22)}
                  cy={project(
                    getDisplayY(single, entry),
                    yAxis,
                    height - 48,
                    18,
                  )}
                  r={4}
                  fill={entry.color}
                />
              ) : (
                <path
                  key={pathId}
                  data-series-id={entry.id}
                  d={d}
                  fill="none"
                  stroke={entry.color}
                  strokeWidth={data.kind === "eye" ? 1 : 1.7}
                  opacity={data.kind === "eye" ? 0.22 : 1}
                  vectorEffect="non-scaling-stroke"
                />
              ),
            )}
            {cursorX !== null && (
              <line
                x1={cursorX}
                x2={cursorX}
                y1={18}
                y2={height - 48}
                stroke="var(--simv-muted)"
                strokeDasharray="4 4"
              />
            )}
          </g>
        </svg>
        {cursor !== null && (
          <div className="simv-readout" role="status" aria-live="polite">
            <strong>{formatValue(cursor, data.xAxis.unit)}</strong>
            {series.map((entry) => {
              const point = findNearestSample(entry.points, cursor)
              return point ? (
                <span key={entry.id}>
                  {entry.label}: <b>{formatValue(point.y, entry.unit)}</b>
                </span>
              ) : null
            })}
          </div>
        )}
      </div>
    </section>
  )
}
