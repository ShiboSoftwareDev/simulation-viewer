import { expect, test } from "bun:test"
import { renderToStaticMarkup } from "react-dom/server"
import { acCircuit, transientCircuit } from "../examples/data/circuit-to-svg"
import { mixedScopeCircuit } from "../examples/data/circuit-to-svg/transient"
import { SimulationViewer } from "../lib"

test("transient, logarithmic AC, and scope SVGs preserve plot geometry", () => {
  for (const [name, circuitJson] of Object.entries({
    transient: transientCircuit,
    logarithmic_ac: acCircuit,
    scope: mixedScopeCircuit,
  })) {
    const markup = renderToStaticMarkup(
      <SimulationViewer circuitJson={circuitJson} />,
    )
    const plots = Array.from(
      markup.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/g),
      ([svg]) =>
        svg
          .replace(/id="[^"]+-plot"/g, 'id="plot"')
          .replace(/clip-path="url\(#[^)]+\)"/g, 'clip-path="url(#plot)"'),
    )
    expect(plots.length).toBeGreaterThan(0)
    expect(plots).toMatchSnapshot(name)
  }
})
