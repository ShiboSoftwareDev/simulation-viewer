import type { SimulationData } from "./types"

const cell = (value: string | number): string => {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** Export the original samples, never the reduced SVG geometry or scope divisions. */
export function toSimulationCsv(data: SimulationData): string {
  const rows: (string | number)[][] = data.operatingPoints.length
    ? [
        ["signal", "value", "unit"],
        ...data.operatingPoints.map((point) => [
          point.label,
          point.value,
          point.unit,
        ]),
      ]
    : [
        [
          "signal",
          data.kind === "eye" ? "Recorded time" : data.xAxis.label,
          "x_unit",
          "value",
          "unit",
        ],
        ...data.series.flatMap((series) =>
          series.points.map((point) => [
            series.label,
            point.x,
            data.kind === "eye" ? "ms" : data.xAxis.unit,
            point.y,
            series.unit,
          ]),
        ),
      ]
  return `${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`
}
