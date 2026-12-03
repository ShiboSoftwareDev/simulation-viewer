import type { AnyCircuitElement } from "circuit-json"

export type SimulationCircuitJson = readonly AnyCircuitElement[]
export type AcSweepView = "magnitude" | "phase"
export type Sample = { x: number; y: number }
export type Quantity = "voltage" | "current" | "phase"
export type ScopeDisplay = {
  center: number
  offsetDivs: number
  unitsPerDiv: number
}

export interface SimulationSeries {
  id: string
  label: string
  color: string
  quantity: Quantity
  unit: "V" | "A" | "°"
  /** Original values, without display reduction or scope scaling. */
  points: Sample[]
  /** Separate complete two-UI windows for an eye. Never connect windows. */
  windows?: Sample[][]
  scope?: ScopeDisplay
}

export interface OperatingPoint {
  id: string
  label: string
  value: number
  unit: "V" | "A"
  color: string
}

export interface SimulationData {
  id: string
  name: string
  kind: "transient" | "dc-sweep" | "ac-sweep" | "operating-point" | "eye"
  xAxis: { label: string; unit: string; scale: "linear" | "log" }
  series: SimulationSeries[]
  operatingPoints: OperatingPoint[]
  warnings: string[]
}

export interface SimulationOption {
  id: string
  name: string
  kind: "spice" | "channel"
  eyes: { id: string; name: string }[]
}
