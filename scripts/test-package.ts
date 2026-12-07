import assert from "node:assert/strict"
import {
  mkdir,
  mkdtemp,
  readdir,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"

const packageDirectory = resolve(import.meta.dir, "..")
const directory = await mkdtemp(join(tmpdir(), "simulation-viewer-package-"))
const require = createRequire(import.meta.url)
const run = (command: string[], cwd = packageDirectory) => {
  const result = Bun.spawnSync(command, {
    cwd,
    stdout: "inherit",
    stderr: "inherit",
  })
  if (result.exitCode !== 0)
    throw new Error(`Package consumer command failed: ${command.join(" ")}`)
}

try {
  run([process.execPath, "pm", "pack", "--destination", directory])
  const archive = (await readdir(directory)).find((name) =>
    name.endsWith(".tgz"),
  )
  assert.ok(archive, "bun pm pack did not produce an archive")
  const target = join(
    directory,
    "node_modules/@shibosoftwaredev/simulation-viewer",
  )
  await mkdir(target, { recursive: true })
  run([
    "tar",
    "-xzf",
    join(directory, archive),
    "--strip-components=1",
    "-C",
    target,
  ])
  const packed = await Bun.file(join(target, "package.json")).json()
  assert.deepEqual(packed.exports["./data"], {
    types: "./dist/data/index.d.ts",
    import: "./dist/data/index.js",
  })
  assert.ok(!(await readdir(target)).includes("examples"))
  await writeFile(
    join(directory, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  )
  for (const dependency of Object.keys(packed.dependencies ?? {}))
    await symlink(
      dirname(require.resolve(`${dependency}/package.json`)),
      join(directory, "node_modules", dependency),
      "dir",
    )
  // Node loads the pure data entrypoint before any React peer is installed.
  run(
    [
      "node",
      "--input-type=module",
      "-e",
      `
    import assert from 'node:assert/strict';
    import {formatMeasurement,getSimulationOptions} from '@shibosoftwaredev/simulation-viewer/data';
    assert.equal(formatMeasurement(1e-9,'A'),'1 nA');
    assert.deepEqual(getSimulationOptions([]),[]);
  `,
    ],
    directory,
  )
  for (const peer of ["react", "react-dom", "circuit-json"])
    await symlink(
      dirname(require.resolve(`${peer}/package.json`)),
      join(directory, "node_modules", peer),
      "dir",
    )
  await mkdir(join(directory, "node_modules/@types"), { recursive: true })
  for (const peer of ["react", "react-dom"])
    await symlink(
      dirname(require.resolve(`@types/${peer}/package.json`)),
      join(directory, "node_modules/@types", peer),
      "dir",
    )
  run(
    [
      "node",
      "--input-type=module",
      "-e",
      `
    import assert from 'node:assert/strict';
    import React from 'react';
    import {renderToStaticMarkup} from 'react-dom/server';
    import {SimulationViewer} from '@shibosoftwaredev/simulation-viewer';
    assert.match(renderToStaticMarkup(React.createElement(SimulationViewer,{circuitJson:[]})),/No simulation found/);
  `,
    ],
    directory,
  )
  await writeFile(
    join(directory, "consume.tsx"),
    `
    import {SimulationViewer,type SimulationViewerProps} from '@shibosoftwaredev/simulation-viewer';
    import {getSimulationResult} from '@shibosoftwaredev/simulation-viewer/data';
    const props:SimulationViewerProps={circuitJson:[],hideControls:true};
    const viewer=<SimulationViewer {...props}/>;
    void viewer;void getSimulationResult;
  `,
  )
  await writeFile(
    join(directory, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ESNext",
        module: "ESNext",
        moduleResolution: "bundler",
        jsx: "react-jsx",
        strict: true,
        skipLibCheck: true,
        noEmit: true,
      },
      include: ["consume.tsx"],
    }),
  )
  run([
    process.execPath,
    "x",
    "--no-install",
    "tsc",
    "--noEmit",
    "-p",
    join(directory, "tsconfig.json"),
  ])
  console.log(
    "Packed package: Node ESM, React-free data, SSR, and consumer types passed.",
  )
} finally {
  await rm(directory, { recursive: true, force: true })
}
