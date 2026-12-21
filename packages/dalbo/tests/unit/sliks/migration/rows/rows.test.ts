import { describe, expect, it } from "vitest";
import type { MigrationReportLine } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { cli } from "../../../../helpers/cli.ts";
import { DATED, inBox, messageText, migrate, migrationWorld, rowsOf } from "./world.ts";

/**
 * The rows a run writes (slice-012f's correspondence; answers 2, 47): the author's messages, each its text, time and
 * whom it's to, `nobody` writing none; each kind only where its key isn't there, so a run again writes nothing, on
 * another clock too.
 */

const BOXES = {
  [inBox("cl-vk7", "msg-1.md")]: messageText(
    "cl-vk7 → cl-albo1, cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:",
    "first line\n\nthe rest",
  ),
  [inBox("cl-vk7", "msg-2.md")]: messageText(
    "cl-vk7 (dalbo-mono-repo) → bfg-mono-repo's clanker @ Dec 21 10:01:00 UTC [msg 2]:",
  ),
  [inBox("cl-vk7", "inbox.md")]: DATED,
};

const countsOf = (lines: readonly MigrationReportLine[]) =>
  lines.find((line) => line.kind === "counts");

const ran = async (fake: Awaited<ReturnType<typeof migrationWorld>>, author = "cl-vk7") => {
  const result = await migrate(fake, author);
  if (!result.success) throw new Error(`refused ${result.error.code}`);
  return result.data;
};

describe("a message", () => {
  it("is a row: its writer, number, time and text, the file's final newline not its", async () => {
    const fake = await migrationWorld({ boxes: BOXES, clanker: "cl-vk7" });
    await ran(fake);
    expect(
      rowsOf(fake, "slikWritten").map((row) => [
        row["writtenByAgent"],
        row["slikNumber"],
        row["atTime"],
        row["slikText"],
      ]),
    ).toEqual([
      ["cl-vk7", 1, "2026-12-21T10:00:00.000Z", "first line\n\nthe rest"],
      ["cl-vk7", 2, "2026-12-21T10:01:00.000Z", "the body"],
    ]);
  });

  it("is to each it names, and to nobody with no row", async () => {
    const fake = await migrationWorld({ boxes: BOXES, clanker: "cl-vk7" });
    await ran(fake);
    expect(rowsOf(fake, "slikAddressedTo").map((row) => row["toAgent"])).toEqual([
      "cl-albo1",
      "cl-rv1",
    ]);
  });

  it("starts the report with the run and the box's counts", async () => {
    const fake = await migrationWorld({ boxes: BOXES, clanker: "cl-vk7" });
    const lines = await ran(fake);
    expect(lines[0]).toEqual({
      kind: "run",
      author: "cl-vk7",
      commit: "c".repeat(40),
      at: "1970-01-01T00:00:00.000Z",
    });
    expect(countsOf(lines)).toMatchObject({
      box: "cl-vk7",
      files: 2,
      rows: 2,
      written: 2,
      listed: 1,
    });
  });
});

describe("a run again (answers 10, 47)", () => {
  it("writes nothing, written 0, the counts else the same", async () => {
    const fake = await migrationWorld({ boxes: BOXES, clanker: "cl-vk7" });
    const first = countsOf(await ran(fake));
    const rows = fake.rows.sqlite.size;
    const again = countsOf(await ran(fake));
    expect(fake.rows.sqlite.size).toBe(rows);
    expect(again).toEqual({ ...first, written: 0 });
  });

  it("keys a message by writer and number, not its id: one there with other words is kept, the run refused (answer 65)", async () => {
    const fake = await migrationWorld({ boxes: BOXES, clanker: "cl-vk7" });
    await cli(fake, "sliks", "tx", "other words", "--to", "cl-rv1");
    const result = await migrate(fake, "cl-vk7");
    expect(result.success ? null : result.error.code).toBe("MESSAGE_DIFFERS");
    expect(rowsOf(fake, "slikWritten").map((row) => row["slikText"])).toEqual(["other words"]);
  });
});

describe("a box not there, or empty", () => {
  it("writes nothing for an author with no box, its counts all 0", async () => {
    const fake = await migrationWorld({ boxes: BOXES, clanker: "cl-rv1" });
    expect(countsOf(await ran(fake, "cl-rv1"))).toMatchObject({
      files: 0,
      rows: 0,
      written: 0,
      inboxLines: 0,
    });
    expect(rowsOf(fake, "slikWritten")).toEqual([]);
  });
});
