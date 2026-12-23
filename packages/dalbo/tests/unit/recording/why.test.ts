import { createHash } from "node:crypto";
import { pendingText } from "../../helpers/locks/pending/pendingText.ts";
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { filePathSchema, type FileText, fileTextSchema } from "../../../src/facts/basics/paths.ts";
import {
  type Blob,
  blobSchema,
  docLocationSchema,
  slikIdSchema,
} from "../../../src/facts/kinds/brands.ts";
import { repoIdSchema } from "../../../src/facts/storeWhere.ts";
import { gitBlobOf, keepOutput } from "../../../src/recording/output.ts";
import { cli } from "../../helpers/cli.ts";
import { type Fake, fakeContext } from "../../helpers/fakeContext.ts";
import { workspace } from "../../helpers/sliceCommands.ts";

/**
 * Every command's four (slice-013a, Designs 2, 4 and 13; implementation, chosen 14 and 18, Answered
 * 3): `--because`, `--prompted-by`, `--asked-by` and `--keep-output`, kept on the run's row, what the
 * command prints unchanged.
 */

const HOME = filePathSchema.parse("/home/me/.local/share/dalbo");
const PENDING = filePathSchema.parse(`${HOME}/pending/0123456789ab.jsonl`);
const SLIK = slikIdSchema.parse("0123456789abcdefghijkl");
const REPO = repoIdSchema.parse("0123456789ab");

const pendingFact = z.looseObject({ fact: z.record(z.string(), z.unknown()) });

/** The facts of the pending file's rows. */
const pendingIn = (fake: Fake) =>
  pendingText(fake, PENDING)
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => pendingFact.parse(JSON.parse(line)).fact);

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
    const plain = workspace();
    await cli(plain, "slices");
    const fake = workspace();
    const why = ["--because", "to see what's open", "--prompted-by", SLIK, "--asked-by", "devalbo"];
    expect((await cli(fake, "slices", ...why)).code).toBe(0);
    expect(fake.printed).toEqual(plain.printed);
    expect(pendingIn(fake)).toMatchObject([
      { invokedBecause: "to see what's open", promptedBySlikId: SLIK, askedByAgent: "devalbo" },
    ]);
    expect(pendingIn(plain)).toMatchObject([
      { invokedBecause: null, promptedBySlikId: null, askedByAgent: null, outputLocation: null },
    ]);
  });

  it("refuses a --prompted-by that isn't a row's id, as any value it can't read", async () => {
    const fake = workspace();
    expect((await cli(fake, "slices", "--prompted-by", "msg-93")).code).toBe(2);
    expect(pendingIn(fake)).toMatchObject([{ commandName: "slices", promptedBySlikId: null }]);
  });
});

describe("--keep-output: what it printed, as a file of its own", () => {
  it("keeps a write's row pending till its output is all printed, the file and its blob named", async () => {
    const fake = workspace();
    expect((await cli(fake, "slice", "add", "--name", "one", "--keep-output")).code).toBe(0);
    expect(ranIn(fake)).toEqual([]);
    const [row] = pendingIn(fake);
    const location = docLocationSchema.parse(row?.["outputLocation"]);
    expect(location).toMatch(/^outputs\/0123456789ab\/[0-9a-f-]{36}\.txt$/u);
    const kept = fileTextSchema.parse(
      new TextDecoder().decode(fake.bytes.get(`${HOME}/${location}`)),
    );
    expect(kept).toBe(fake.printed.map((words) => `${words}\n`).join(""));
    expect(row?.["outputBlob"]).toBe(gitBlob(kept));
    await cli(fake, "slice", "add", "--name", "two");
    expect(ranIn(fake).toSorted()).toEqual(["slice add", "slice add"]);
  });

  it("keeps outputs beside the store a test gives, or under DALBO_STORE_DIR", async () => {
    const printed = [shownWords("one"), shownWords("two")];
    const tested = fakeContext({ testStoreDir: "/work/space/store" });
    const inTest = await keepOutput(tested.ctx, REPO, printed);
    expect(tested.bytes.has(`/work/space/${inTest.location}`)).toBe(true);
    const chosen = fakeContext({ storeDir: "/data/dalbo" });
    const inChosen = await keepOutput(chosen.ctx, REPO, printed);
    expect(chosen.bytes.has(`/data/dalbo/${inChosen.location}`)).toBe(true);
    expect(inChosen.blob).toBe(gitBlob(fileTextSchema.parse("one\ntwo\n")));
  });

  it("gives git's blob of the bytes, by Web Crypto", async () => {
    expect(await gitBlobOf(new Uint8Array())).toBe("e69de29bb2d1d6434b8b29ae775ad8c2e48c5391");
  });
});
