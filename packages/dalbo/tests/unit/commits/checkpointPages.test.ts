import { describe, expect, it } from "vitest";
import {
  agentSchema,
  filePathSchema,
  type FileText,
  fileTextSchema,
  JSON_STORE_FILES,
  JSONL_FS,
  type LockHold,
} from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import type { JsonPath } from "dalbo-store-json";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";
import { memoryCheckpoints } from "#tests/helpers/git/memoryCheckpoints.ts";
import { type ChangedFile, changedFileSchema } from "dalbo-version-control";

/** A checkpoint that begins between a write's facts and its pages (slice-033c, Design 13a; cl-ops1/811#1). */

const ME = agentSchema.parse("devalbo");
const TOP = filePathSchema.parse("/records");
const FACT = sliceAddedFact({});
const RECORDS = JSON_ROOT.slice(TOP.length + 1);
const EVERY = changedFileSchema.parse(`${RECORDS}/slices.md`);
const LOG = changedFileSchema.parse(`${RECORDS}/store/slices/slice-001/slice.log.jsonl`);
const inGit = (path: JsonPath): ChangedFile => changedFileSchema.parse(path.slice(TOP.length + 1));

/** The files a write left for its pages, of those named. */
const leftAmong = (paths: Iterable<ChangedFile | JsonPath>) =>
  [...paths].filter((path) => path.includes(JSON_STORE_FILES.pagesToWrite));

type Git = ReturnType<typeof memoryCheckpoints>["git"];
type Commits = Awaited<ReturnType<Git["commits"]>>;
/** What the last commit holds. */
const committed = async (git: Git): Promise<Commits[number]["files"]> => {
  const commits = await git.commits();
  const last = commits.at(-1);
  if (last === undefined) throw new Error("nothing was committed");
  return last.files;
};

/** The records, their store made, and git over the same files. */
const records = async () => {
  const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: ME, seen: NOTHING });
  const { checkpoints, git } = memoryCheckpoints(() => {
    const named = [...fake.json.files].map(([path, text]): readonly [ChangedFile, FileText] => [
      inGit(path),
      fileTextSchema.parse(text),
    ]);
    return new Map(named);
  });
  const workingFolder = { ...fake.ctx.workingFolder, top: () => Promise.resolve(TOP) };
  const at: Fake = { ...fake, ctx: { ...fake.ctx, checkpoints, workingFolder } };
  await cli(at, "init", "--store", JSONL_FS, "--root", JSON_ROOT);
  return { fake: at, git };
};

describe("a checkpoint begun between a write's facts and its pages", () => {
  it("commits both, and leaves the write nothing to do", async () => {
    // Arrange
    const { fake, git } = await records();
    const outer = await fake.json.open(ME);
    await outer.locking(async (held: LockHold) => {
      const store = await fake.json.open(ME, { held });
      await store.keep([{ id: idOf(FACT, ME), author: ME, fact: FACT }]);
    });

    // Act
    const { code } = await cli(fake, "records", "checkpoint", "--subject", "records: a line");
    const files = await committed(git);

    // Assert
    expect(code).toBe(0);
    expect(files.get(EVERY)).toContain("slice-001");
    expect(files.has(LOG)).toBe(true);
    expect([leftAmong(files.keys()), leftAmong(fake.json.files.keys())]).toStrictEqual([[], []]);
  });
});
