# Simulation Viewer

An embeddable React viewer for saved [Circuit JSON](https://github.com/tscircuit/circuit-json) simulation results. The viewer renders native SVG plots and sample inspection; `circuit-to-svg` owns static graph exports.

Incubating under ShiboSoftwareDev before migration to tscircuit. No npm release yet.

## Development

Use Bun 1.4.3 and Node 24.

```sh
bun install --frozen-lockfile
bun start
```

Open React Cosmos at [localhost:5000](http://localhost:5000). Each example is a small `examples/**/*.fixture.tsx` file. There is no separate demo application.

Fixtures cover transient voltage/current, multiple probes, AC/DC and parameter sweeps, oscilloscope displays, large recordings, channel/eye results, component states, and host integration. Analog inputs come from pinned [circuit-to-svg examples](examples/data/README.md).

```sh
bun run build       # package → dist/
bun run build:site  # Cosmos → cosmos-export/
```

Package code lives in `lib/`. [Repository conventions](docs/conventions.md) describe the handbook rules and existing tscircuit projects used as references.

## Usage

Build and pack locally until the package is released:

```sh
bun run build
bun pm pack
# In a React application:
bun add /absolute/path/to/shibosoftwaredev-simulation-viewer-0.1.0.tgz
```

```tsx
import { SimulationViewer } from "@shibosoftwaredev/simulation-viewer"
import type { CircuitJson } from "circuit-json"

export function Results({ circuitJson }: { circuitJson: CircuitJson }) {
  return <SimulationViewer circuitJson={circuitJson} />
}
```

React/React DOM 18+ and Circuit JSON 0.0.565+ are peer dependencies. The viewer uses a single light appearance. Server rendering is supported; no stylesheet import is needed.

| Prop | Behavior |
| --- | --- |
| `circuitJson` | Saved Circuit JSON results, required. |
| `simulationExperimentId`, `onSimulationChange` | Controlled simulation selection. Defaults to the first result. |
| `acSweepView`, `onAcSweepViewChange` | `"both"`, `"magnitude"`, or `"phase"`; defaults to both. |
| `eyeDiagramId`, `onEyeDiagramChange` | Controlled eye selection. Empty ID selects the channel waveform. |
| `hideControls` | Hide result selectors when the host owns selection; defaults to false. A single transient result needs none. |
| `hideGrid` | Hide plot grid lines; defaults to false. |
| `isLoading`, `error` | Host-provided execution status. |
| `width`, `height`, `plotHeight` | Optional pixel dimensions. Height defaults to 500. |
| `className`, `containerStyle` | Host sizing and scoped styling. Use `height: "100%"` inside a parent with a defined height. |

The component contains plots, inline trace toggles/readouts, and contextual result selectors. The host owns borders, application navigation, file input, export, and appearance controls. Those integrations have separate Cosmos fixtures.

Hover to inspect recorded samples. Click or tap to hold a reading; selecting another sample moves the pinned reading immediately. Use Unpin beside the first plot's coordinate, or Escape, to release it. Unpin appears only while a sample is pinned and releases all linked plots. Focus a plot and use Left/Right or Home/End to step through samples; Enter holds. Readouts use physical units, including scope traces. AC panes share the inspection coordinate. Wheel and drag leave scales fixed.

Large recordings retain every original sample. Display geometry preserves bucket endpoints and extrema. Eye diagrams use declared clock timing and complete two-UI windows; see [viewer behavior](docs/viewer-design.md).

## Data helpers

The `./data` entrypoint has no React or rendering dependencies:

```ts
import {
  getSimulationOptions,
  getSimulationResult,
  toSimulationCsv,
} from "@shibosoftwaredev/simulation-viewer/data"

const simulations = getSimulationOptions(circuitJson)
const selectedSimulation = simulations[0]
if (!selectedSimulation) throw new Error("No saved simulation")
const simulationResult = getSimulationResult({
  circuitJson,
  simulationExperimentId: selectedSimulation.id,
  acSweepView: "magnitude",
})
const csv = toSimulationCsv(simulationResult)
```

It also exports `getChannelSimulationResult` and `getEyeDiagramResult`. CSV contains all original samples in physical units, independently of display reduction and trace visibility.

## Checks

```sh
bun run format:check
bun run typecheck
bun test
bun run test:package
bunx playwright install chromium
bun run test:browser
bun run build:site
```

Browser tests run against Cosmos. To use system Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium`. CI checks formatting, types, Bun tests, the packed package, browser interactions/accessibility, and the Cosmos export.

See [migration notes](docs/migration.md) for the intended Runframe transition and [third-party notices](THIRD_PARTY_NOTICES.md) for fixture attribution.
