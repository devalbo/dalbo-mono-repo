import { describe, expect, it } from "vitest";
import type { MigrationReportLine } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { DATED, inBox, messageText, migrateAs, migrationWorld, rowsOf } from "./world.ts";

/**
 * The author's reads (slice-012f's answers 10, 56, 57, 59 and 65): each inbox line counted once by its fate, a seen a
 * (message, reader) pair, the first line's standing, its time placed; what's said beside a seen listed for the record;
 * prose, reads-nothing.
 */

const rv1 = (n: number, to: string) =>
  messageText(`cl-rv1 → ${to} @ Dec 21 09:0${String(n)}:00 UTC [msg ${String(n)}]:`);

const INBOX = [
  "# cl-vk7's inbox",
  "",
  "**Read up to: cl-rv1 4** (2026-12-21 11:00 UTC)",
  "",
  "A line a message addressed to cl-vk7: prose, reading nothing.",
  "cl-rv1 msg 1 read 2026-12-21 10:05 for the record",
  "cl-rv1 msg 2 read 2026-12-21 10:06",
  "2026-12-21 10:07 poll; nothing new",
  "fresh reader msg 1 read 2026-12-21 10:08",
  "cl-rv1 msg 9 read 2026-12-21 10:09",
  "cl-rv1 msg 1 read again 2026-12-21 10:1x",
  "cl-rv1 msgs 3 (2 not to me) read 2026-12-21 10:2x",
].join("\n");

const BOXES = {
  [inBox("cl-rv1", "msg-1.md")]: rv1(1, "cl-vk7"),
  [inBox("cl-rv1", "msg-2.md")]: rv1(2, "cl-albo1"),
  [inBox("cl-rv1", "msg-3.md")]: rv1(3, "cl-vk7"),
  [inBox("cl-rv1", "msg-4.md")]: rv1(4, "cl-vk7, devalbo"),
  [inBox("cl-rv1", "inbox.md")]: DATED,
  [inBox("cl-vk7", "inbox.md")]: `${INBOX}\n`,
};

const ofKind = (all: readonly MigrationReportLine[], kind: MigrationReportLine["kind"]) =>
  all.filter((line) => line.kind === kind);

const seenAt = (fake: Awaited<ReturnType<typeof migrationWorld>>, reader: string) =>
  rowsOf(fake, "slikSeen")
    .filter((row) => row["seenByAgent"] === reader)
    .map((row) => row["atTime"]);

describe("the lines, each counted once by its fate (answer 57)", () => {
  it("holds inboxLines = linesSeen + linesListed, seens the distinct messages", async () => {
    const fake = await migrationWorld({ boxes: BOXES });
    await migrateAs(fake, "cl-rv1");
    const counts = ofKind(await migrateAs(fake, "cl-vk7"), "counts")[0];
    expect(counts).toMatchObject({ inboxLines: 9, linesSeen: 4, seens: 3, written: 3 });
  });

  it("lists each line not seen under its reason, by line, and what's said beside a seen for the record", async () => {
    const fake = await migrationWorld({ boxes: BOXES });
    await migrateAs(fake, "cl-rv1");
    const listed = ofKind(await migrateAs(fake, "cl-vk7"), "listed").map((line) =>
      line.kind === "listed" ? [line.why, line.line.slice(0, 16), line.forTheRecord] : [],
    );
    expect(listed).toEqual([
      ["reads-nothing", "2026-12-21 10:07", false],
      ["reads-nothing", "A line a message", false],
      ["not-to-me", "cl-rv1 msg 2 rea", false],
      ["target-not-found", "cl-rv1 msg 9 rea", false],
      ["not-to-me", "cl-rv1 msgs 3 (2", true],
      ["no-box-here", "fresh reader msg", false],
    ]);
  });
});

describe("a line not seen, listed twice (answers 57, 60 Q8)", () => {
  it("is listed for its fate under its first reason, the second for the record", async () => {
    const twice = "cl-rv1 msgs 2 and 9 read 2026-12-21 10:30";
    const fake = await migrationWorld({
      boxes: { ...BOXES, [inBox("cl-vk7", "inbox.md")]: `${INBOX}\n${twice}\n` },
    });
    await migrateAs(fake, "cl-rv1");
    const report = await migrateAs(fake, "cl-vk7");
    const its = ofKind(report, "listed").flatMap((line) =>
      line.kind === "listed" && line.line === twice ? [[line.why, line.forTheRecord]] : [],
    );
    expect(its).toEqual([
      ["not-to-me", false],
      ["target-not-found", true],
    ]);
    expect(ofKind(report, "counts")[0]).toMatchObject({ inboxLines: 10, linesSeen: 4 });
  });
});

describe("a seen (answers 47, 56)", () => {
  it("is at its first line's time, a read again adding none, Read up to's last", async () => {
    const fake = await migrationWorld({ boxes: BOXES });
    await migrateAs(fake, "cl-rv1");
    await migrateAs(fake, "cl-vk7");
    expect(seenAt(fake, "cl-vk7")).toEqual([
      "2026-12-21T10:05:00.000Z",
      "2026-12-21T10:20:00.000Z",
      "2026-12-21T11:00:00.000Z",
    ]);
  });

  it("placed by a rule is a placed line, naming the rule and the words", async () => {
    const fake = await migrationWorld({ boxes: BOXES });
    await migrateAs(fake, "cl-rv1");
    expect(ofKind(await migrateAs(fake, "cl-vk7"), "placed")).toEqual([
      {
        kind: "placed",
        message: { writer: "cl-rv1", number: 3 },
        reader: "cl-vk7",
        at: "2026-12-21T10:20:00.000Z",
        rule: "window",
        words: "2026-12-21 10:2x",
      },
    ]);
  });

  it("waits on a box not migrated, the line still seen", async () => {
    const fake = await migrationWorld({ boxes: BOXES });
    const report = await migrateAs(fake, "cl-vk7");
    expect(ofKind(report, "waiting")).toHaveLength(3);
    expect(ofKind(report, "counts")[0]).toMatchObject({ linesSeen: 4, seens: 0, written: 0 });
  });
});

describe("a line naming several not to the author", () => {
  it("is listed once", async () => {
    const boxes = {
      ...BOXES,
      [inBox("cl-vk7", "inbox.md")]: "cl-rv1 msgs 2 and 2 read 2026-12-21 10:06\n",
    };
    const fake = await migrationWorld({ boxes });
    await migrateAs(fake, "cl-rv1");
    expect(ofKind(await migrateAs(fake, "cl-vk7"), "listed")).toHaveLength(1);
  });
});

describe("devalbo's run (answer 4)", () => {
  it("writes its reads alone, each message to devalbo at the run's time", async () => {
    const fake = await migrationWorld({ boxes: BOXES });
    await migrateAs(fake, "cl-rv1");
    const report = await migrateAs(fake, "devalbo");
    expect(seenAt(fake, "devalbo")).toEqual(["1970-01-01T00:00:00.000Z"]);
    expect(ofKind(report, "counts")[0]).toMatchObject({ files: 0, rows: 0, seens: 1, written: 1 });
    expect((await migrateAs(fake, "devalbo")).find((line) => line.kind === "counts")).toMatchObject(
      { written: 0 },
    );
  });

  it("waits where the message's box isn't migrated", async () => {
    const fake = await migrationWorld({ boxes: BOXES });
    expect(ofKind(await migrateAs(fake, "devalbo"), "waiting")).toEqual([
      { kind: "waiting", on: "cl-rv1", message: { writer: "cl-rv1", number: 4 } },
    ]);
  });
});

describe("a line that names nothing (answer 65, 6 and 8)", () => {
  it.each([
    [
      "begins with a name but names no message",
      "cl-rv1's two came by word of mouth, at some point in the morning",
    ],
    ["begins with a parenthesis", "(cl-rv1 msg 3 was the window's)"],
  ])("%s: reads-nothing, counted, its date giving the next line no time", async (_c, prose) => {
    const inbox = `${prose} 2026-12-21 10:25\ncl-rv1 msg 3 read 2026-12-21 10:2x\n`;
    const fake = await migrationWorld({
      boxes: { ...BOXES, [inBox("cl-vk7", "inbox.md")]: inbox },
    });
    await migrateAs(fake, "cl-rv1");
    const report = await migrateAs(fake, "cl-vk7");
    expect(ofKind(report, "listed")).toEqual([
      {
        kind: "listed",
        why: "reads-nothing",
        path: inBox("cl-vk7", "inbox.md"),
        line: `${prose} 2026-12-21 10:25`,
        forTheRecord: false,
      },
    ]);
    expect(ofKind(report, "counts")[0]).toMatchObject({ inboxLines: 2, linesSeen: 1 });
    expect(seenAt(fake, "cl-vk7")).toEqual(["2026-12-21T10:20:00.000Z"]);
  });
});
