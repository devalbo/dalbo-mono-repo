import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import {
  agentSchema,
  factIdSchema,
  JSON_STORE_FILES,
  JSONL_FS,
  type LockHold,
  storeFolderSchema,
} from "dalbo-facts";
import { idOf, rawRowOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { cli } from "#tests/helpers/cli.ts";
import { exportedOf, ZIP } from "#tests/helpers/exportZips.ts";
import { type Fake, fakeContext, seedBoth, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { storeOf } from "#tests/helpers/older/oldInLogs.ts";
import {
  configOf,
  FAKE_REPO,
  NOTHING,
  readBack,
  SET_UP,
  newest,
} from "#tests/helpers/storeConfigs.ts";

/** The commands that write under the store's hold have its pages written once they've let it go (slice-033c, Design 13a). */

const ME = agentSchema.parse("devalbo");
const FOLDER = storeFolderSchema.parse("/home/me/.local/share/dalbo/0123456789ab");
const ADDED = sliceAddedFact({});
const PAGE = `${JSON_ROOT}/slices/slice-001/slice.md`;
const EVERY = `${JSON_ROOT}/slices.md`;
const LEFT = `${JSON_ROOT}/store/${JSON_STORE_FILES.pagesToWrite}/`;

const leftIn = ({ json }: Fake) => [...json.files.keys()].filter((path) => path.startsWith(LEFT));

/** What each file left says is to be put on pages: every page, or some rows'. */
const saysLeft = ({ json }: Fake) =>
  [...json.files].flatMap(([path, text]) => (path.startsWith(LEFT) ? [text] : [])).toSorted();

const hasPage = ({ json }: Fake) => [...json.files.keys()].some((path) => path === PAGE);
/** `slices.md`, as it is. */
const everySlice = ({ json }: Fake) =>
  [...json.files].flatMap(([path, text]) => (path === EVERY ? [text] : [])).join("\n");

/** A slice added to the JSON store under a hold and nothing more: as a command stopped before its pages leaves it. */
const addedAndStopped = async ({ json }: Fake): Promise<void> => {
  const outer = await json.open(ME);
  await outer.locking(async (held: LockHold) => {
    const store = await json.open(ME, { held });
    await store.keep([{ id: idOf(ADDED, ME), author: ME, fact: ADDED }]);
  });
};

/** The three stores, as set up and there. */
const trio = (): Fake => {
  const config = readBack(configOf("trio", FAKE_REPO, newest));
  return fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: ME,
    seen: {
      ...SET_UP,
      config,
      [JSONL_FS]: "there",
    },
  });
};

/** The JSON store alone, at an older version: a slice in it whose page was never written, then one row of an older dalbo's. */
const older = async (): Promise<Fake> => {
  const config = configOf(JSONL_FS, FAKE_REPO, newest);
  const stores = config.stores.map((entry) => ({ ...entry, version: VERSION_1.at(3) }));
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: ME,
    seen: {
      ...NOTHING,
      config: readBack({ ...config, stores }),
      [JSONL_FS]: "there",
    },
  });
  await addedAndStopped(fake);
  const fields = rawRowOf("slikWritten", { replacesSlikId: null });
  const old = { type: "slikWritten", id: factIdSchema.parse("A".repeat(22)), author: ME, fields };
  for (const [path, text] of storeOf([old])) fake.json.files.set(path, text);
  return fake;
};

describe("facts copy's pages", () => {
  it("are there at its end: of what it copied, and of a write stopped before its own", async () => {
    // Arrange
    const fake = trio();
    const second = sliceAddedFact({ sliceId: "slice-002" });
    await addedAndStopped(fake);
    seedBoth(fake.rows, second, ME);
    const before = [hasPage(fake), leftIn(fake).length];

    // Act
    const { code, printed } = await cli(fake, "facts", "copy");

    // Assert
    expect(before).toStrictEqual([false, 1]);
    expect(printed.join("\n")).toMatch(/copied/u);
    expect([code, leftIn(fake)]).toStrictEqual([0, []]);
    expect(hasPage(fake)).toBe(true);
    expect(everySlice(fake)).toContain("slice-002");
  });

  it("are left, and said to be the next write's, where another dalbo has the pages' lock: the copy stands", async () => {
    // Arrange
    const fake = trio();
    seedBoth(fake.rows, ADDED, ME);
    await fake.json.pagesLock.port.tryTake(FOLDER);

    // Act
    const { code, printed } = await cli(fake, "facts", "copy");

    // Assert
    expect([code, leftIn(fake).length]).toStrictEqual([0, 1]);
    expect(printed.join("\n")).toContain("copied sliceAdded slice-001");
    expect(hasPage(fake)).toBe(false);
  });
});

describe("facts migrate's pages", () => {
  it("are there at its end, what was left before it with them", async () => {
    // Arrange
    const fake = await older();

    // Act
    const { code, printed } = await cli(fake, "facts", "migrate");

    // Assert
    expect(printed.join("\n")).toMatch(/current/u);
    expect([code, hasPage(fake), leftIn(fake)]).toStrictEqual([0, true, []]);
  });
});

/** A store's folder, as it's looked at. */
type StoreSeen = Awaited<ReturnType<Fake["ctx"]["facts"]["look"]>>;

/** `fake`, looked at as this once the migration has written its version. */
const thenSeen = (fake: Fake, seen: StoreSeen): Fake => {
  const { look, writeConfig } = fake.ctx.facts;
  const written = new Set<StoreSeen>();
  const facts: typeof fake.ctx.facts = {
    ...fake.ctx.facts,
    writeConfig: async (...given) => {
      await writeConfig(...given);
      written.add(seen);
    },
    look: (folder) => {
      const [now] = written;
      return now === undefined ? look(folder) : Promise.resolve(now);
    },
  };
  return { ...fake, ctx: { ...fake.ctx, facts } };
};

/** The JSON store alone there, its config read as this. */
const jsonBy = (config: StoreSeen["config"]): StoreSeen => ({
  ...NOTHING,
  config,
  [JSONL_FS]: "there",
});

describe("facts migrate's pages, the store changed by another since it let go", () => {
  const { stores, ...config } = configOf(JSONL_FS, FAKE_REPO, newest);
  const atThree = stores.map((entry) => ({ ...entry, version: VERSION_1.at(3) }));
  const newer = readBack({ ...config, stores, format: 2 });
  const another = readBack(configOf("sqlite", FAKE_REPO, newest));
  const olderAgain = readBack({ ...config, stores: atThree });
  it.each([
    {
      says: "a newer dalbo's config",
      seen: jsonBy(newer),
    },
    { says: "no config", seen: NOTHING },
    {
      says: "no JSON store",
      seen: jsonBy(another),
    },
    {
      says: "an older version again",
      seen: jsonBy(olderAgain),
    },
  ])("are left for the next write: $says", async ({ seen }) => {
    // Arrange
    const fake = await older();

    // Act
    const { code } = await cli(thenSeen(fake, seen), "facts", "migrate");

    // Assert
    expect([code, hasPage(fake)]).toStrictEqual([0, false]);
    expect(saysLeft(fake)).toStrictEqual([
      `{"rows":"every"}\n`,
      `{"rows":["${idOf(ADDED, ME)}"]}\n`,
    ]);
  });
});

describe("facts import's pages", () => {
  it("are none, the import standing, where another dalbo has the pages' lock", async () => {
    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      author: ME,
      store: JSONL_FS,
      seen: NOTHING,
    });
    const zip = await exportedOf([{ fact: ADDED, author: ME }]);
    fake.bytes.set(ZIP, zip);
    await fake.json.pagesLock.port.tryTake(FOLDER);

    // Act
    const { code } = await cli(fake, "facts", "import", "facts.zip", "--root", JSON_ROOT);

    // Assert
    expect([code, hasPage(fake)]).toStrictEqual([0, false]);
  });

  it("are there at its end, each of the zip's rows'", async () => {
    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      author: ME,
      store: JSONL_FS,
      seen: NOTHING,
    });
    const zip = await exportedOf([{ fact: ADDED, author: ME }]);
    fake.bytes.set(ZIP, zip);

    // Act
    const { code } = await cli(fake, "facts", "import", "facts.zip", "--root", JSON_ROOT);

    // Assert
    expect([code, leftIn(fake)]).toStrictEqual([0, []]);
    expect(everySlice(fake)).toContain("slice-001");
  });
});
