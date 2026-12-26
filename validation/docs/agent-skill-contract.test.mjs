import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const skillDirectory = path.join(process.cwd(), "skills", "htmlview");

test("the distributed htmlview skill preserves its agent contract", async () => {
  const [skill, review, metadata, install] = await Promise.all([
    readFile(path.join(skillDirectory, "SKILL.md"), "utf8"),
    readFile(path.join(skillDirectory, "references", "review-loop.md"), "utf8"),
    readFile(path.join(skillDirectory, "agents", "openai.yaml"), "utf8"),
    readFile(path.join(process.cwd(), "docs", "INSTALL.md"), "utf8"),
  ]);
  const frontmatter = skill.match(/^---\n([\s\S]*?)\n---\n/);

  assert.notEqual(frontmatter, null, "SKILL.md has no YAML frontmatter");
  assert.deepEqual(
    frontmatter[1].split("\n").map((line) => line.split(":", 1)[0]),
    ["name", "description", "disable-model-invocation"],
  );
  assert.match(frontmatter[1], /^name: htmlview$/m);
  assert.match(frontmatter[1], /^disable-model-invocation: true$/m);
  assert.match(frontmatter[1], /^description: .*Explicit invocation only\."$/m);
  for (const command of ["$htmlview", "/htmlview"]) {
    assert.ok(frontmatter[1].includes(command));
    assert.ok(install.includes(`\`${command}\``));
  }
  assert.match(skill, /htmlview <command> --help/);
  assert.match(skill, /narrowest serving grant/);
  assert.match(skill, /references\/review-loop\.md/);
  assert.match(skill, /GitHub Releases installer/);
  assert.match(review, /Delivery does not\s+acknowledge the batch/);
  assert.match(review, /htmlview feedback --after <cursor>/);
  assert.match(review, /feedback returned by either acknowledgement command/);
  assert.match(
    review,
    /Use `--discard-feedback` only with explicit authorization/,
  );
  assert.match(metadata, /default_prompt: "Use \$htmlview /);
  assert.match(metadata, /policy:\n {2}allow_implicit_invocation: false/);

  const installSection = install.match(
    /^## Install the Agent Skill$[\s\S]*?(?=^## Review an installed page$)/m,
  )?.[0];
  const upgradeSection = install.match(
    /^## Upgrade$[\s\S]*?(?=^## Remove$)/m,
  )?.[0];
  assert.notEqual(installSection, undefined);
  assert.notEqual(upgradeSection, undefined);
  for (const section of [installSection, upgradeSection]) {
    assert.match(
      section,
      /^npx skills add "\$skill_source" --skill htmlview --copy$/m,
    );
    assert.match(
      section,
      /^npx skills add "\$skill_source" --skill htmlview --copy --global$/m,
    );
  }
});
