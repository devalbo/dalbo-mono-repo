import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { vi } from "vitest";
import type { z } from "zod";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import { RUN_HAS } from "#src/pool/loadedFor.ts";
import type { Host } from "#src/pool/withWorkers.ts";
import type { checkWorkersSchema } from "#src/pool/workerPool.contract.ts";
import { packageRootSchema } from "#src/preset.ts";

/** Made-up computers, and packages in repos, for a config to ask for workers on (slices 031h, 031h2). */

export const CONFIG = { root: "/r", test: { name: "unit" } };
/** More than the computer's 13, so a suite of them wants it all. */
const TEST_FILES = Array.from({ length: 14 }, (_, index) => `${index}.test.ts`);
export const PLAIN = ["node", "/repo/node_modules/vitest/vitest.mjs"];
export const RUN = [...PLAIN, "run"];

type Shared = ReturnType<Host["shared"]>;

/** A computer that gives each suite all it asks for. */
export const hostWith = (given: Partial<Host> = {}) => {
  const suiteStarting = vi.fn<Shared["suiteStarting"]>(({ most }) => most);
  const usualSeconds = vi.fn<Shared["usualSeconds"]>().mockReturnValue(null);
  const wholeRunTook = vi.fn<Shared["wholeRunTook"]>();
  const [say, atExit] = [vi.fn<Host["say"]>(), vi.fn<Host["atExit"]>()];
  const env: NodeJS.ProcessEnv = { ...given.env };
  const shared = vi.fn<Host["shared"]>().mockReturnValue({
    suiteStarting,
    workersInAll: () => 13,
    usualSeconds,
    wholeRunTook,
    progressed: vi.fn<Shared["progressed"]>(),
    waitsForPerson: vi.fn<Shared["waitsForPerson"]>(),
  });
  const host: Host = {
    argv: RUN,
    pid: 412,
    cores: 14,
    watches: true,
    shared,
    say,
    atExit,
    ...given,
    env,
    tell: (had) => {
      env[RUN_HAS] = had;
    },
  };
  return { host, suiteStarting, shared, usualSeconds, wholeRunTook, say, atExit };
};
/** A package `dalbo` in a repo, with that repo's settings, if they're given. */
export const packageIn = (settings?: Readonly<z.input<typeof checkWorkersSchema>>) => {
  const repo = tempFolder("repo-");
  const root = join(repo, "packages", "dalbo");
  mkdirSync(root, { recursive: true });
  for (const file of TEST_FILES) writeFileSync(join(root, file), "");
  if (settings !== undefined)
    writeFileSync(join(repo, "check-workers.json"), JSON.stringify(settings));
  return packageRootSchema.parse(root);
};
export const RULES = { workspace: "a-repo", longFromSeconds: 120, leastForLong: 4 };
