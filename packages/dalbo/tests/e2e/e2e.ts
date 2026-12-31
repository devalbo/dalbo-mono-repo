import { join, resolve } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { gitAsked } from "#src/adapters/git/git.ts";
import { nodeProcesses, startsChecksOf } from "#src/adapters/node/processes.ts";
import { toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { newComputer } from "#tests/e2e/running/computer.ts";
import {
  FROM_VARIABLE,
  type InstalledFrom,
  installedFromSchema,
  WHOLE,
} from "#tests/e2e/running/from.ts";
import { copiedSchema } from "#tests/e2e/running/page.ts";

/**
 * `pnpm e2e` (slice-078; slice-002e1's Design 6): dalbo installed from this folder's commit, by a git address on this computer, and used.
 * **`pnpm e2e --github <branch>`:** the first of the features alone, from GitHub itself, by the page's own address and with nothing downloaded before.
 * Whatever else is typed is Vitest's. It ends 2 where GitHub couldn't be asked, which says nothing of dalbo.
 */

const PACKAGE = filePathSchema.parse(join(import.meta.dirname, "..", ".."));
const ROOT = filePathSchema.parse(resolve(PACKAGE, "..", ".."));
const FROM_GITHUB = "installed-by-a-stranger";
const COULD_NOT_LOOK = 2;

type Words = readonly ReturnType<typeof copiedSchema.parse>[];

const fromHere = async (repo: FilePath): Promise<InstalledFrom> => {
  const commit = await gitAsked(nodeProcesses).workingFolder.at(repo);
  const { stdout } = await nodeProcesses.run(
    toolSchema.parse("pnpm"),
    ["store", "path"].map((word) => toolArgSchema.parse(word)),
    repo,
  );
  return installedFromSchema.parse({ is: "here", repo, commit, store: stdout.trim() });
};

/** Asked as whoever installs it asks, with no access of anybody's. Null: it gave no such branch, or no answer. */
const fromGitHub = async (branch: Words[number]): Promise<InstalledFrom | null> => {
  const { types, folder } = newComputer(null, () => {});
  const asked = copiedSchema.parse(`git ls-remote --exit-code ${WHOLE} "refs/heads/${branch}"`);
  const { code, said } = await types(asked, folder);
  if (Number(code) !== 0) {
    process.stderr.write(`e2e: GitHub gave no branch ${branch}, so nothing was tried:\n${said}`);
    return null;
  }
  const [commit] = said.split("\t");
  return installedFromSchema.parse({ is: "github", branch, commit });
};

const [flag, branch, ...rest] = process.argv.slice(2).map((word) => copiedSchema.parse(word));
/** What was asked for: where dalbo is from, null where that can't be told, and what else Vitest is given. */
interface Asked {
  readonly from: InstalledFrom | null;
  readonly given: Words;
}
const asked = async (): Promise<Asked> => {
  if (flag === "--github" && branch !== undefined) {
    const from = await fromGitHub(branch);
    return { from, given: [copiedSchema.parse(FROM_GITHUB), ...rest] };
  }
  const from = await fromHere(ROOT);
  return { from, given: process.argv.slice(2).map((word) => copiedSchema.parse(word)) };
};

/** Vitest, told where dalbo is from; how it ended is this program's own ending. */
const runs = (from: InstalledFrom, given: Words) => {
  const where = from.is === "here" ? "this folder's commit" : `GitHub's ${from.branch}`;
  process.stdout.write(`e2e: dalbo from ${where}, ${from.commit}\n`);
  process.env[FROM_VARIABLE] = JSON.stringify(from);
  const words = ["run", "--config", "vitest.e2e.config.ts", ...given];
  return startsChecksOf(process)(
    toolSchema.parse("vitest"),
    words.map((word) => toolArgSchema.parse(word)),
    PACKAGE,
  );
};

const { from, given } = await asked();
if (from === null) process.exitCode = COULD_NOT_LOOK;
else {
  const ended = await runs(from, given);
  process.exitCode = ended;
}
