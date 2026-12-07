import type { MouseEvent, PointerEvent } from "react"
import {
  type Axis,
  type AxisProjection,
  createAxisProjection,
  project,
  unproject,
} from "../data/axes"
import { formatNumber, getDisplayUnit } from "../data/format"

export function measurePlotSize(element: HTMLDivElement): {
  width: number
  height: number
} {
  const bounds = element.getBoundingClientRect()
  return {
    width: Math.max(180, bounds.width),
    height: Math.max(180, bounds.height),
  }
}

export function formatAxisTick({
  tick,
  axis,
  unit,
}: { tick: number; axis: Axis; unit: string }): string {
  const display = getDisplayUnit(
    axis.scale === "log"
      ? tick
      : Math.max(Math.abs(axis.min), Math.abs(axis.max)),
    unit,
  )
  const prefix = axis.scale === "log" ? display.unit.slice(0, -unit.length) : ""
  return `${formatNumber(tick * display.factor)}${prefix}`
}

export function getPointerCoordinate({
  event,
  plotWidth,
  projection,
}: {
  event: PointerEvent<SVGSVGElement> | MouseEvent<SVGSVGElement>
  plotWidth: number
  projection: AxisProjection
}): number {
  const bounds = event.currentTarget.getBoundingClientRect()
  const viewportProjection = createAxisProjection({
    axis: {
      min: bounds.left,
      max: bounds.left + Math.max(1, bounds.width),
      ticks: [],
      scale: "linear",
    },
    startPx: 0,
    endPx: plotWidth,
  })
  const pixel = project({
    coordinate: event.clientX,
    projection: viewportProjection,
  })
  return Math.max(
    projection.axis.min,
    Math.min(projection.axis.max, unproject({ pixel, projection })),
  )
}
