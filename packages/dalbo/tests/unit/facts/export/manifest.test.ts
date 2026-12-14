import { describe, expect, it } from "vitest";
import { type Migration, migrationSchema } from "../../../../src/facts/layout/config.ts";
import {
  checkedZip,
  type Counted,
  MANIFEST,
  manifestFileOf,
  sha256Of,
} from "../../../../src/facts/export/manifest.ts";
import { type ZipFile, zipNameSchema, zipOf } from "../../../../src/facts/export/zip.ts";

const text = (words: string) => new TextEncoder().encode(words);
const counted = (name: string, words: string, rows: number): Counted => ({
  name: zipNameSchema.parse(name),
  bytes: text(words),
  rows,
});
const NEWEST = migrationSchema.parse({ name: "20261206171733_facts", hash: "a".repeat(64) });
const OLDER = migrationSchema.parse({ name: "20261206052526_facts", hash: "b".repeat(64) });
const KNOWN = [OLDER, NEWEST];
const REPO = { id: "0123456789ab", name: "dalbo-mono-repo" };
const KINDS = [
  counted("slice.csv", "id,author\r\na,b\r\n", 1),
  counted("sliceStateSet.csv", "id\r\n", 0),
];

/** A zip of `kinds` and their manifest, at `version`, with `more` files after. */
const exported = async (
  version = NEWEST,
  kinds: readonly Counted[] = KINDS,
  more: readonly ZipFile[] = [],
): Promise<Uint8Array> => zipOf([...kinds, await manifestFileOf(kinds, REPO, version), ...more]);

/** A zip whose manifest is `words`. */
const withManifest = (words: string): Uint8Array =>
  zipOf([...KINDS, { name: MANIFEST, bytes: text(words) }]);

describe("a manifest", () => {
  it("names the repo, the version, and each file's rows and SHA-256, as JSON", async () => {
    const file = await manifestFileOf(KINDS, REPO, NEWEST);
    expect(file.name).toBe("manifest.json");
    expect(JSON.parse(new TextDecoder().decode(file.bytes))).toEqual({
      format: 1,
      repo: REPO,
      version: NEWEST,
      files: [
        { name: "slice.csv", rows: 1, sha256: await sha256Of(text("id,author\r\na,b\r\n")) },
        { name: "sliceStateSet.csv", rows: 0, sha256: await sha256Of(text("id\r\n")) },
      ],
    });
  });

  it("is the same bytes for the same files", async () => {
    expect(await manifestFileOf(KINDS, REPO, NEWEST)).toEqual(
      await manifestFileOf(KINDS, REPO, NEWEST),
    );
  });

  it("can't be made without a version, as from a dalbo that knows none", async () => {
    const none: readonly Migration[] = [];
    await expect(manifestFileOf(KINDS, REPO, none.at(-1))).rejects.toThrow();
  });

  it("hashes as SHA-256 does", async () => {
    expect(await sha256Of(text("abc"))).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});

describe("a zip checked", () => {
  it("gives its manifest and each kind's file, the manifest left out", async () => {
    const checked = await checkedZip(await exported(), KNOWN);
    expect(checked.is === "checked" && [...checked.files.keys()]).toEqual([
      "slice.csv",
      "sliceStateSet.csv",
    ]);
    expect(checked.is === "checked" && checked.manifest.version).toEqual(NEWEST);
  });

  it("takes one from an older dalbo this one knows", async () => {
    expect((await checkedZip(await exported(OLDER), KNOWN)).is).toBe("checked");
  });

  it("is refused when it isn't a zip", async () => {
    expect(await checkedZip(text("not a zip at all, nor long enough"), KNOWN)).toEqual({
      is: "refused",
      why: "it isn't a zip, or it has a comment",
    });
  });
});

describe("a zip refused for its manifest", () => {
  const none = { is: "refused", why: "it has no manifest.json of dalbo's" };

  it("with none", async () => {
    expect(await checkedZip(zipOf(KINDS), KNOWN)).toEqual(none);
  });

  it("with one that isn't JSON, or isn't dalbo's", async () => {
    expect(await checkedZip(withManifest("{"), KNOWN)).toEqual(none);
    expect(await checkedZip(withManifest('{"format":2}'), KNOWN)).toEqual(none);
  });

  it("from a dalbo this one doesn't know, by name or by hash", async () => {
    const newer = migrationSchema.parse({ name: "20261214000000_facts", hash: "c".repeat(64) });
    const why = {
      is: "refused",
      why: "it's from a dalbo this one doesn't know: 20261214000000_facts",
    };
    expect(await checkedZip(await exported(newer), KNOWN)).toEqual(why);
    const other = migrationSchema.parse({ ...NEWEST, hash: "d".repeat(64) });
    expect(await checkedZip(await exported(other), KNOWN)).toMatchObject({
      why: "it's from a dalbo this one doesn't know: 20261206171733_facts",
    });
  });
});

describe("a zip refused for its files", () => {
  it("holding one its manifest doesn't name", async () => {
    const extra = counted("sliceStartedOnBranch.csv", "id\r\n", 0);
    expect(await checkedZip(await exported(NEWEST, KINDS, [extra]), KNOWN)).toEqual({
      is: "refused",
      why: "sliceStartedOnBranch.csv isn't in its manifest",
    });
  });

  it("missing one its manifest names", async () => {
    const zip = zipOf([...KINDS.slice(0, 1), await manifestFileOf(KINDS, REPO, NEWEST)]);
    expect(await checkedZip(zip, KNOWN)).toEqual({
      is: "refused",
      why: "sliceStateSet.csv is in its manifest, and not in it",
    });
  });

  it("with one changed since its manifest hashed it", async () => {
    const zip = zipOf([
      counted("slice.csv", "id,author\r\na,c\r\n", 1),
      ...KINDS.slice(1),
      await manifestFileOf(KINDS, REPO, NEWEST),
    ]);
    expect(await checkedZip(zip, KNOWN)).toEqual({
      is: "refused",
      why: "slice.csv isn't the one its manifest names",
    });
  });
});
