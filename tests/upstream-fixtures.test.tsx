import assert from "node:assert/strict"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"
import { upstreamFixtures } from "../fixtures/circuit-to-svg"
import { createLargeCircuit } from "../fixtures/circuit-to-svg/large-recording"
import {
  nonzeroStartCircuit,
  scopeCircuit,
} from "../fixtures/circuit-to-svg/transient"
import {
  SimulationViewer,
  getSimulationOptions,
  prepareSimulationData,
  getResultId,
  isAnalysisResult,
} from "../src"

for (const fixture of upstreamFixtures) {
  test(`upstream example renders without dropping samples: ${fixture.id}`, () => {
    const circuitJson = fixture.load()
    const before = JSON.stringify(circuitJson)
    const option = getSimulationOptions(circuitJson)[0]!
    for (const view of ["magnitude", "phase"] as const) {
      const data = prepareSimulationData({
        circuitJson,
        simulationExperimentId: option.id,
        acSweepView: view,
      })
      assert.ok(data.series.length + data.operatingPoints.length > 0)
      for (const series of data.series) {
        const raw = circuitJson.find(
          (record) =>
            isAnalysisResult(record) && getResultId(record) === series.id,
        )!
        const values =
          "voltage_levels" in raw
            ? raw.voltage_levels
            : "current_levels" in raw
              ? raw.current_levels
              : "complex_voltages" in raw
                ? raw.complex_voltages
                : "complex_currents" in raw
                  ? raw.complex_currents
                  : undefined
        assert.ok(values)
        assert.equal(series.points.length, values.length)
        assert.ok(
          series.points.every(
            (point) => Number.isFinite(point.x) && Number.isFinite(point.y),
          ),
        )
      }
      if (data.kind !== "ac-sweep") break
    }
    const html = renderToStaticMarkup(
      <SimulationViewer circuitJson={circuitJson} />,
    )
    assert.match(html, /<svg|DC operating points/)
    assert.doesNotMatch(
      html,
      /Unable to display simulation|No recorded results/,
    )
    assert.equal(JSON.stringify(circuitJson), before)
  })
}

test("ported edge-case fixtures retain the upstream clock, spikes and scope transform", () => {
  const start = prepareSimulationData({
    circuitJson: nonzeroStartCircuit,
    simulationExperimentId: "exp_start_time",
  })
  assert.equal(start.series[0]!.points[0]!.x, 0.69758)
  assert.equal(start.series[0]!.points.at(-1)!.x, 0.71556)
  const large = prepareSimulationData({
    circuitJson: createLargeCircuit(),
    simulationExperimentId: "saved_waveform",
  })
  assert.equal(large.series[0]!.points.length, 200001)
  assert.equal(large.series[0]!.points[90000]!.y, -2)
  assert.equal(large.series[0]!.points[150000]!.y, 7)
  const scope = prepareSimulationData({
    circuitJson: scopeCircuit,
    simulationExperimentId: "exp-probe-display-test",
  })
  assert.equal(scope.series[0]!.label, "VO")
  assert.deepEqual(scope.series[0]!.scope, {
    center: 3.3,
    offsetDivs: 3,
    unitsPerDiv: 0.05,
  })
})
