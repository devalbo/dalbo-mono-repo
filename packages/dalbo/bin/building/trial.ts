import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { durationMsSchema, type FilePath, filePathSchema } from "dalbo-facts";
import type { Build } from "#src/workspace/shipped/build.contract.ts";
import { type NotUsed, TRIED, type Tried } from "#src/workspace/shipped/builtHere.contract.ts";
import { type TrialEnded, trialJudged } from "#src/workspace/shipped/builds/judged.ts";
import { inside } from "./places.ts";

/** A build tried before it's used, every bin of it, in a throwaway repo of its own (slice-045d, Design 2). */

/** One that says nothing for this long never will: devalbo's most for anything with no word of how it's going. A landing waits on it. */
const NO_ANSWER_MS = durationMsSchema.parse(120_000);

/** The shell's variables but dalbo's, whatever they say, and a store and an author of its own. No git is asked, by the tests' variable. */
const trialEnv = (folder: FilePath): Readonly<NodeJS.ProcessEnv> => ({
  ...Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !/^(?:TEST_)?DALBO_/u.test(name)),
  ),
  DALBO_AUTHOR: "trial",
  TEST_DALBO_STORE_DIR: join(folder, "store"),
});

const ran = (out: FilePath, folder: FilePath, { bin, args, stdin }: Tried): TrialEnded => {
  const file = inside(out, "app", "bin", `${bin}.mjs`);
  const { status, stdout, stderr } = spawnSync(process.execPath, [file, ...args], {
    cwd: folder,
    encoding: "utf8",
    env: trialEnv(folder),
    input: stdin ?? "",
    timeout: NO_ANSWER_MS,
  });
  return { ended: status, stdout: shownWords(stdout), stderr: shownWords(stderr) };
};

/** Each in order, stopping at the first that's wrong; null where the build runs. */
export const tried = (out: FilePath, build: Build): NotUsed | null => {
  const folder = filePathSchema.parse(mkdtempSync(join(tmpdir(), "dalbo-trial-")));
  try {
    writeFileSync(join(folder, "pnpm-workspace.yaml"), "packages: []\n");
    writeFileSync(join(folder, "package.json"), `${JSON.stringify({ name: "a-trial" })}\n`);
    for (const each of TRIED) {
      const wrong = trialJudged(each, ran(out, folder, each), build);
      if (wrong !== null) return wrong;
    }
    return null;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};
