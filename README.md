# Simulation Viewer

An independent React viewer for saved [Circuit JSON](https://github.com/tscircuit/circuit-json) simulation results. Charts render directly as React SVG elements with responsive axes and readable text. There is no image conversion, pan/zoom navigation, schematic viewer, simulation engine, or `circuit-to-svg` dependency.

This repository is incubating under `ShiboSoftwareDev` before migration to tscircuit. Nothing is published to npm yet.

![Transient voltage and current plots](docs/images/transient.png)

## Develop

Node 22.12+ or 24 and npm are supported.

```sh
npm ci
npm run dev
```

Open the development server on port 3000. The demo includes transient, DC, AC, oscilloscope, channel/eye, large-recording, empty, and error examples. Open a saved Circuit JSON file with the file picker; it is processed locally without an upload service. Demo waveforms are explicitly synthetic.

## Consume the package

Until an npm release exists, build and pack this repository, then install the resulting tarball in a React application:

```sh
npm run build
npm pack
# In the consuming application:
npm install /absolute/path/to/shibosoftwaredev-simulation-viewer-0.1.0.tgz
```

```tsx
import { SimulationViewer } from "@shibosoftwaredev/simulation-viewer"
import type { CircuitJson } from "circuit-json"

export function Results({ circuitJson }: { circuitJson: CircuitJson }) {
  return <SimulationViewer circuitJson={circuitJson} />
}
```

React and React DOM 18+ and Circuit JSON 0.0.565+ are peers. The component supports server rendering. No stylesheet import is required. Its styles are scoped to `.simv`; CSS variables such as `--simv-bg`, `--simv-text`, `--simv-muted`, and `--simv-grid` can be overridden through `containerStyle` or a custom class.

### Props

| Prop | Behavior |
| --- | --- |
| `circuitJson` | Required readonly Circuit JSON records containing saved results. |
| `simulationExperimentId` | Optional controlled experiment or channel simulation ID. Defaults to the first available simulation. |
| `onSimulationChange(id)` | Called when the user selects a simulation. |
| `acSweepView` | Optional controlled `"magnitude"` or `"phase"`. Defaults to an internal magnitude/phase selector. |
| `onAcSweepViewChange(view)` | Called when the user changes the AC view. |
| `isLoading`, `error` | Host-provided simulation status. Distinct from absent or malformed results. |
| `width`, `height` | Optional outer dimensions in pixels. An explicit height scrolls content rather than scaling chart text. |
| `plotHeight` | Each plot's height, default 280px, minimum 180px. |
| `className`, `containerStyle` | Container styling. The viewer follows the container width. |

`AnalogSimulationViewer` is a deprecated alias of the same component. `hideSchematic` is accepted as a deprecated compatibility prop; the standalone viewer always shows results without a schematic.

### Supported results

- Transient voltage/current, including explicit adaptive timestamps and regular sample timing.
- DC operating points in a measurement table; voltage/current DC sweeps, including descending sweeps.
- Linear, decade, and octave AC sweeps with magnitude and phase views.
- Parameter-sweep coordinates in trace names; original values and units remain available.
- Probe and oscilloscope names/colors, volts/amps per division, center values, and display offsets. Scope scaling affects display only; sample readouts show physical measurements.
- Saved PCB channel waveforms and declared receiver eye diagrams from the published Circuit JSON schema.

Voltage and current have separate plots unless scope metadata explicitly maps them to divisions. Trace buttons toggle visibility. Hover a waveform for actual recorded sample values, or focus its inspector and use Left/Right, Home/End, and Escape. Wheel and drag gestures do not change chart scale and are available for normal page scrolling.

Large recordings keep all original points in the model. Only SVG display geometry is reduced: each sample bucket preserves its first/last point and extrema in sample order. Axes and sample readouts use the complete recording. This is display reduction, not solver resampling.

### Eye diagrams

Eyes consume `simulation_eye_diagram`, `simulation_pcb_transient_channel_simulation`, `simulation_pcb_driver_receiver_channel`, and `simulation_signal_waveform_result` records. The viewer does not infer a clock from a waveform. Each receiver's declared bit rate and offset establish the unit interval and clock origin.

Only complete overlapping two-UI windows within the measurement gate and recording are drawn. Interior adaptive samples are preserved; only window boundaries are linearly interpolated. With no start gate, the first two UIs after the channel offset are skipped as the viewer's default settling interval. A gate on the declaration overrides this. Each eye trace is limited to 10,000 windows, with an explicit error for larger requests. Disabled drivers and constant literal patterns are excluded. Missing referenced channels or receiver recordings are errors. The older experimental eye format used by schematic-viewer PR #320 is not accepted.

### Headless data API

The `./data` export has no React or rendering imports:

```ts
import {
  getSimulationOptions,
  prepareSimulationData,
  prepareChannelData,
  prepareEyeDiagramData,
} from "@shibosoftwaredev/simulation-viewer/data"

const simulations = getSimulationOptions(circuitJson)
const data = prepareSimulationData({
  circuitJson,
  simulationExperimentId: simulations[0].id,
  acSweepView: "magnitude",
})
```

This API provides a renderer-independent model for sharing normalization with static exporters later. `circuit-to-svg` continues to own static SVG graph/export APIs; this repository does not modify it.

## Validate

```sh
npm run typecheck
npm test
npm run build
npm run test:package
npx playwright install chromium
npm run test:browser
npm run build:demo
```

To use an installed Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium`. Browser tests cover 320px, 390px, and 768px widths, live resizing, navigation behavior, selection, sample inspection, errors, eyes, and large recordings. CI runs the same checks. See [migration notes](docs/migration.md) for the Runframe transition and [third-party notices](THIRD_PARTY_NOTICES.md) for fixture attribution.
