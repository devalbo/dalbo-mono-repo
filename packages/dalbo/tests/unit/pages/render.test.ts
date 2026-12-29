import { describe, expect, it } from "vitest";
import { JSONL_FS } from "dalbo-facts";
import { type JsonPath, jsonPathSchema } from "dalbo-store-json";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, NOTHING, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { configOf, readBack } from "#tests/helpers/storeConfigs.ts";

/**
 * `pages render` (slice-012c, part 8; Design 7): every page the JSON store's rows make written again
 * where it isn't what they'd write; with `--check`, none written, each missing or stale named, and
 * exit 1 for any; a store with no JSON store refused.
 */

const ROOT = "/records/docs/dalbo/system-of-record";
const SLICES = jsonPathSchema.parse(`${ROOT}/slices.md`);
const SLICE = jsonPathSchema.parse(`${ROOT}/slices/slice-001/slice.md`);

/** A JSON store at `ROOT` holding one slice, its two pages written by the write. */
const withSliceOn = async (store: "jsonl-fs" | "trio") => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen: NOTHING });
  await cli(fake, "init", "--store", store, "--root", ROOT);
  await cli(fake, "slice", "add", "--name", "one");
  return fake;
};
const withSlice = () => withSliceOn("jsonl-fs");

/** A page's text as it is now, none where there's no page. */
const textAt = (fake: Fake, page: JsonPath) => fake.json.files.get(page) ?? "";

const BOTH: readonly Parameters<typeof withSliceOn>[0][] = ["jsonl-fs", "trio"];

describe("pages render (slice-012c, R1)", () => {
  it("finds every page current, writing none, when the rows' writes made them", async () => {
    // Arrange
    const fake = await withSlice();
    const before = fake.json.files.get(SLICES);

    // Act, Assert
    expect(await cli(fake, "pages", "render")).toMatchObject({
      code: 0,
      printed: ["0 written, 2 current"],
    });
    expect(fake.json.files.get(SLICES)).toBe(before);
  });

  it("writes a page gone again, naming it, and the trio's the same", async () => {
    // Act, Assert
    for (const store of BOTH) {
      const fake = await withSliceOn(store);
      const before = fake.json.files.get(SLICE);
      fake.json.files.delete(SLICE);
      const { code, printed } = await cli(fake, "pages", "render");
      expect([code, printed]).toEqual([
        0,
        ["  slices/slice-001/slice.md: written", "1 written, 1 current"],
      ]);
      expect(fake.json.files.get(SLICE)).toBe(before);
    }
  });

  it("writes over a rendered page changed, and leaves one kept by hand, counting it", async () => {
    // Arrange
    const fake = await withSlice();
    const before = textAt(fake, SLICES);
    fake.json.files.set(SLICES, `${before}a line more\n`);
    fake.json.files.set(SLICE, "kept by hand\n");

    // Act
    const { code, printed } = await cli(fake, "pages", "render");

    // Assert
    expect([code, printed]).toEqual([0, ["  slices.md: written", "1 written, 0 current, 1 stale"]]);
    expect([fake.json.files.get(SLICES), fake.json.files.get(SLICE)]).toEqual([
      before,
      "kept by hand\n",
    ]);
  });
});

describe("pages render --check: nothing written (slice-012c, Design 7)", () => {
  it("names each page missing or stale, and exits 1", async () => {
    // Arrange
    const fake = await withSlice();
    const before = textAt(fake, SLICES);
    fake.json.files.set(SLICES, `${before}a line more\n`);
    fake.json.files.delete(SLICE);

    // Act
    const { code, printed } = await cli(fake, "pages", "render", "--check");

    // Assert
    expect([code, printed]).toEqual([
      1,
      [
        "  slices.md: stale",
        "  slices/slice-001/slice.md: missing",
        "1 missing, 1 stale, 0 current",
      ],
    ]);
    expect([fake.json.files.get(SLICES), fake.json.files.has(SLICE)]).toEqual([
      `${before}a line more\n`,
      false,
    ]);
  });
});

describe("pages render --check: what's current, and what's kept by hand (slice-012c, Design 7)", () => {
  it("says only how many are current, and exits 0, when every page is", async () => {
    // Arrange
    const fake = await withSlice();

    // Act, Assert
    expect(await cli(fake, "pages", "render", "--check")).toMatchObject({
      code: 0,
      printed: ["2 current"],
    });
  });

  it("names a page kept by hand stale", async () => {
    // Arrange
    const fake = await withSlice();
    fake.json.files.set(SLICE, "kept by hand\n");

    // Act
    const { code, printed } = await cli(fake, "pages", "render", "--check");

    // Assert
    expect([code, printed[0]]).toEqual([1, "  slices/slice-001/slice.md: stale"]);
  });
});

/** What's printed where there's no JSON store to render from. */
const NO_JSON_STORE = [
  "dalbo: JSON_STORE_REQUIRED: this store keeps no JSON store, and the pages are rendered from its rows\n  set one up with init --root, jsonl-fs or the trio, or run it where one is",
];

describe("pages render refused (slice-012c, Design 7)", () => {
  it("is refused, JSON_STORE_REQUIRED, for a store with no JSON store, exit 2", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen: NOTHING });
    await cli(fake, "init", "--store", "sqlite");

    // Act
    const { code, printed } = await cli(fake, "pages", "render", "--check");

    // Assert
    expect([code, printed]).toStrictEqual([2, NO_JSON_STORE]);
  });

  it("is refused the same for the trio's SQLite asked for by itself, no page written", async () => {
    // Arrange
    const config = readBack(configOf("trio", FAKE_REPO));
    const seen: StoreSeen = { ...SET_UP, config, [JSONL_FS]: "there" };
    const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", store: "sqlite", seen });

    // Act
    const { code, printed } = await cli(fake, "pages", "render");

    // Assert
    expect([code, printed]).toStrictEqual([2, NO_JSON_STORE]);
    expect([...fake.json.files.keys()]).toStrictEqual([]);
  });
});
