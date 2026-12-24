import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  symlinkSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

// Materialize only locked production dependencies, without pnpm store links.
function copyDependencies(source, destination) {
  const metadata = JSON.parse(
    readFileSync(path.join(source, "package.json"), "utf8"),
  );
  for (const name of Object.keys(metadata.dependencies ?? {})) {
    const resolve = createRequire(path.join(source, "package.json"));
    const root = resolve.resolve
      .paths(name)
      .find((dir) => existsSync(path.join(dir, name, "package.json")));
    if (!root) throw new Error("Missing locked dependency " + name);
    const location = realpathSync(path.join(root, name));
    const target = path.join(destination, "node_modules", name);
    cpSync(location, target, {
      recursive: true,
      filter: (file) => path.basename(file) !== "node_modules",
    });
    copyDependencies(location, target);
  }
}
const [tarball, prefix] = process.argv.slice(2);
const app = path.join(prefix, "app");
mkdirSync(app, { recursive: true });
execFileSync("tar", ["-xf", tarball, "--strip-components=1", "-C", app]);
copyDependencies(process.cwd(), app);
mkdirSync(path.join(prefix, "bin"), { recursive: true });
chmodSync(path.join(app, "dist", "cli.js"), 0o755);
symlinkSync("../app/dist/cli.js", path.join(prefix, "bin", "htmlview"));
