import { describe, expect, it } from "vitest";
import { filePathSchema, fileTextSchema } from "../../../src/facts/basics/paths.ts";
import {
  type ChangedFile,
  changedFileSchema,
  type Checkpoints,
  gitWordsSchema,
} from "../../../src/commits/checkpoint.contract.ts";
import { branchNameSchema } from "../../../src/facts/kinds/brands.ts";
import { type JsonPath, jsonPathSchema } from "../../../src/facts/json/fileOps.ts";
import { jsonFilesAt } from "../../../src/facts/json/jsonFiles.ts";
import { cli } from "../../helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { NOTHING } from "../../helpers/fakeLayout.ts";
import { memoryCheckpoints } from "../../helpers/git/memoryCheckpoints.ts";
import { JSON_ROOT } from "../../helpers/json/jsonStores.ts";

/** `records checkpoint` (slice-033b, Design 2), over a store in memory and git in memory. */

const TOP = "/records";
const ROOT = "docs/dalbo/system-of-record";
const FILES = jsonFilesAt(JSON_ROOT);
const LINE = ["records", "checkpoint", "--subject", "records: a line"] as const;
const PAGE = `${ROOT}/slices/slice-001/slice.md`;
const name = (path: string): ChangedFile => changedFileSchema.parse(path);
/** Where a path really is, when its first folder is a link, as macOS's `/var` is. */
const real = (path: string) => filePathSchema.parse(`/private${path}`);
const inJson = (path: string): JsonPath => jsonPathSchema.parse(`${TOP}/${path}`);

/** The records, slice-001 in their store and its pages written; git over the same files. */
const records = async (
  store = "jsonl-fs",
  more: (git: Checkpoints) => Partial<Checkpoints> = () => ({}),
) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "devalbo", seen: NOTHING });
  const { checkpoints, git } = memoryCheckpoints(
    () =>
      new Map([...fake.json.files].map(([path, text]) => [name(path.slice(TOP.length + 1)), text])),
  );
  const ctx = {
    ...fake.ctx,
    checkpoints: { ...checkpoints, ...more(checkpoints) },
    code: { ...fake.ctx.code, repoRoot: () => Promise.resolve(filePathSchema.parse(TOP)) },
  };
  const at: Fake = { ...fake, ctx };
  await cli(at, "init", "--store", store, ...(store === "sqlite" ? [] : ["--root", JSON_ROOT]));
  await cli(at, "slice", "add", "--name", "one");
  return { fake: at, git, files: fake.json.files };
};

/** What the last commit holds, by name. */
const held = async ({ git }: Awaited<ReturnType<typeof records>>) =>
  (await git.commits()).at(-1)?.files;
const refused = (code: string): unknown =>
  expect.stringMatching(new RegExp(`^dalbo: ${code}: `, "u"));

describe("a checkpoint", () => {
  it("commits the logs, the pages, by-hand.md and the paths named, and nothing else changed", async () => {
    const at = await records();
    for (const each of ["by-hand.md", "roadmap.md", "slices/slice-001/plan.md"]) {
      await at.git.file(name(`${ROOT}/${each}`), fileTextSchema.parse("words\n"));
    }
    const { code, printed } = await cli(at.fake, ...LINE, `${ROOT}/roadmap.md`);
    expect([code, printed.length]).toEqual([0, 1]);
    expect(printed[0]).toMatch(
      /^dalbo: committed [0-9a-f]{8} on records, files \d+: records: a line$/u,
    );
    const names = [...((await held(at))?.keys() ?? [])];
    expect(names).toEqual(
      expect.arrayContaining([
        PAGE,
        `${ROOT}/slices.md`,
        `${ROOT}/by-hand.md`,
        `${ROOT}/roadmap.md`,
      ]),
    );
    expect(names.some((each) => each.endsWith("slice.log.jsonl"))).toBe(true);
    expect(names).not.toContain(`${ROOT}/slices/slice-001/plan.md`);
    expect(await at.git.staged()).toEqual([]);
  });

  it("writes a stale page first, saying how many, and commits it", async () => {
    const at = await records();
    const right = at.files.get(inJson(PAGE));
    at.files.delete(inJson(PAGE));
    const { printed } = await cli(at.fake, ...LINE);
    expect(printed[0]).toBe("dalbo: pages rendered again: 1");
    expect((await held(at))?.get(name(PAGE))).toBe(right);
  });

  it("finds the store in the repo when its root is written through a link, as git never gives it", async () => {
    const at = await records();
    const ctx = {
      ...at.fake.ctx,
      files: { ...at.fake.ctx.files, realPath: (path: string) => Promise.resolve(real(path)) },
      code: { ...at.fake.ctx.code, repoRoot: () => Promise.resolve(real(TOP)) },
    };
    const { code } = await cli({ ...at.fake, ctx }, ...LINE);
    expect(code).toBe(0);
    expect((await held(at))?.has(name(PAGE))).toBe(true);
  });
});

describe("the lock, as a checkpoint is made", () => {
  it("stages while the lock is held, and commits once it's let go", async () => {
    const locks: string[] = [];
    const seen: { files: Awaited<ReturnType<typeof records>> | null } = { files: null };
    const lock = () => ((seen.files?.fake.json.lock.held.size ?? 0) > 0 ? "held" : "free");
    seen.files = await records("jsonl-fs", (git) => ({
      stage: (...given) => {
        locks.push(`stage ${lock()}`);
        return git.stage(...given);
      },
      commit: (...given) => {
        locks.push(`commit ${lock()}`);
        return git.commit(...given);
      },
    }));
    await cli(seen.files.fake, ...LINE);
    expect(locks).toEqual(["stage held", "commit free"]);
  });
});

describe("what a checkpoint leaves out", () => {
  it("leaves a page kept by hand out, even in a folder named, but takes it named by itself", async () => {
    const at = await records();
    at.files.set(inJson(PAGE), "kept by hand\n");
    await cli(at.fake, ...LINE, `${ROOT}/slices`);
    expect((await held(at))?.has(name(PAGE))).toBe(false);
    await cli(at.fake, ...LINE, PAGE);
    expect((await held(at))?.get(name(PAGE))).toBe("kept by hand\n");
  });

  it("never takes the store's own files or a half-written one, a folder named or not", async () => {
    const at = await records();
    const never = [
      `${ROOT}/store/pages-stale.jsonl.writing`,
      `${ROOT}/store/days/2026-12-22.log.jsonl.writing`,
      `${PAGE}.writing`,
    ];
    for (const each of never) at.files.set(inJson(each), "half");
    await cli(at.fake, ...LINE, "docs");
    expect(
      [...((await held(at))?.keys() ?? [])].filter((each) => each.endsWith(".writing")),
    ).toEqual([]);
    const { printed } = await cli(at.fake, ...LINE, ...never);
    expect(printed.join("\n")).toEqual(refused("PATH_NOT_CHANGED"));
  });
});

type At = Awaited<ReturnType<typeof records>>;

/** What a checkpoint refused says. */
const refusing = async (at: At, ...more: readonly string[]) => {
  const { code, printed } = await cli(at.fake, ...LINE, ...more);
  expect(code).toBe(2);
  return printed.join("\n");
};

describe("a checkpoint refused, nothing committed", () => {
  it("for a store with no JSON store", async () => {
    expect(await refusing(await records("sqlite"))).toEqual(refused("JSON_STORE_REQUIRED"));
  });

  it.each([
    [
      "another branch",
      ({ git }: At) => git.branch(branchNameSchema.parse("main")),
      "NOT_ON_RECORDS",
      "main is checked out",
    ],
    ["no branch", ({ git }: At) => git.branch(null), "NOT_ON_RECORDS", "no branch is checked out"],
    [
      "a merge",
      ({ git }: At) => git.merging(true),
      "CHECKPOINT_MERGING",
      "a merge is under way on records",
    ],
    ["a file staged", ({ git }: At) => git.stage(name(PAGE)), "CHECKPOINT_STAGED", PAGE],
  ] as const)("for %s", async (_what, change, code, words) => {
    const at = await records();
    await change(at);
    const refusal = await refusing(at);
    expect(refusal).toEqual(refused(code));
    expect(refusal).toContain(words);
    expect(await at.git.commits()).toEqual([]);
  });

  it("for a path with no change, each named, however many times it was given", async () => {
    const refusal = await refusing(await records(), "docs/none.md", "docs/none.md", "docs/also.md");
    expect(refusal).toEqual(refused("PATH_NOT_CHANGED"));
    expect(refusal).toContain("no change to commit at: docs/none.md, docs/also.md\n");
  });
});

describe("a checkpoint with nothing to commit, or refused its commit", () => {
  it("for nothing to commit", async () => {
    const at = await records();
    await cli(at.fake, ...LINE);
    expect(await refusing(at)).toEqual(refused("CHECKPOINT_NOTHING"));
  });

  it("in the hook's own words, a line each, nothing staged", async () => {
    const at = await records();
    await at.git.refusing(gitWordsSchema.parse("one\ntwo"));
    expect(await refusing(at)).toBe(
      "dalbo: COMMIT_REFUSED: git refused the commit, and nothing is staged:\n  one\n  two",
    );
    expect(await at.git.staged()).toEqual([]);
  });

  it("for something else staged as it ran, all of it left", async () => {
    const at = await records();
    const other = name("docs/other.md");
    await at.git.file(other, fileTextSchema.parse("another's\n"));
    await at.git.beforeCommit(() => at.git.stage(other));
    expect(await refusing(at)).toEqual(refused("CHECKPOINT_CHANGED"));
    expect(await at.git.staged()).toContain(other);
  });
});

const saidBy = async (at: At) => (await cli(at.fake, ...LINE)).printed.join("\n");

describe("a checkpoint with another git at work", () => {
  const DONE = "dalbo: GIT_BUSY: another git is using the records: run this again once it's done.";

  it("at the staging, is refused with nothing staged", async () => {
    const at = await records();
    await at.git.busy(true);
    expect(await saidBy(at)).toBe(DONE);
    expect(await at.git.staged()).toEqual([]);
  });

  it("at the staging, once something is staged, says what still is", async () => {
    const at = await records("jsonl-fs", (git) => ({
      stage: async (...given) => {
        await git.stage(...given);
        return { is: "busy", stillStaged: true };
      },
    }));
    expect(await saidBy(at)).toMatch(
      /^.*done\. Still staged: .*slice\.md.*\. Take them out: git reset$/u,
    );
  });

  it("at the commit, takes out what it staged, or says it's still there", async () => {
    const free = await records("jsonl-fs", () => ({
      commit: () => Promise.resolve({ is: "busy" }),
    }));
    expect(await saidBy(free)).toBe(DONE);
    expect(await free.git.staged()).toEqual([]);
    const still = await records();
    await still.git.beforeCommit(() => still.git.busy(true));
    expect(await saidBy(still)).toMatch(/Still staged: /u);
  });
});

describe("git looked at again under the lock", () => {
  it.each([
    ["the branch", "NOT_ON_RECORDS", { branch: null }],
    ["a merge", "CHECKPOINT_MERGING", { merging: true }],
    ["a file staged", "CHECKPOINT_STAGED", { staged: [name("a.md")] }],
  ] as const)("refuses for %s that came since the first look", async (_what, code, since) => {
    let looks = 0;
    const at = await records("jsonl-fs", (git) => ({
      state: async (top) => {
        looks += 1;
        const state = await git.state(top);
        return looks === 1
          ? state
          : { ...state, ...since, staged: [...("staged" in since ? since.staged : [])] };
      },
    }));
    const { code: exit, printed } = await cli(at.fake, ...LINE);
    expect([exit, printed.join("\n")]).toEqual([2, refused(code)]);
    expect([await at.git.staged(), at.fake.json.lock.held.size]).toEqual([[], 0]);
  });
});

describe("a root in no git repo", () => {
  it("is thrown, naming the root, with git's words under it", async () => {
    const { fake } = await records();
    const { code } = fake.ctx;
    const none = { ...code, repoRoot: () => Promise.reject(new Error("not a git repository")) };
    await expect(cli({ ...fake, ctx: { ...fake.ctx, code: none } }, ...LINE)).rejects.toThrow(
      `the JSON store's root, ${FILES.root}, isn't in a git repo`,
    );
  });
});
