import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

test("only private builds feed versioned standalone releases", async () => {
  const pkg = JSON.parse(await readFile("package.json", "utf8"));
  assert.equal(pkg.private, true);
  assert.equal(pkg.publishConfig, undefined);
  const readme = await readFile("README.md", "utf8");
  assert.ok(
    readme.includes(
      "https://github.com/cpaikr/htmlview/releases/download/v" +
        pkg.version +
        "/install.sh",
    ),
  );
  for (const file of await readdir(".github/workflows")) {
    const workflow = await readFile(".github/workflows/" + file, "utf8");
    assert.doesNotMatch(workflow, /npm publish|release-please|id-token: write/);
  }
  const ci = await readFile(".github/workflows/ci.yml", "utf8");
  assert.match(ci, /GITHUB_REF_NAME.*v\$version/);
  assert.match(ci, /validation\/package\/standalone.sh/);
  assert.match(ci, /actions\/upload-artifact@[a-f0-9]{40}/);
});
