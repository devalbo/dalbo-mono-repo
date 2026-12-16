import { describe, expect, it } from "vitest";
import { storeEntrySchema } from "../../../../src/facts/layout/config.ts";
import { cli } from "../../../helpers/cli.ts";
import { fakeContext, type FakeOptions, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING } from "../../../helpers/fakeLayout.ts";
import { configOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";

/** `dalbo init` making the JSON store, alone or in the trio, at the root given (slice-003a3, Design 6). */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const ROOT = "/records/docs/dalbo/system-of-record";
const AT_NEWEST = "at 20261206171733_facts";

const fakeOn = (more: FakeOptions = {}) =>
  fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen: NOTHING, ...more });

/** Nothing made, and no config written: a refusal's. */
const UNCHANGED = { made: [], jsonMade: [], written: [] };

/** The root the config written names. */
const rootWritten = ({ layout }: ReturnType<typeof fakeOn>): string | undefined => {
  const entry = layout.written[0]?.stores.find(({ type }) => type === JSONL_FS);
  const read = storeEntrySchema.safeParse(entry);
  return read.success && read.data.type === JSONL_FS ? read.data.config.root : undefined;
};

describe("dalbo init --store jsonl-fs or trio, at --root (Done when 6)", () => {
  it("makes the JSON store alone at the root, then writes its config, and names the repo in it", async () => {
    const fake = fakeOn();
    const { code, printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);
    expect(code).toBe(0);
    expect(fake.layout).toMatchObject({
      made: [],
      jsonMade: [ROOT],
      written: [configOf(JSONL_FS, FAKE_REPO)],
    });
    expect(printed.slice(0, 3)).toEqual([
      `dalbo: ${FOLDER} holds no store yet`,
      `dalbo: made jsonl-fs, whole, at ${ROOT}/store`,
      `dalbo: wrote ${FOLDER}/dalbo-store.json: jsonl-fs ${AT_NEWEST}, its root ${ROOT}`,
    ]);
    expect(printed[3]).toMatch(/^dalbo: repo named dalbo-mono-repo: [\w-]{8} to jsonl-fs$/u);
    expect((await cli(fake, "slices")).code).toBe(0);
  });

  it("makes the three for the trio, its parity entry naming them", async () => {
    const fake = fakeOn();
    const { printed } = await cli(fake, "init", "--store", "trio", "--root", ROOT);
    expect(fake.layout).toMatchObject({
      made: ["sqlite", "evolu"],
      jsonMade: [ROOT],
      written: [configOf("trio", FAKE_REPO)],
    });
    expect(printed.join("\n")).toContain("; parity, the trio of sqlite, evolu and jsonl-fs");
    expect(printed.at(-1)).toMatch(/to sqlite, evolu and jsonl-fs$/u);
  });

  it("keeps a JSON store already under the root as it is, as a clone of the repo has", async () => {
    const fake = fakeOn({ jsonThere: true });
    const { printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);
    expect(printed).toContain(`dalbo: kept jsonl-fs as it is, at ${ROOT}/store`);
  });

  it("leaves a store it found and wasn't told to keep", async () => {
    const fake = fakeOn({ seen: { ...NOTHING, sqlite: { migrations: VERSION_1 } } });
    const { printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);
    expect(printed.join("\n")).toMatch(/^dalbo: left sqlite as it is: /mu);
  });
});

describe("dalbo init's root, read from where dalbo is run, as a shell would", () => {
  it.each([
    ["docs/record", "/repo/packages/p/docs/record"],
    ["~/record", "/home/me/record"],
    ["/linked", "/where/it/is"],
  ])("reads %s as %s", async (typed, root) => {
    const fake = fakeOn({ links: { "/linked": "/where/it/is" } });
    await cli(fake, "init", "--store", "jsonl-fs", "--root", typed);
    expect(rootWritten(fake)).toBe(root);
  });

  it("asks for it in a terminal, once the JSON store is picked", async () => {
    const fake = fakeOn({ answers: ["jsonl-fs", "docs/record"] });
    expect((await cli(fake, "init")).code).toBe(0);
    expect(fake.layout.asked.map(({ question }) => question)).toEqual([
      "which store should this repo keep?",
      "which folder is this repo's system of record? the JSON store goes in its store/:",
    ]);
    expect(rootWritten(fake)).toBe("/repo/packages/p/docs/record");
  });
});

describe("dalbo init's root, refused, nothing made", () => {
  it.each(["jsonl-fs", "trio"])(
    "is refused, ROOT_REQUIRED, for %s with none and no terminal to ask in",
    async (store) => {
      const fake = fakeOn();
      const { code, printed } = await cli(fake, "init", "--store", store);
      expect({ code, words: printed.join("\n") }).toEqual({
        code: 2,
        words:
          "dalbo: ROOT_REQUIRED: the JSON store's root isn't given, and there's no terminal to ask in\n  say it, the system of record's folder: --root <folder>",
      });
      expect(fake.layout).toMatchObject(UNCHANGED);
    },
  );

  it.each([
    [
      "given for a store that isn't the JSON store's",
      ["sqlite", ROOT],
      {},
      /it's the JSON store's, and sqlite keeps none\n {2}leave it out, or give --store jsonl-fs or trio/u,
    ],
    ["the whole disk", [JSONL_FS, "/"], {}, /--root: \/ can't be the JSON store's root/u],
    [
      "one it can't write in",
      ["trio", ROOT],
      { rootRefused: true },
      /system-of-record\/store can't be made: EACCES: permission denied/u,
    ],
  ] as const)("is refused, VALUE_INVALID, %s", async (_, [store, root], more, words) => {
    const fake = fakeOn(more);
    const { code, printed } = await cli(fake, "init", "--store", store, "--root", root);
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: VALUE_INVALID: /u);
    expect(printed.join("\n")).toMatch(words);
    expect(fake.layout).toMatchObject(UNCHANGED);
  });
});
