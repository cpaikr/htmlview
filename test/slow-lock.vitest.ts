import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { Effect } from "effect";
import { expect, it, vi } from "vitest";
import {
  acquireSupervisorLock,
  ensurePrivateStateDirectory,
  statePaths,
} from "../src/supervisor/state.js";

vi.mock("node:fs/promises", async (importOriginal) => {
  const fs = await importOriginal<typeof import("node:fs/promises")>();
  return {
    ...fs,
    async rename(...args: Parameters<typeof fs.rename>) {
      await delay(150);
      return fs.rename(...args);
    },
  };
});

it("does not time out its own uncontested lock while publishing ownership", async () => {
  const parent = await mkdtemp(path.join(tmpdir(), "hv-slow-lock-"));
  const paths = statePaths({ HTMLVIEW_STATE_DIR: path.join(parent, "state") });
  try {
    await Effect.runPromise(ensurePrivateStateDirectory(paths));
    await Effect.runPromise(
      Effect.scoped(
        Effect.gen(function* () {
          const result = yield* Effect.result(
            acquireSupervisorLock(paths, 100),
          );
          expect(result._tag).toBe("Success");
        }),
      ),
    );
  } finally {
    await rm(parent, { recursive: true, force: true });
  }
});
