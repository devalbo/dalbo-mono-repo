import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type testFileSchema, type testFileTextSchema, tempFolder } from "dalbo-vitest-preset";
import type { z } from "zod";

/** A real run of Vitest by the preset's settings, over planted tests (slice-040, OFF-05). By cl-vk7, who doesn't build it. */

const HERE = join(import.meta.dirname, "planted.config.ts");
const ROOT = join(import.meta.dirname, "..", "..", "..", "..", "..");
const VITEST = join(ROOT, "node_modules", ".bin", "vitest");

type Text = z.input<typeof testFileTextSchema>;
type Files = Readonly<Record<z.input<typeof testFileSchema>, Text>>;
/** What the run is asked for, and which run it is, by `DALBO_TEST_RUN`. */
interface Asked {
  readonly words?: Parameters<typeof spawnSync>[1];
  readonly run?: "check" | "daily";
  /** Its config, where it isn't the one beside this. */
  readonly config?: ReturnType<typeof join>;
  /** Files anywhere in the folder it's run in, each by its path there. */
  readonly beside?: Files;
}
/** How a run went. */
interface Ran {
  readonly status: ReturnType<typeof spawnSync>["status"];
  readonly said: Text;
  readonly refused: readonly Text[];
}

/** Its exit, all it said, and the tests it refused, each as its file and name. */
export const runOver = (
  files: Files,
  { words = [], run = "check", config, beside }: Asked = {},
): Ran => {
  // A folder deeper: a run looks beside its package for others (preset.test.ts, packageWith).
  const root = join(tempFolder("planted-"), "package");
  mkdirSync(join(root, "tests", "unit"), { recursive: true });
  for (const [name, text] of Object.entries(files))
    writeFileSync(join(root, "tests", "unit", name), text);
  for (const [path, text] of Object.entries(beside ?? {})) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  // Not as on a build machine: Vitest lets `.only` by here, unless it's told not to.
  const env = {
    ...process.env,
    PLANTED_ROOT: root,
    DALBO_TEST_RUN: run,
    NO_COLOR: "1",
    VITEST: "",
    CI: "",
  };
  const { status, stdout, stderr } = spawnSync(
    VITEST,
    ["run", "--config", config ?? HERE, ...words],
    {
      env,
      encoding: "utf8",
      cwd: root,
    },
  );
  const said = `${stdout}${stderr}`;
  const refused = said
    .split("\n")
    .flatMap(
      (line) =>
        /^ {2}(?<test>\S+ > .+): skipped with no tag that says why\. Give it one \(blocked-by:<slice>, …\), or take the skip off$/u.exec(
          line,
        )?.groups?.test ?? [],
    );
  return { status, said, refused };
};
