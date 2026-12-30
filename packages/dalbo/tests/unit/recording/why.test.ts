import { createHash } from "node:crypto";
import { pendingIn } from "./pendingRows.ts";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import {
  filePathSchema,
  type FileText,
  fileTextSchema,
  type Blob,
  blobSchema,
  docLocationSchema,
  slikIdSchema,
  repoIdSchema,
} from "dalbo-facts";
import { gitBlobOf, keepOutput } from "#src/recording/conditions.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type Fake, fakeContext } from "#tests/helpers/fakeContext.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/**
 * Every command's four (slice-013a, Designs 2, 4 and 13; implementation, chosen 14 and 18, Answered
 * 3): `--because`, `--prompted-by`, `--asked-by` and `--keep-output`, kept on the run's row, what the
 * command prints unchanged.
 */

const HOME = filePathSchema.parse("/home/me/.local/share/dalbo");
const SLIK = slikIdSchema.parse("0123456789abcdefghijkl");
const REPO = repoIdSchema.parse("0123456789ab");

/** The facts of the pending file's rows. */
const factsIn = (fake: Fake) => pendingIn(fake).map((row) => row?.fact);

/** The commands a store's `commandRan` rows name. */
const ranIn = (fake: Fake) =>
  [...fake.rows.sqlite.values()].flatMap(({ fact }) =>
    fact.type === "commandRan" ? [String(fact.commandName)] : [],
  );

/** git's blob of `text`, by Node's hash, to hold Web Crypto's to. */
const gitBlob = (text: FileText): Blob =>
  blobSchema.parse(
    createHash("sha1")
      .update(`blob ${String(Buffer.byteLength(text))}\0`)
      .update(text)
      .digest("hex"),
  );

describe("why a command was run, and who asked", () => {
  it("keeps --because, --prompted-by and --asked-by on the row, and prints what it would have", async () => {
    // Arrange
    const plain = workspace({});
    await cli(plain, "slices");
    const fake = workspace({});
    const why = ["--because", "to see what's open", "--prompted-by", SLIK, "--asked-by", "devalbo"];

    // Act, Assert
    const told = await cli(fake, "slices", ...why);
    expect(told.code).toBe(0);
    expect(fake.printed).toStrictEqual(plain.printed);
    expect(factsIn(fake)).toMatchObject([
      { invokedBecause: "to see what's open", promptedBySlikId: SLIK, askedByAgent: "devalbo" },
    ]);
    expect(factsIn(plain)).toMatchObject([
      { invokedBecause: null, promptedBySlikId: null, askedByAgent: null, outputLocation: null },
    ]);
  });

  it("refuses a --prompted-by that isn't a row's id, as any value it can't read", async () => {
    // Arrange
    const fake = workspace({});

    // Act, Assert
    const told = await cli(fake, "slices", "--prompted-by", "msg-93");
    expect(told.code).toBe(2);
    expect(factsIn(fake)).toMatchObject([{ commandName: "slices", promptedBySlikId: null }]);
  });
});

describe("--keep-output: what it printed, as a file of its own", () => {
  it("keeps a write's row pending till its output is all printed, the file and its blob named", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const { code } = await cli(fake, "slice", "add", "--name", "one", "--keep-output");

    // Assert
    expect([code, ranIn(fake)]).toStrictEqual([0, []]);
    const [row] = factsIn(fake);
    const location = docLocationSchema.parse(row?.outputLocation);
    expect(location).toMatch(/^outputs\/0123456789ab\/[0-9a-f-]{36}\.txt$/u);
    const kept = fileTextSchema.parse(
      new TextDecoder().decode(fake.bytes.get(`${HOME}/${location}`)),
    );
    expect(kept).toBe(fake.printed.map((words) => `${words}\n`).join(""));
    expect(row?.outputBlob).toBe(gitBlob(kept));

    // Act
    await cli(fake, "slice", "add", "--name", "two");

    // Assert
    expect(ranIn(fake).toSorted()).toStrictEqual(["slice add", "slice add"]);
  });
});

describe("--keep-output: where the file is", () => {
  it("keeps outputs beside the store a test gives, or under DALBO_STORE_DIR", async () => {
    // Arrange
    const printed = [shownWords("one"), shownWords("two")];
    const tested = fakeContext({ testStoreDir: "/work/space/store" });

    // Act
    const inTest = await keepOutput(tested.ctx, REPO, printed);

    // Assert
    expect(tested.bytes.has(`/work/space/${inTest.location}`)).toBe(true);

    // Arrange
    const chosen = fakeContext({ storeDir: "/data/dalbo" });

    // Act
    const inChosen = await keepOutput(chosen.ctx, REPO, printed);

    // Assert
    expect(chosen.bytes.has(`/data/dalbo/${inChosen.location}`)).toBe(true);
    expect(inChosen.blob).toBe(gitBlob(fileTextSchema.parse("one\ntwo\n")));
  });

  it("gives git's blob of the bytes, by Web Crypto", async () => {
    // Act, Assert
    await expect(gitBlobOf(new Uint8Array())).resolves.toBe(
      "e69de29bb2d1d6434b8b29ae775ad8c2e48c5391",
    );
  });
});
