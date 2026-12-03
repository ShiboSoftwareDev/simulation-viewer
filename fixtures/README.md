# Simulation fixtures

The demo and renderer tests use examples extracted from [tscircuit/circuit-to-svg](https://github.com/tscircuit/circuit-to-svg/tree/8c0c6c67833fcb74fab0f2fc0626b87a59f4fd4b), pinned to revision `8c0c6c67833fcb74fab0f2fc0626b87a59f4fd4b` (ISC license).

The catalog in [circuit-to-svg/index.ts](circuit-to-svg/index.ts) provides 23 selectable examples and a source path for each. Samples, experiment/result IDs, names, colors, timing, sweep coordinates, and scope transforms are preserved. Type imports point to `circuit-json`; Bun test code, SVG assertions, and unrelated schematic setup are omitted. The viewer does not import `circuit-to-svg` at runtime.

| Local file                          | Upstream source and cases                                                                                                                                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `circuit-to-svg/transient.ts`       | `tests/sim/simulation-graph.test.ts`: voltage graphs, voltage/current, probe labels, scope provenance, mixed scope, four/five-channel scope.                                                                          |
| `circuit-to-svg/transient.ts`       | `tests/sim/simulation-graph-{long-legend-names,dac-legend-width,overlapping-lines,start-time,colors}.test.ts`: corresponding regression examples.                                                                     |
| `circuit-to-svg/non-transient.ts`   | `tests/fixtures/non-transient-simulation-results.ts`: DC operating point, voltage/current DC sweeps, linear/decade/octave AC sweeps, and transient/DC/AC/operating-point parameter sweeps.                            |
| `circuit-to-svg/large-recording.ts` | `tests/sim/simulation-graph-large-node.test.ts`: the Node child input, with 200,001 samples, its original ramp, and spikes at indices 90,000 and 150,000. Generated lazily rather than committing a large JSON array. |

`multipleSimulations` composes the unchanged upstream voltage/current transient, AC decade, and DC operating-point records for selector tests. The empty/error examples exercise viewer states; the error input deliberately corrupts a copy of the transient timestamps.

The source revision has no published-schema channel/eye example. `tests/fixtures/channel-eye.ts` is a separate, explicitly generated regression input for that feature, exercised through file loading in the browser tests. Other numeric edge cases are small mutations within individual tests. Neither is presented as an upstream example in the demo.

When updating the pinned revision, review the source cases above, retain the original measurements, and update source links and [third-party notices](../THIRD_PARTY_NOTICES.md). Run the data/render tests and the browser catalog test, then regenerate and inspect the documentation screenshots.
