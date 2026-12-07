import type { CircuitJson } from "circuit-json"
import {
  acDecadeSweepCircuitJson,
  dcOperatingPointCircuitJson,
} from "./non-transient"
import { mixedTransientCircuit } from "./transient"

export * from "./transient"
export * from "./non-transient"
export * from "./large-recording"
export const upstreamRevision = "8c0c6c67833fcb74fab0f2fc0626b87a59f4fd4b"
export const transientCircuit = mixedTransientCircuit
export const acCircuit = acDecadeSweepCircuitJson
export const biasCircuit = dcOperatingPointCircuitJson
export const multipleSimulations: CircuitJson = [
  ...transientCircuit,
  ...acCircuit,
  ...biasCircuit,
]
