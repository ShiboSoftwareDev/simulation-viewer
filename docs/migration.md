# Migration to tscircuit

The repository and package currently belong to ShiboSoftwareDev. The implementation is reviewed in [simulation-viewer #1](https://github.com/ShiboSoftwareDev/simulation-viewer/pull/1). [Runframe #6597](https://github.com/tscircuit/runframe/pull/6597) is a separate evaluation integration, pinned to a prebuilt GitHub prerelease. The final package name and release must be settled before merging the integration.

## Ownership boundaries

| Layer | Responsibility |
| --- | --- |
| `simulation-viewer` | Embeddable React plots, contextual selectors, inline trace toggles/readouts, and UI states. |
| `simulation-viewer/data` | Circuit JSON result interpretation, physical units, labels, scope transforms, and recorded eye-window folding. No React or SVG generation. |
| `circuit-to-svg` | Static graph and combined schematic SVG exports. Existing APIs remain intact. |
| Simulation engine/host | Running simulations, storing results, and passing loading/error state into the viewer. |

The data module is deliberately separate so its pure helpers can later move to a common Circuit JSON utility package. When that happens, both the viewer and static exporter should depend on the common module. Do not make the exporter depend on the React entrypoint, and do not make the viewer call the static SVG converter.

## Runframe transition

After this package is reviewed and released under its final name, replace:

```tsx
import { AnalogSimulationViewer } from "@tscircuit/schematic-viewer"

<AnalogSimulationViewer
  circuitJson={circuitJson}
  hideSchematic={hideSchematicInAnalogSimulation}
  containerStyle={{ height: "100%" }}
/>
```

with:

```tsx
import { SimulationViewer } from "@tscircuit/simulation-viewer"

<SimulationViewer
  circuitJson={circuitJson}
  isLoading={isAnalogSimulationGraphPending}
  error={analogSimulationError?.message}
  containerStyle={{ height: "100%" }}
/>
```

The `@tscircuit` name above is the intended future name, not an existing release from this repository. During evaluation, use the `@shibosoftwaredev` packed package name instead.

The host owns the surrounding border, tabs, application title, and export actions. Use `hideControls` when it also owns result selection, and pass `simulationExperimentId`, `eyeDiagramId`, and `acSweepView` as appropriate. `hideGrid` hides plot grid lines. The viewer uses a single light appearance. `toSimulationCsv` is a headless helper for host export actions.

The Runframe simulation tab uses the standalone results viewer by default. Explicit `hideSchematicInAnalogSimulation={false}` retains the previous combined schematic/graph renderer in the host; the standalone package has no schematic renderer or ignored compatibility props. Hosts can also compose their existing `SchematicViewer` in a separate pane. Schematic-specific `colorOverrides` are not a viewer prop; use scoped chart CSS variables for styling.

Check loading/error behavior, experiment selection, layout at narrow widths, and large recordings in the actual host before deleting the old component. Passing the Cosmos fixtures does not establish that Runframe/Desktop migration is complete.

## Existing PRs

- schematic-viewer #319 is a mechanical rename. Preserve an alias if upstream consumers require it; renaming alone does not separate rendering.
- schematic-viewer #320 includes useful provenance/fixtures and UI work, but uses the older experimental eye records and SVG-image renderer. Port useful tests and fixture provenance deliberately rather than merging its component into this package.
- circuit-to-svg #953 was closed without merging. A future static eye exporter should consume the shared data model and the current published eye schema.

## Before the transfer

1. Review the package API and run the complete checks on real saved SPICE/channel recordings.
2. Move normalization into an agreed common utility location and adopt it in the static exporter with its own regression suite.
3. Transfer this GitHub repository, update the package scope/repository links, and add the organization's publish workflow.
4. Release the package, migrate Runframe/Desktop, and verify the bundled dependency graph.

No repository transfer, upstream package edits, or publication occurs automatically.
