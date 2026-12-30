import { describe, expect, it } from "vitest";
import { storeEntrySchema } from "#src/facts/layout/config.ts";
import { cli } from "#tests/helpers/cli.ts";
import { fakeContext, type FakeOptions, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING } from "#tests/helpers/fakeLayout.ts";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";
import { JSONL_FS, type JsonRoot } from "dalbo-facts";
import { jsonPathSchema } from "dalbo-store-json";
import { exportedOf, ZIP } from "#tests/helpers/exportZips.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { CLANKER } from "#tests/helpers/sliceCommands.ts";

/**
 * The JSON store's `dalbo init`, making it alone or in the trio at the root given (slice-003a3,
 * Design 6); and `facts import` building it apart, at the root given (slice-012c, item 166).
 */

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const ROOT = "/records/docs/dalbo/system-of-record";
const AT_NEWEST = "at 20261206171733_facts";

const fakeOn = (more: FakeOptions) =>
  fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen: NOTHING,
    ...more,
  });

const ROOT_REFUSED: FakeOptions = { rootRefused: true };

/** Nothing made, and no config written: a refusal's. */
const UNCHANGED = { made: [], jsonMade: [], written: [] };

/** The root the config written names. */
const rootWritten = ({ layout }: ReturnType<typeof fakeOn>): JsonRoot | undefined => {
  const entry = layout.written[0]?.stores.find(({ type }) => type === JSONL_FS);
  const read = storeEntrySchema.safeParse(entry);
  return read.success && read.data.type === JSONL_FS ? read.data.config.root : undefined;
};

describe("dalbo init --store jsonl-fs or trio, at --root (Done when 6)", () => {
  it("makes the JSON store alone at the root, then writes its config, and names the repo in it", async () => {
    // Arrange
    const fake = fakeOn({});

    // Act
    const { code, printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);

    // Assert
    expect(code).toBe(0);
    expect(fake.layout).toMatchObject({
      made: [],
      jsonMade: [ROOT],
      written: [configOf(JSONL_FS, FAKE_REPO, newest)],
    });
    expect(printed.slice(0, 3)).toStrictEqual([
      `dalbo: ${FOLDER} holds no store yet`,
      `dalbo: made jsonl-fs, whole, at ${ROOT}/store`,
      `dalbo: wrote ${FOLDER}/dalbo-store.json: jsonl-fs ${AT_NEWEST}, its root ${ROOT}`,
    ]);
    expect(printed[3]).toMatch(/^dalbo: repo named dalbo-mono-repo: [\w-]{8} to jsonl-fs$/u);

    // Act, Assert
    const told = await cli(fake, "slices");
    expect(told.code).toBe(0);
  });

  it("makes the three for the trio, its parity entry naming them", async () => {
    // Arrange
    const fake = fakeOn({});

    // Act
    const { printed } = await cli(fake, "init", "--store", "trio", "--root", ROOT);

    // Assert
    expect(fake.layout).toMatchObject({
      made: ["sqlite", "evolu"],
      jsonMade: [ROOT],
      written: [configOf("trio", FAKE_REPO, newest)],
    });
    expect(printed.join("\n")).toContain("; parity, the trio of sqlite, evolu and jsonl-fs");
    expect(printed.at(-1)).toMatch(/to sqlite, evolu and jsonl-fs$/u);
  });
});

describe("dalbo init --store jsonl-fs, a store there already (Done when 6)", () => {
  it("keeps a JSON store already under the root as it is, as a clone of the repo has", async () => {
    // Arrange
    const fake = fakeOn({ jsonThere: true });

    // Act
    const { printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);

    // Assert
    expect(printed).toContain(`dalbo: kept jsonl-fs as it is, at ${ROOT}/store`);
  });

  it("leaves a store it found and wasn't told to keep", async () => {
    // Arrange
    const fake = fakeOn({ seen: { ...NOTHING, sqlite: "there" } });

    // Act
    const { printed } = await cli(fake, "init", "--store", "jsonl-fs", "--root", ROOT);

    // Assert
    expect(printed.join("\n")).toMatch(/^dalbo: left sqlite as it is: /mu);
  });
});

describe("dalbo init's root, read from where dalbo is run, as a shell would", () => {
  it.each([
    ["docs/record", "/repo/packages/p/docs/record"],
    ["~/record", "/home/me/record"],
    ["/linked", "/where/it/is"],
  ])("reads %s as %s", async (typed, root) => {
    // Arrange
    const fake = fakeOn({ links: { "/linked": "/where/it/is" } });

    // Act
    await cli(fake, "init", "--store", "jsonl-fs", "--root", typed);

    // Assert
    expect(rootWritten(fake)).toBe(root);
  });

  it("asks for it in a terminal, once the JSON store is picked", async () => {
    // Arrange
    const fake = fakeOn({ answers: ["jsonl-fs", "docs/record"] });

    // Act, Assert
    const told = await cli(fake, "init");
    expect(told.code).toBe(0);
    expect(fake.layout.asked.map(({ question }) => question)).toStrictEqual([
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
      // Arrange
      const fake = fakeOn({});

      // Act
      const { code, printed } = await cli(fake, "init", "--store", store);

      // Assert
      expect({ code, words: printed.join("\n") }).toStrictEqual({
        code: 2,
        words:
          "dalbo: ROOT_REQUIRED: the JSON store's root isn't given, and there's no terminal to ask in\n  say it, the system of record's folder: --root <folder>",
      });
      expect(fake.layout).toMatchObject(UNCHANGED);
    },
  );
});

describe("dalbo init's root, one it can't be, nothing made", () => {
  it.each([
    [
      "given for a store that isn't the JSON store's",
      ["sqlite", "--root", ROOT],
      {},
      /it's the JSON store's, and sqlite keeps none\n {2}leave it out, or give --store jsonl-fs or trio/u,
    ],
    ["the whole disk", [JSONL_FS, "--root", "/"], {}, /--root: \/ can't be the JSON store's root/u],
    [
      "one it can't write in",
      ["trio", "--root", ROOT],
      ROOT_REFUSED,
      /system-of-record\/store can't be made: EACCES: permission denied/u,
    ],
  ])("is refused, VALUE_INVALID, %s", async (_, given, more, words) => {
    // Arrange
    const fake = fakeOn(more);

    // Act
    const { code, printed } = await cli(fake, "init", "--store", ...given);

    // Assert
    expect(code).toBe(2);
    expect(printed.join("\n")).toMatch(/^dalbo: VALUE_INVALID: /u);
    expect(printed.join("\n")).toMatch(words);
    expect(fake.layout).toMatchObject(UNCHANGED);
  });
});

/** A fake with no store, the zip of a slice's row at `facts.zip`, and what the import is over. */
const importOn = async (more: FakeOptions) => {
  const fake = fakeOn({ ...more });
  const exported = await exportedOf([{ fact: sliceAddedFact({}), author: CLANKER }]);
  fake.bytes.set(ZIP, exported);
  return fake;
};

describe("facts import into a JSON store, at --root (slice-012c, item 166; msg 504)", () => {
  it.each([
    ["jsonl-fs", { made: [], there: [], page: "slice-001", pages: "2" }],
    ["trio", { made: ["made sqlite", "made evolu"], there: [], page: "slice-001", pages: "2" }],
    [
      "jsonl-fs",
      {
        made: [],
        there: ["kept by hand\n"],
        page: "kept by hand\n",
        pages: "1, 1 left as they are",
      },
    ],
  ])("builds %s apart, checked, then put in place", async (store, each) => {
    // Arrange
    const fake = await importOn({ store });
    const slices = jsonPathSchema.parse(`${ROOT}/slices.md`);
    for (const text of each.there) fake.json.files.set(slices, text);

    // Act
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip", "--root", ROOT);

    // Assert
    expect([code, printed.at(-1)]).toStrictEqual([
      0,
      `dalbo: the JSON store in ${ROOT}/store, its pages written: ${each.pages}`,
    ]);
    expect([fake.layout.imported, rootWritten(fake)]).toStrictEqual([
      ["begun", ...each.made, "done"],
      ROOT,
    ]);
    expect(fake.json.files.get(slices)).toContain(each.page);
    const left = [...fake.json.files.keys()].filter((at) => at.includes("importing/json/store"));
    expect(left).toStrictEqual([]);
  });
});

describe("facts import into a JSON store, refused before anything's built", () => {
  it("is refused, IMPORT_NOT_EMPTY, at a root holding a store/ already, nothing built", async () => {
    // Arrange
    const fake = await importOn({
      store: "jsonl-fs",
      files: { ...workspaceFiles("dalbo-mono-repo"), [`${ROOT}/store/x`]: "" },
    });

    // Act
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip", "--root", ROOT);

    // Assert
    expect([code, printed[0]]).toStrictEqual([
      2,
      `dalbo: IMPORT_NOT_EMPTY: ${ROOT}/store is there already: the JSON store's\n  import builds a new store only: name a root with no store/ in it, with --root`,
    ]);
    expect(fake.layout).toMatchObject({ imported: [], written: [] });
  });

  it.each(["jsonl-fs", "trio"])(
    "is refused, CONFIG_INVALID, at a root whose config.json is wrong, no %s built (slice-043)",
    async (store) => {
      // Arrange
      const fake = await importOn({ store });
      fake.json.files.set(jsonPathSchema.parse(`${ROOT}/config.json`), "{");
      const before = [...fake.json.files];

      // Act
      const { code, printed } = await cli(fake, "facts", "import", "facts.zip", "--root", ROOT);

      // Assert
      expect([code, printed[0]?.split(":")[1]?.trim()]).toStrictEqual([2, "CONFIG_INVALID"]);
      expect(fake.layout).toMatchObject({ imported: [], written: [] });
      expect([...fake.json.files]).toStrictEqual(before);
    },
  );
});

describe("facts import into a JSON store, refused by init's rules", () => {
  it.each([
    ["jsonl-fs", [], "ROOT_REQUIRED"],
    ["sqlite", ["--root", ROOT], "VALUE_INVALID"],
  ])("refuses %s given %o by init's rules, %s, nothing built", async (store, given, why) => {
    // Arrange
    const fake = await importOn({ store });

    // Act
    const { code, printed } = await cli(fake, "facts", "import", "facts.zip", ...given);

    // Assert
    expect([code, printed[0]?.split(":")[1]?.trim()]).toStrictEqual([2, why]);
    expect(fake.layout).toMatchObject({ imported: [], written: [] });
  });
});
