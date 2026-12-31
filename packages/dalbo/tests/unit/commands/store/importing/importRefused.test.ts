import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { mustBe } from "#tests/helpers/older/mustBe.ts";
import { filesOf, zipOf } from "#src/facts/export/zip.ts";
import { migrationSchema } from "dalbo-store-interface";
import { cli } from "#tests/helpers/cli.ts";
import { exportedOf, textsOf, ZIP, zipWith } from "#tests/helpers/exportZips.ts";
import { NOTHING, SET_UP } from "#tests/helpers/fakeLayout.ts";
import {
  FACTS,
  intoWith,
  into,
  refusal,
} from "#tests/unit/commands/store/importing/zipsImported.ts";

describe("facts import, refused", () => {
  it("is refused, IMPORT_NOT_EMPTY, in a folder holding a store, saying what's there", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, { seen: SET_UP });

    // Act, Assert
    await expect(refusal(fake)).resolves.toBe(
      "dalbo: IMPORT_NOT_EMPTY: /home/me/.local/share/dalbo/0123456789ab holds a store already: a config, dalbo-db.sqlite, dalbo-db-evolu\n  import builds a new store only: name a folder with none in it, with DALBO_STORE_DIR",
    );
    expect(fake.layout.imported).toStrictEqual([]);
  });

  it("is refused when a store was made there while it waited for the lock", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, {
      underLock: (layout) => {
        layout.seen = { ...NOTHING, evolu: "there" };
      },
    });

    // Act, Assert
    await expect(refusal(fake)).resolves.toContain("holds a store already: dalbo-db-evolu\n");
    expect(fake.layout.imported).toStrictEqual([]);
  });

  it("is refused, STORE_LOCKED, while another dalbo holds the folder", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, { locked: true });

    // Act, Assert
    await expect(refusal(fake)).resolves.toMatch(/^dalbo: STORE_LOCKED: /u);
  });
});

/** What every IMPORT_INVALID says to do, its second line. */
const INVALID_TODO =
  "\n  import takes a zip as facts export wrote it, by this dalbo: name another, or export the store again";

describe("facts import, refused for its zip", () => {
  it("is refused, IMPORT_INVALID, for a zip that isn't there", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = into(exported);
    fake.bytes.delete(ZIP);

    // Act, Assert
    await expect(refusal(fake)).resolves.toBe(
      `dalbo: IMPORT_INVALID: ${ZIP} can't be imported: it isn't there${INVALID_TODO}`,
    );
  });
});

const renamed = (bytes: Uint8Array) => {
  const text = new TextDecoder().decode(bytes);
  return new TextEncoder().encode(text.replace("promote", "Promote"));
};

/** The zip with a slice's name changed, its manifest kept as it was: a zip whole, and not the one named. */
const renamedIn = (zip: Uint8Array) => {
  const read = filesOf(zip);
  if (read.is !== "read") throw new Error("the export's own zip reads");
  return zipOf(
    read.files.map(({ name, bytes }) => ({
      name,
      bytes: name === "sliceAdded.csv" ? renamed(bytes) : bytes,
    })),
  );
};

describe("facts import, refused for what its zip holds", () => {
  it("is refused for a file whose hash isn't its manifest's", async () => {
    // Arrange
    const zip = await exportedOf(FACTS);

    // Act, Assert
    await expect(refusal(into(renamedIn(zip)))).resolves.toMatch(
      /can't be imported: sliceAdded\.csv isn't the one its manifest names\n {2}import takes a zip/u,
    );
  });

  it("is refused for a zip from a dalbo this one doesn't know", async () => {
    // Arrange
    const version = migrationSchema.parse({ name: "20991231000000_later", hash: "0".repeat(64) });
    const exported = await exportedOf(FACTS);
    const zip = await zipWith(textsOf(exported), { version });

    // Act, Assert
    await expect(refusal(into(zip))).resolves.toMatch(
      /can't be imported: it's from a dalbo this one doesn't know: 20991231000000_later\n {2}import takes a zip/u,
    );
  });
});

describe("facts import, refused for a zip or a row this dalbo can't take", () => {
  it("is refused, IMPORT_OLDER, for a zip an older dalbo wrote, naming its migration (V31)", async () => {
    // Arrange
    const version = mustBe(VERSION_1.at(3), shownWords("fourth migration"));
    const exported = await exportedOf(FACTS);
    const zip = await zipWith(textsOf(exported), { version });

    // Act, Assert
    const refused = await refusal(into(zip));
    expect(refused).toBe(
      `dalbo: IMPORT_OLDER: ${ZIP} was exported by an older dalbo, at ${version.name}\n  import it with a dalbo at that version, then bring the store up: docs/guide/stores.md, "A store from before 2026-12-14"`,
    );
  });

  it("is refused for a kind's rows dalbo couldn't take", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const texts = textsOf(exported);
    const zip = await zipWith({ ...texts, "sliceAdded.csv": "id\r\n" }, {});

    // Act, Assert
    await expect(refusal(into(zip))).resolves.toMatch(
      /can't be imported: sliceAdded\.csv: its columns aren't /u,
    );
  });
});

describe("facts import, refused for another repo's zip", () => {
  it("is refused, IMPORT_WRONG_REPO, for another repo's zip", async () => {
    // Arrange
    const repo = { id: "fedcba987654", name: "other-repo" };
    const exported = await exportedOf(FACTS);
    const zip = await zipWith(textsOf(exported), { repo });

    // Act, Assert
    await expect(refusal(into(zip))).resolves.toBe(
      `dalbo: IMPORT_WRONG_REPO: ${ZIP} is other-repo's store, fedcba987654, and this repo is 0123456789ab\n  import it in its own repo`,
    );
  });

  it("takes a zip with no repo id, or into a test's folder, as this repo's", async () => {
    // Arrange
    const repo = { id: null, name: "dalbo-mono-repo" };
    const exported = await exportedOf(FACTS);
    const zip = await zipWith(textsOf(exported), { repo });

    // Act, Assert
    const told = await cli(into(zip), "facts", "import", "facts.zip");
    expect(told.code).toBe(0);

    // Arrange
    const others = await exportedOf(FACTS);
    const other = await zipWith(textsOf(others), {
      repo: { id: "fedcba987654", name: "other-repo" },
    });
    const fake = intoWith(other, { testStoreDir: "/scratch/store" });

    // Act, Assert
    const again = await cli(fake, "facts", "import", "facts.zip");
    expect(again.code).toBe(0);
    expect(fake.layout.written[0]?.repo).toBeNull();
  });
});

describe("facts import, refused for who runs it, or the store it names", () => {
  it("is refused by its author", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, { author: undefined });

    // Act, Assert
    await expect(refusal(fake)).resolves.toMatch(/^dalbo: AUTHOR_REQUIRED: /u);
  });

  it("reads DALBO_STORE as the store to build, there being no config to name it (slice-003a3)", async () => {
    // Arrange
    const exported = await exportedOf(FACTS);
    const fake = intoWith(exported, { store: "main" });

    // Act, Assert
    await expect(refusal(fake)).resolves.toBe(
      "dalbo: VALUE_INVALID: DALBO_STORE: main can't be read as STORE\n  give jsonl-fs, sqlite, evolu, parity, or trio, or leave it unset for parity",
    );
  });
});
