# Simulation fixtures

The Cosmos fixtures and renderer tests use examples extracted from [tscircuit/circuit-to-svg](https://github.com/tscircuit/circuit-to-svg/tree/8c0c6c67833fcb74fab0f2fc0626b87a59f4fd4b), pinned to revision `8c0c6c67833fcb74fab0f2fc0626b87a59f4fd4b` (ISC license).

There are 25 corresponding `.fixture.tsx` files under `examples/transient/`, `scope/`, `ac/`, `dc/`, and `parameter-sweeps/`. Samples, experiment/result IDs, names, colors, timing, sweep coordinates, and scope transforms are preserved. Source files below identify the upstream cases. Type imports point to `circuit-json`; Bun test code, SVG assertions, and unrelated schematic setup are omitted. The viewer does not import `circuit-to-svg` at runtime.

| Local file                          | Upstream source and cases                                                                                                                                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `circuit-to-svg/transient.ts`       | `tests/sim/simulation-graph.test.ts`: voltage graphs, voltage/current, probe labels, scope provenance, mixed scope, four/five-channel scope.                                                                          |
| `circuit-to-svg/transient.ts`       | `tests/sim/simulation-graph-{long-legend-names,dac-legend-width,overlapping-lines,start-time,colors}.test.ts`: corresponding regression examples.                                                                     |
| `circuit-to-svg/non-transient.ts`   | `tests/fixtures/non-transient-simulation-results.ts`: DC operating point, voltage/current DC sweeps, linear/decade/octave AC sweeps, and transient/DC/AC/operating-point parameter sweeps.                            |
| `circuit-to-svg/large-recording.ts` | `tests/sim/simulation-graph-large-node.test.ts`: the Node child input, with 200,001 samples, its original ramp, and spikes at indices 90,000 and 150,000. Generated lazily rather than committing a large JSON array. |

`multipleSimulations` composes the unchanged upstream voltage/current transient, AC decade, and DC operating-point records for selector tests. The empty/error examples exercise viewer states; the error input deliberately corrupts a copy of the transient timestamps.

`circuit-to-svg/multi-probe.json` comes from `tests/sim/simulation-graph-four-channel-example.test.tsx`. Its `scope` case preserves the generated probes, three voltage graphs, one current graph, and scope display records for VO, L1, L2, and IL. The `graphs` variant omits scope display records and adds canonical probe-ID references alongside the upstream legacy references, so probe names/colors resolve in separate voltage/current plots. Both views use the original four timestamps, measurements, and units. The placeholder schematic is omitted.

The source revision has no published-schema channel/eye example. `channel-eye.ts` is a separate, explicitly generated regression input used by the channel fixtures and tests. Other numeric edge cases are small mutations within individual tests.

When updating the pinned revision, review the source cases above, retain the original measurements, and update source links and [third-party notices](../../THIRD_PARTY_NOTICES.md). Run the Bun and browser tests, then inspect the Cosmos fixtures.
