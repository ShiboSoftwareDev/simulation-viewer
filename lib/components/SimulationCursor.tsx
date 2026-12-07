import { type AxisProjection, project } from "../data/axes"
import { getDisplayY } from "../data/get-simulation-result"
import type { SimulationSeries } from "../data/types"
import { findNearestSample } from "../utils/measurements"

export function SimulationCursor({
  cursorX,
  series,
  xProjection,
  yProjection,
  top,
  bottom,
}: {
  cursorX: number
  series: SimulationSeries[]
  xProjection: AxisProjection
  yProjection: AxisProjection
  top: number
  bottom: number
}): React.JSX.Element {
  const x = project({ coordinate: cursorX, projection: xProjection })
  return (
    <g className="simv-cursor" data-cursor="sample">
      <line x1={x} x2={x} y1={top} y2={bottom} strokeDasharray="4 4" />
      {series.map((entry) => {
        const sample = findNearestSample(entry.points, cursorX)
        return sample ? (
          <circle
            key={entry.id}
            cx={project({ coordinate: sample.x, projection: xProjection })}
            cy={project({
              coordinate: getDisplayY(sample, entry),
              projection: yProjection,
            })}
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
