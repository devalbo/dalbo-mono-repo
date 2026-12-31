import type { z } from "zod";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { type JsonPath, jsonPathSchema } from "dalbo-store-json";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import type { ErrorCode } from "#src/commands/result.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";
import type { CommitMade, GitByHand } from "#tests/helpers/git/gitByHand.ts";
import { memoryCheckpoints } from "#tests/helpers/git/memoryCheckpoints.ts";
import { type ChangedFile, changedFileSchema } from "dalbo-version-control";

type Checkpoints = ReturnType<typeof memoryCheckpoints>["checkpoints"];

/** What the tests of `records checkpoint` start from (slice-033b, Design 2): a store in memory and git in memory. */

const TOP = "/records";
const ROOT = "docs/dalbo/system-of-record";
const LINE = ["records", "checkpoint", "--subject", "records: a line"];
const PAGE = `${ROOT}/slices/slice-001/slice.md`;
const name = (path: z.input<typeof changedFileSchema>): ChangedFile =>
  changedFileSchema.parse(path);
const inJson = (path: z.input<typeof jsonPathSchema>): JsonPath =>
  jsonPathSchema.parse(`${TOP}/${path}`);

/** The records a test starts from: the dalbo over them, its git driven by hand, and their files. */
interface At {
  readonly fake: Fake;
  readonly git: GitByHand;
  readonly files: Fake["json"]["files"];
}

/** What a test's git does in its own way. */
type OwnWay = (git: Checkpoints) => Partial<Checkpoints>;

/** The records, slice-001 in their store and its pages written; git over the same files, but for what `more` does. */
const recordsOver = async (store: "jsonl-fs" | "sqlite", more: OwnWay): Promise<At> => {
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "devalbo",
    seen: NOTHING,
  });
  const { checkpoints, git } = memoryCheckpoints(
    () =>
      new Map(
        [...fake.json.files].map(([path, text]) => [
          name(path.slice(TOP.length + 1)),
          fileTextSchema.parse(text),
        ]),
      ),
  );
  const ctx = {
    ...fake.ctx,
    checkpoints: { ...checkpoints, ...more(checkpoints) },
    workingFolder: {
      ...fake.ctx.workingFolder,
      top: () => Promise.resolve(filePathSchema.parse(TOP)),
    },
  };
  const at: Fake = { ...fake, ctx };
  await cli(at, "init", "--store", store, ...(store === "sqlite" ? [] : ["--root", JSON_ROOT]));
  await cli(at, "slice", "add", "--name", "one");
  return { fake: at, git, files: fake.json.files };
};

/** The records over the JSON store alone, git as it is. */
const records = (): Promise<At> => recordsOver("jsonl-fs", () => ({}));

/** What the last commit holds, by name. */
const held = async ({ git }: At): Promise<CommitMade["files"] | undefined> => {
  const commits = await git.commits();
  return commits.at(-1)?.files;
};
/** The names in the last commit, none before there's one. */
const namesHeld = async (at: At): Promise<readonly ChangedFile[]> => {
  const files = await held(at);
  return [...(files?.keys() ?? [])];
};
const refused = (code: ErrorCode): RegExp => new RegExp(`^dalbo: ${code}: `, "u");

export {
  type At,
  held,
  inJson,
  LINE,
  name,
  namesHeld,
  PAGE,
  records,
  recordsOver,
  refused,
  ROOT,
  TOP,
};
