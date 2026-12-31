import { chmod, readFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  canonicalJson,
  factId,
  agentSchema,
  type FilePath,
  filePathSchema,
  JSONL_FS,
} from "dalbo-facts";
import {
  AS,
  besideConfig,
  filesUnder,
  initJson,
  loggedIn,
  logsOf,
  passed,
  refusedBySchema,
  rootOf,
  saidBy,
  setUpJson,
  withoutRan,
} from "#tests/helpers/jsonStoreHeld.ts";
import { dalbo, freshWorkspace, relayForTests, storeOf } from "#tests/helpers/realDalbo.ts";

/**
 * slice-003a3's JSON store through the real binary, its files read as a person would (cl-rv1's
 * verification, J1, J2, J4, J5, J6). Each is expected to fail until its code is there.
 */

const SPAWNS_MS = 120_000;
const viaRelay = relayForTests();
/** The binary's clock under a test (Design 11), a day that isn't today's. */
const DAY = "2026-11-30";
const ON_DAY = { ...AS, TEST_DALBO_NOW: `${DAY}T23:59:58.000Z` };

describe("init makes a JSON store at its root (J1)", () => {
  it(
    "the logs' folder at the root, the config naming it, nothing else in the store's folder",
    async () => {
      const workspace = await freshWorkspace();
      const made = await initJson(workspace, JSONL_FS);
      passed(made);
      const config = await readFile(join(storeOf(workspace), "dalbo-store.json"), "utf8");
      expect(JSON.parse(config)).toMatchObject({
        stores: [{ type: JSONL_FS, config: { root: rootOf(workspace) } }],
      });
      await expect(besideConfig(workspace)).resolves.toStrictEqual([]);
      // There when `<root>/store/` is (Design 6): the next command finds it.
      const ran = await dalbo(workspace, ["slices"], AS);
      passed(ran);
    },
    SPAWNS_MS,
  );

  it(
    "refused with no --root, naming it, nothing made",
    async () => {
      const workspace = await freshWorkspace();
      const refused = await dalbo(workspace, ["init", "--store", "jsonl-fs"], AS);
      expect(refused.code, saidBy(refused)).toBe(2);
      expect(refused.stdout, saidBy(refused)).toMatch(/^dalbo: ROOT_REQUIRED: .*--root <folder>/su);
      await expect(filesUnder(rootOf(workspace))).resolves.toStrictEqual({});
      await expect(filesUnder(storeOf(workspace))).resolves.toStrictEqual({});
    },
    SPAWNS_MS,
  );
});

describe("the logs on disk (J2)", () => {
  it(
    "each line one fact, canonical, valid by its schema file, its id its own, in its slice's log or its day's",
    async () => {
      const workspace = await setUpJson(JSONL_FS);
      const ran = await dalbo(workspace, ["slice", "add", "--name", 'one, "quoted"\né'], ON_DAY);
      passed(ran);
      const set = ["slice", "set", "slice-001", "--state", "building"];
      const isSet = await dalbo(workspace, set, ON_DAY);
      passed(isSet);
      const assigned = await dalbo(workspace, ["slice", "assign", "slice-001", "cl-vk7"], ON_DAY);
      passed(assigned);
      const logged = await loggedIn(workspace);
      expect(new Set(logged.map(({ fact }) => fact.id)).size).toBe(logged.length);
      for (const each of logged) {
        const { id, author, ...fact } = each.fact;
        expect(each.line).toBe(canonicalJson(each.fact));
        const refused = await refusedBySchema(each);
        expect(refused, each.line).toBeNull();
        const itsId = await factId(fact, agentSchema.parse(author));
        expect(id, each.line).toBe(itsId);
        expect(each.log, each.line).toBe(
          "sliceId" in fact
            ? "slices/slice-001/slice.log.jsonl"
            : `days/${String(fact["atTime"]).slice(0, 10)}.log.jsonl`,
        );
      }
      expect(logged.map(({ fact }) => fact.type)).toStrictEqual(
        expect.arrayContaining(["sliceAdded", "sliceStateSet", "sliceOwnerSet", "commandRan"]),
      );
      const files = await filesUnder(logsOf(workspace));
      const others = Object.keys(files).filter((name) => !name.endsWith(".log.jsonl"));
      expect(others).toStrictEqual([]);
    },
    SPAWNS_MS,
  );
});

describe("every command's row in the logs (J6)", () => {
  it(
    "a read's and a refused write's commandRan in the log of their own day",
    async () => {
      const workspace = await setUpJson(JSONL_FS);
      const read = await dalbo(workspace, ["slices"], ON_DAY);
      passed(read);
      const refused = await dalbo(
        workspace,
        ["slice", "set", "slice-999", "--state", "building"],
        ON_DAY,
      );
      expect(refused.code, saidBy(refused)).toBe(2);
      // A read's row is written in by its author's next write (slice-013a, Design 24).
      const next = await dalbo(workspace, ["slice", "add", "--name", "next"], AS);
      passed(next);
      const logged = await loggedIn(workspace);
      const ran = logged.filter(
        ({ log, fact }) => fact.type === "commandRan" && log === `days/${DAY}.log.jsonl`,
      );
      expect(
        ran.map(({ fact }) => `${String(fact["commandName"])}, ${String(fact["commandOutcome"])}`),
      ).toStrictEqual(expect.arrayContaining(["slice set, refused", "slices, done"]));
      expect(ran).toHaveLength(2);
    },
    SPAWNS_MS,
  );
});

describe("the trio (J4)", () => {
  it(
    "its JSON store lost is said, and filled by facts copy, every fact with its author",
    async () => {
      const workspace = await setUpJson("trio");
      for (const author of ["devalbo", "cl-vk7"]) {
        const ran = await dalbo(
          workspace,
          ["slice", "add", "--name", `by ${author}`, ...viaRelay()],
          {
            DALBO_AUTHOR: author,
          },
        );
        passed(ran);
      }
      const logged = await loggedIn(workspace);
      const before = withoutRan(logged);
      const read = await dalbo(workspace, ["slices", ...viaRelay()], AS);
      passed(read);
      await rm(logsOf(workspace), { recursive: true });
      const gap = await dalbo(workspace, ["slices", ...viaRelay()], AS);
      expect(gap.code, saidBy(gap)).toBe(2);
      // the JSON store's folder named as missing (until slice-022b, a loose /json/ that only dalbo-store.json met)
      expect(gap.stdout).toMatch(/STORE_MISSING: store isn't in .*records/u);
      expect(gap.stdout).toMatch(/facts copy/u);
      const copied = await dalbo(workspace, ["facts", "copy", ...viaRelay()], AS);
      passed(copied);
      const loggedAgain = await loggedIn(workspace);
      expect(withoutRan(loggedAgain)).toStrictEqual(before);
      await expect(dalbo(workspace, ["slices", ...viaRelay()], AS)).resolves.toStrictEqual(read);
    },
    SPAWNS_MS,
  );
});

/** `run`, while `page` and the folder it's in can't be written. */
const withReadOnly = async <T>(
  folder: FilePath,
  page: FilePath,
  run: () => Promise<T>,
): Promise<T> => {
  await chmod(page, 0o444);
  await chmod(folder, 0o555);
  try {
    return await run();
  } finally {
    await chmod(folder, 0o755);
    await chmod(page, 0o644);
  }
};

describe("the pages, on every write (J5)", () => {
  it(
    "say the slice's name, state and owner; one that can't be written is said, named stale, then rewritten",
    async () => {
      const workspace = await setUpJson(JSONL_FS);
      const folder = filePathSchema.parse(join(rootOf(workspace), "slices", "slice-001"));
      const stale = join(logsOf(workspace), "pages-stale.jsonl");
      const ran = await dalbo(workspace, ["slice", "add", "--name", "a page of it"], AS);
      passed(ran);
      const set = ["slice", "set", "slice-001", "--state", "building", "--owner", "cl-vk7"];
      const isSet = await dalbo(workspace, set, AS);
      passed(isSet);
      const page = filePathSchema.parse(join(folder, "slice.md"));
      const pages = [page, join(rootOf(workspace), "slices.md")];
      for (const each of pages) {
        const text = await readFile(each, "utf8");
        for (const word of ["a page of it", "building", "cl-vk7"]) expect(text).toContain(word);
      }
      const unwritten = await withReadOnly(folder, page, () =>
        dalbo(
          workspace,
          ["slice", "set", "slice-001", "--owner", "cl-rv1", "--note", "kept all the same"],
          AS,
        ),
      );
      const said = saidBy(unwritten);
      expect(said).toMatch(/slices\/slice-001\/slice\.md/u);
      const logged = await loggedIn(workspace);
      expect(withoutRan(logged).join("\n")).toContain("kept all the same");
      await expect(readFile(page, "utf8"), said).resolves.not.toContain("cl-rv1");
      await expect(readFile(stale, "utf8"), said).resolves.toContain("slices/slice-001/slice.md");
      // Another slice's write rewrites the stale page first (Design 7).
      const another = await dalbo(workspace, ["slice", "add", "--name", "another"], AS);
      passed(another);
      await expect(readFile(page, "utf8")).resolves.toContain("cl-rv1");
      const files = await filesUnder(logsOf(workspace));
      expect(files["pages-stale.jsonl"] ?? "").toBe("");
    },
    SPAWNS_MS,
  );
});

describe("a store moved aside and filled again (J8, the second way out)", () => {
  it(
    "in the trio, store/ moved aside and facts copy gives every fact back",
    async () => {
      const workspace = await setUpJson("trio");
      const ran = await dalbo(workspace, ["slice", "add", "--name", "kept", ...viaRelay()], AS);
      passed(ran);
      const logged = await loggedIn(workspace);
      const before = withoutRan(logged);
      await rename(logsOf(workspace), join(workspace, "store-aside"));
      const copied = await dalbo(workspace, ["facts", "copy", ...viaRelay()], AS);
      passed(copied);
      const loggedAgain = await loggedIn(workspace);
      expect(withoutRan(loggedAgain)).toStrictEqual(before);
      const read = await dalbo(workspace, ["slices", ...viaRelay()], AS);
      passed(read);
    },
    SPAWNS_MS,
  );
});
