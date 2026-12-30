import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Inferred } from "dalbo-brands";
import { type Mock, vi } from "vitest";
import type { z } from "zod";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import { RUN_HAS } from "#src/pool/loadedFor.ts";
import type { Host } from "#src/pool/host.ts";
import type { checkWorkersSchema } from "#src/pool/workerPool.contract.ts";
import { packageRootSchema } from "#src/preset.ts";

/** Made-up computers, and packages in repos, for a config to ask for workers on (slices 031h, 031h2). */

export const CONFIG = { root: "/r", test: { name: "unit" } };
/** More than the computer's 13, so a suite of them wants it all. */
const TEST_FILES = Array.from({ length: 14 }, (_, index) => `${index}.test.ts`);
export const PLAIN = ["node", "/repo/node_modules/vitest/vitest.mjs"];
export const RUN = [...PLAIN, "run"];

type Shared = ReturnType<Host["shared"]>;

/** A made-up computer, and what was asked of it. */
interface HostStood {
  readonly host: Host;
  readonly suiteStarting: Mock<Shared["suiteStarting"]>;
  readonly shared: Mock<Host["shared"]>;
  readonly say: Mock<Host["say"]>;
  readonly atExit: Mock<Host["atExit"]>;
}
/** A computer that gives each suite all it asks for. */
export const hostWith = (given: Partial<Host> = {}): HostStood => {
  const suiteStarting = vi.fn<Shared["suiteStarting"]>(({ most }) => most);
  const [say, atExit] = [vi.fn<Host["say"]>(), vi.fn<Host["atExit"]>()];
  const env: NodeJS.ProcessEnv = { ...given.env };
  const shared = vi.fn<Host["shared"]>().mockReturnValue({
    suiteStarting,
    workersInAll: () => 13,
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
  return { host, suiteStarting, shared, say, atExit };
};
/** A package `dalbo` in a repo, with that repo's settings, if they're given. */
export const packageIn = (
  settings?: Readonly<z.input<typeof checkWorkersSchema>>,
): Inferred<typeof packageRootSchema> => {
  const repo = tempFolder("repo-");
  const root = join(repo, "packages", "dalbo");
  mkdirSync(root, { recursive: true });
  for (const file of TEST_FILES) writeFileSync(join(root, file), "");
  if (settings !== undefined)
    writeFileSync(join(repo, "check-workers.json"), JSON.stringify(settings));
  return packageRootSchema.parse(root);
};
/** One in a folder as StrykerJS names its copy of a package, with capitals (slice-069a). */
export const packageCopied = (
  settings: Readonly<z.input<typeof checkWorkersSchema>>,
): Inferred<typeof packageRootSchema> => {
  const root = join(dirname(packageIn(settings)), "sandbox-wkbBzF");
  mkdirSync(root);
  return packageRootSchema.parse(root);
};
export const RULES = { workspace: "a-repo", longFromSeconds: 120, leastForLong: 4 };
