# Repository conventions

This repository follows the development setup of existing tscircuit packages:

The [tscircuit code guide](https://github.com/tscircuit/handbook/blob/main/guides/code.md) governs naming, function parameters, module boundaries, and coordinate transforms. The [API guide](https://github.com/tscircuit/handbook/blob/main/guides/api-design.md) governs optional flags and flat component props. Plot projections use `transformation-matrix`; cursor state lives in a separate reducer rather than nested component helpers.

| Reference | Conventions used here |
| --- | --- |
| [schematic-viewer](https://github.com/tscircuit/schematic-viewer) | `lib/`, `examples/`, Cosmos fixtures/decorator, tsup package builds, Biome, Bun checks, packed-package validation. |
| [pcb-viewer](https://github.com/tscircuit/pcb-viewer) | Cosmos fixture discovery, host-sized viewer examples, separate package and fixture-site builds. |
| [circuit-to-svg](https://github.com/tscircuit/circuit-to-svg) | Bun tests, Biome, Cosmos/Vite export, pinned simulation examples. |
| [simple-3d-svg](https://github.com/tscircuit/simple-3d-svg) | Small fixture files, `lib/` exports, Bun/tsup, separate Cosmos export. |
| [3d-viewer](https://github.com/tscircuit/3d-viewer) | React peer dependencies, external React in package builds, browser checks outside library code. It uses Storybook; this repository uses Cosmos. |
| [tscircuit-autorouter](https://github.com/tscircuit/tscircuit-autorouter) | Bun lockfile, lazy Cosmos fixtures, Biome formatting, independent Bun CI checks. |

## Layout

- `lib/`: package implementation; `lib/index.ts` and `lib/data/index.ts` are public entrypoints.
- `examples/`: individual Cosmos fixtures; `examples/data/` contains shared input records and provenance.
- `tests/`: Bun data and server-rendering tests.
- `playwright/`: browser tests against the real Cosmos fixtures.
- `scripts/test-package.ts`: packed-package ESM, SSR, headless import, and consumer type checks.

`bun start` runs Cosmos. `bun run build` builds the npm package; `bun run build:site` exports Cosmos. Dependencies are pinned through `bun.lock`; CI uses frozen installs.

The [bootstrap guide](https://github.com/tscircuit/handbook/blob/main/guides/bootstrapping-repos.md) also describes source-only packages and disabling lockfiles as general defaults. This repository retains its existing frozen Bun installs and compiled ESM/declarations so Node, SSR, and non-Bun consumers can use the package. Those consumer paths are checked against the packed archive.

The viewer does not import fixture code, Cosmos, or `circuit-to-svg`. Host-specific controls stay in their own fixtures.
