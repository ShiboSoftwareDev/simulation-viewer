import type { Sample } from "./types"

export interface Axis {
  min: number
  max: number
  ticks: number[]
  scale: "linear" | "log"
}

export function buildAxis(
  values: Iterable<number>,
  {
    scale = "linear",
    padding = true,
  }: { scale?: "linear" | "log"; padding?: boolean } = {},
): Axis {
  let min = Infinity
  let max = -Infinity
  for (const value of values) {
    if (!Number.isFinite(value) || (scale === "log" && value <= 0))
      throw new Error(
        "Axis values must be finite and positive on logarithmic axes",
      )
    min = Math.min(min, value)
    max = Math.max(max, value)
  }
  if (min === Infinity)
    return { min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], scale: "linear" }
  if (scale === "log") {
    if (min === max) {
      min /= 10
      max *= 10
    }
    const low = Math.log10(min)
    const high = Math.log10(max)
    const stride = Math.max(1, Math.ceil((high - low) / 6))
    const ticks: number[] = []
    for (
      let exponent = Math.ceil(low);
      exponent <= Math.floor(high);
      exponent += stride
    )
      ticks.push(10 ** exponent)
    if (ticks.length < 2) ticks.splice(0, ticks.length, min, max)
    return { min, max, ticks, scale }
  }
  const span = max - min
  const extra =
    span === 0 ? Math.abs(min) * 0.05 || 1 : padding ? span * 0.06 : 0
  min -= extra
  max += extra
  const rawStep = (max - min) / 5
  const power = 10 ** Math.floor(Math.log10(rawStep))
  const step =
    ([1, 2, 2.5, 5, 10].find((candidate) => candidate * power >= rawStep) ??
      10) * power
  const ticks: number[] = []
  for (
    let index = Math.ceil(min / step);
    index * step <= max && ticks.length < 20;
    index++
  )
    ticks.push(index * step)
  return { min, max, ticks, scale }
}

export function project(
  value: number,
  axis: Axis,
  start: number,
  end: number,
): number {
  const transform =
    axis.scale === "log" ? Math.log10 : (input: number): number => input
  return (
    start +
    ((transform(value) - transform(axis.min)) /
      (transform(axis.max) - transform(axis.min))) *
      (end - start)
  )
}

/** Reduce display geometry only; keep each bucket's extrema in sample order. */
export function reduceSamples(
  points: readonly Sample[],
  budget: number,
): readonly Sample[] {
  const buckets = Math.max(1, Math.floor(budget))
  if (points.length <= buckets * 4) return points
  const result: Sample[] = []
  for (let bucket = 0; bucket < buckets; bucket++) {
    const start = Math.floor((bucket * points.length) / buckets)
    const end = Math.floor(((bucket + 1) * points.length) / buckets)
    let minIndex = start
    let maxIndex = start
    for (let index = start + 1; index < end; index++) {
      if (points[index]!.y < points[minIndex]!.y) minIndex = index
      if (points[index]!.y > points[maxIndex]!.y) maxIndex = index
    }
    for (const index of [...new Set([start, minIndex, maxIndex, end - 1])].sort(
      (a, b) => a - b,
    ))
      result.push(points[index]!)
  }
  return result
}
