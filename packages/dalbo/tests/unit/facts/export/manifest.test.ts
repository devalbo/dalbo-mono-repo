import { describe, expect, it } from "vitest";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import {
  type Checked,
  checkedZip,
  type Counted,
  MANIFEST,
  manifestFileOf,
  sha256Of,
} from "#src/facts/export/manifest.ts";
import { type ZipFile, zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import type { z } from "zod";

/** A file's text, as it's encoded. */
type Words = Parameters<TextEncoder["encode"]>[0];

const text = (words: Words) => new TextEncoder().encode(words);
const counted = (
  name: z.input<typeof zipNameSchema>,
  words: Words,
  rows: Counted["rows"],
): Counted => ({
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
const exportedOf = async (
  version: Migration,
  kinds: readonly Counted[],
  more: readonly ZipFile[],
): Promise<Uint8Array> => {
  const manifest = await manifestFileOf(kinds, REPO, version);
  return zipOf([...kinds, manifest, ...more]);
};

/** A zip of every kind and its manifest, at `version`. */
const exported = (version: Migration) => exportedOf(version, KINDS, []);

/** A zip whose manifest is `words`. */
const withManifest = (words: Words): Uint8Array =>
  zipOf([...KINDS, { name: MANIFEST, bytes: text(words) }]);

describe("a manifest", () => {
  it("names the repo, the version, and each file's rows and SHA-256, as JSON", async () => {
    // Act
    const file = await manifestFileOf(KINDS, REPO, NEWEST);

    // Assert
    expect(file.name).toBe("manifest.json");

    // Act, Assert
    const sliceHash = await sha256Of(text("id,author\r\na,b\r\n"));
    const stateHash = await sha256Of(text("id\r\n"));
    expect(JSON.parse(new TextDecoder().decode(file.bytes))).toStrictEqual({
      format: 1,
      repo: REPO,
      version: NEWEST,
      files: [
        { name: "slice.csv", rows: 1, sha256: sliceHash },
        { name: "sliceStateSet.csv", rows: 0, sha256: stateHash },
      ],
    });
  });

  it("is the same bytes for the same files", async () => {
    // Act, Assert
    const manifestFile = await manifestFileOf(KINDS, REPO, NEWEST);
    const again = await manifestFileOf(KINDS, REPO, NEWEST);
    expect(manifestFile).toStrictEqual(again);
  });

  it("can't be made without a version, as from a dalbo that knows none", async () => {
    // Arrange
    const none: readonly Migration[] = [];

    // Act, Assert
    await expect(manifestFileOf(KINDS, REPO, none.at(-1))).rejects.toThrow('"version"');
  });

  it("hashes as SHA-256 does", async () => {
    // Act, Assert
    await expect(sha256Of(text("abc"))).resolves.toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});

/** What a zip checked gives: each kind's file by name, and its manifest's version; why, where it's refused. */
const givenBy = (checked: Checked) =>
  checked.is === "checked"
    ? { files: [...checked.files.keys()], version: checked.manifest.version }
    : checked;

describe("a zip checked", () => {
  it("gives its manifest and each kind's file, the manifest left out", async () => {
    // Act
    const zip = await exported(NEWEST);
    const checked = await checkedZip(zip, KNOWN);

    // Assert
    expect(givenBy(checked)).toStrictEqual({
      files: ["slice.csv", "sliceStateSet.csv"],
      version: NEWEST,
    });
  });

  it("takes one from an older dalbo this one knows", async () => {
    // Act, Assert
    const zip = await exported(OLDER);
    const checked = await checkedZip(zip, KNOWN);
    expect(checked.is).toBe("checked");
  });

  it("is refused when it isn't a zip", async () => {
    // Act, Assert
    await expect(
      checkedZip(text("not a zip at all, nor long enough"), KNOWN),
    ).resolves.toStrictEqual({
      is: "refused",
      why: "it isn't a zip, or it has a comment",
    });
  });
});

describe("a zip refused for its manifest", () => {
  const none = { is: "refused", why: "it has no manifest.json of dalbo's" };

  it("with none", async () => {
    // Act, Assert
    await expect(checkedZip(zipOf(KINDS), KNOWN)).resolves.toStrictEqual(none);
  });

  it("with one that isn't JSON, or isn't dalbo's", async () => {
    // Act, Assert
    await expect(checkedZip(withManifest("{"), KNOWN)).resolves.toStrictEqual(none);
    await expect(checkedZip(withManifest('{"format":2}'), KNOWN)).resolves.toStrictEqual(none);
  });

  it("from a dalbo this one doesn't know, by name or by hash", async () => {
    // Arrange
    const newer = migrationSchema.parse({ name: "20261214000000_facts", hash: "c".repeat(64) });
    const why = {
      is: "refused",
      why: "it's from a dalbo this one doesn't know: 20261214000000_facts",
    };

    // Act, Assert
    const zip = await exported(newer);
    await expect(checkedZip(zip, KNOWN)).resolves.toStrictEqual(why);

    // Arrange
    const other = migrationSchema.parse({ ...NEWEST, hash: "d".repeat(64) });

    // Act, Assert
    const unknown = await exported(other);
    await expect(checkedZip(unknown, KNOWN)).resolves.toMatchObject({
      why: "it's from a dalbo this one doesn't know: 20261206171733_facts",
    });
  });
});

describe("a zip refused for its files", () => {
  it("holding one its manifest doesn't name", async () => {
    // Arrange
    const extra = counted("sliceStartedOnBranch.csv", "id\r\n", 0);

    // Act, Assert
    const beside = await exportedOf(NEWEST, KINDS, [extra]);
    await expect(checkedZip(beside, KNOWN)).resolves.toStrictEqual({
      is: "refused",
      why: "sliceStartedOnBranch.csv isn't in its manifest",
    });
  });

  it("missing one its manifest names", async () => {
    // Arrange
    const manifest = await manifestFileOf(KINDS, REPO, NEWEST);
    const zip = zipOf([...KINDS.slice(0, 1), manifest]);

    // Act, Assert
    await expect(checkedZip(zip, KNOWN)).resolves.toStrictEqual({
      is: "refused",
      why: "sliceStateSet.csv is in its manifest, and not in it",
    });
  });

  it("with one changed since its manifest hashed it", async () => {
    // Arrange
    const manifest = await manifestFileOf(KINDS, REPO, NEWEST);
    const zip = zipOf([
      counted("slice.csv", "id,author\r\na,c\r\n", 1),
      ...KINDS.slice(1),
      manifest,
    ]);

    // Act, Assert
    await expect(checkedZip(zip, KNOWN)).resolves.toStrictEqual({
      is: "refused",
      why: "slice.csv isn't the one its manifest names",
    });
  });
});
