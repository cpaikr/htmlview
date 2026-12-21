import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

test("a release bump changes the bundled version without a source edit", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "hv-version-"));
  try {
    const manifest = path.join(directory, "package.json");
    const outfile = path.join(directory, "version.mjs");
    await writeFile(manifest, JSON.stringify({ version: "99.8.7" }));
    await mkdir(path.join(directory, "src"));
    const entry = path.join(directory, "src/version.ts");
    await copyFile("src/version.ts", entry);
    await build({
      entryPoints: [entry],
      bundle: true,
      format: "esm",
      outfile,
    });
    const bundled = await import(pathToFileURL(outfile).href);
    assert.equal(bundled.htmlviewVersion, "99.8.7");
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
