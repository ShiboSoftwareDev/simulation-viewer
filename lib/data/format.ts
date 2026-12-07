const PREFIXES = [
  { power: -15, prefix: "f" },
  { power: -12, prefix: "p" },
  { power: -9, prefix: "n" },
  { power: -6, prefix: "µ" },
  { power: -3, prefix: "m" },
  { power: 0, prefix: "" },
  { power: 3, prefix: "k" },
  { power: 6, prefix: "M" },
  { power: 9, prefix: "G" },
  { power: 12, prefix: "T" },
] as const

export function getDisplayUnit(
  magnitude: number,
  unit: string,
): { factor: number; unit: string } {
  const baseFactor = unit === "ms" ? 0.001 : 1
  const baseUnit = unit === "ms" ? "s" : unit
  if (baseUnit === "°" || baseUnit === "div" || !baseUnit)
    return { factor: 1, unit: baseUnit }
  const absolute = Math.abs(magnitude * baseFactor)
  const power =
    absolute === 0
      ? 0
      : Math.max(-15, Math.min(12, Math.floor(Math.log10(absolute) / 3) * 3))
  const prefix = PREFIXES.find((entry) => entry.power === power)!
  return {
    factor: baseFactor / 10 ** power,
    unit: `${prefix.prefix}${baseUnit}`,
  }
}

export function formatNumber(magnitude: number): string {
  if (Object.is(magnitude, -0) || Math.abs(magnitude) < Number.MIN_VALUE)
    return "0"
  return Number(magnitude.toPrecision(12)).toString()
}

export function formatMeasurement(magnitude: number, unit: string): string {
  const display = getDisplayUnit(magnitude, unit)
  return `${formatNumber(magnitude * display.factor)}${display.unit ? ` ${display.unit}` : ""}`
}
