import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, mkdirSync, rmSync, symlinkSync } from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

const require = createRequire(import.meta.url)
const directory = mkdtempSync(join(tmpdir(), "simulation-viewer-package-"))
try {
  const [packed] = JSON.parse(
    execFileSync("npm", ["pack", "--json", "--pack-destination", directory], {
      encoding: "utf8",
    }),
  )
  assert.ok(packed.files.some((file) => file.path === "dist/data/index.d.ts"))
  assert.ok(!packed.files.some((file) => file.path.startsWith("demo/")))
  const target = join(
    directory,
    "node_modules/@shibosoftwaredev/simulation-viewer",
  )
  mkdirSync(target, { recursive: true })
  execFileSync("tar", [
    "-xzf",
    join(directory, packed.filename),
    "--strip-components=1",
    "-C",
    target,
  ])
  // Import the data entrypoint before installing any React peer in the consumer.
  execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `
    import assert from 'node:assert/strict';
    import { formatValue, getSimulationOptions } from '@shibosoftwaredev/simulation-viewer/data';
    assert.equal(formatValue(1e-9, 'A'), '1 nA');
    assert.deepEqual(getSimulationOptions([]), []);
  `,
    ],
    { cwd: directory, stdio: "inherit" },
  )
  for (const peer of ["react", "react-dom"])
    symlinkSync(
      dirname(require.resolve(`${peer}/package.json`)),
      join(directory, "node_modules", peer),
      "dir",
    )
  execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `
    import assert from 'node:assert/strict';
    import React from 'react';
    import { renderToStaticMarkup } from 'react-dom/server';
    import { SimulationViewer, AnalogSimulationViewer } from '@shibosoftwaredev/simulation-viewer';
    assert.equal(SimulationViewer, AnalogSimulationViewer);
    assert.match(renderToStaticMarkup(React.createElement(SimulationViewer, { circuitJson: [] })), /No simulation found/);
  `,
    ],
    { cwd: directory, stdio: "inherit" },
  )
  console.log(
    "Packed ESM component and React-free data exports passed consumer checks.",
  )
} finally {
  rmSync(directory, { recursive: true, force: true })
}
