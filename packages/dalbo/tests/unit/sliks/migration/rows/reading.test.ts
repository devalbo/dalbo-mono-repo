import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { DATED, inBox, messageText, migrate, migrateAs, migrationWorld, rowsOf } from "./world.ts";

/**
 * The run's reading (slice-012f's contract, "The refusals"; answers 45, 67): a header the grammar can't read, and an
 * inbox line no rule places, each `unmapped`, kept whole and writing no row; `NUMBER_TWICE` alone refused, naming every
 * line; and the files that aren't rows, listed (answer 10's first identity).
 */

const OK = messageText("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:");
const UNREADABLE = messageText("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 2, frobs msg 1]:");

const refused = async (boxes: Readonly<Record<string, string>>) => {
  const fake = await migrationWorld({ boxes, clanker: "cl-vk7" });
  const result = await migrate(fake, "cl-vk7");
  if (result.success) return { code: null, words: "", rows: rowsOf(fake, "slikWritten").length };
  const words = formatMessage(result.error.message, { quotes: false });
  return { code: result.error.code, words, rows: rowsOf(fake, "slikWritten").length };
};

const box = (files: Readonly<Record<string, string>>, inbox = DATED) => ({
  ...Object.fromEntries(Object.entries(files).map(([name, text]) => [inBox("cl-vk7", name), text])),
  [inBox("cl-vk7", "inbox.md")]: inbox,
});

const unmappedOf = async (boxes: Readonly<Record<string, string>>) => {
  const fake = await migrationWorld({ boxes, clanker: "cl-vk7" });
  const lines = await migrateAs(fake, "cl-vk7");
  return {
    unmapped: lines.filter((line) => line.kind === "unmapped"),
    counts: lines.find((line) => line.kind === "counts"),
    rows: rowsOf(fake, "slikWritten").length,
  };
};

describe("a header the grammar can't read, unmapped (answers 45, 67)", () => {
  it.each([
    ["a word it doesn't know", UNREADABLE],
    ["a number that isn't its file's", OK.replace("[msg 1]", "[msg 3]")],
    ["a writer that isn't its box's", OK.replace("cl-vk7 →", "cl-rv1 →").replace("msg 1", "msg 2")],
    ["to nobody and another", OK.replace("→ cl-rv1", "→ nobody, cl-rv1").replace("msg 1", "msg 2")],
  ])("with %s: its first line whole, line 0, no row, counted as listed", async (_c, text) => {
    const { unmapped, counts, rows } = await unmappedOf(box({ "msg-1.md": OK, "msg-2.md": text }));
    expect(unmapped).toEqual([
      {
        kind: "unmapped",
        path: inBox("cl-vk7", "msg-2.md"),
        line: 0,
        text: text.slice(0, text.indexOf("\n")),
        instead: "FORM_UNKNOWN",
      },
    ]);
    expect(rows).toBe(1);
    // two files, one a row, the other unmapped; the inbox's dated line is listed too, reading nothing
    expect(counts).toMatchObject({ files: 2, rows: 1, listed: 2 });
  });

  it("with no year, no inbox line dating its box: unmapped", async () => {
    const { unmapped, rows } = await unmappedOf(box({ "msg-1.md": OK }, "nothing dated\n"));
    expect(unmapped.map((line) => line.instead)).toEqual(["FORM_UNKNOWN"]);
    expect(rows).toBe(0);
  });

  it("isn't another box's header: that box's run has it", async () => {
    const result = await refused({
      ...box({ "msg-1.md": OK }),
      [inBox("cl-rv1", "msg-1.md")]: UNREADABLE,
    });
    expect(result).toMatchObject({ code: null, rows: 1 });
  });
});

describe("an inbox line no rule places, unmapped (answer 67)", () => {
  it("is the line whole, numbered as in the file, writing no seen, counted in inboxLines", async () => {
    const line = "cl-rv1 msg 1 read, no time said";
    const { unmapped, counts } = await unmappedOf(box({ "msg-1.md": OK }, `${DATED}${line}\n`));
    expect(unmapped).toEqual([
      {
        kind: "unmapped",
        path: inBox("cl-vk7", "inbox.md"),
        line: 2,
        text: line,
        instead: "TIME_UNPLACED",
      },
    ]);
    expect(counts).toMatchObject({ inboxLines: 2, linesSeen: 0, seens: 0 });
  });
});

describe("NUMBER_TWICE, the reading's one refusal", () => {
  it("names the second file of a number, in byte order", async () => {
    const result = await refused(box({ "msg-1.md": OK, "msg-01.md": OK }));
    expect(result.code).toBe("NUMBER_TWICE");
    expect(result.words).toContain("/msg-1.md");
    expect(result.words).not.toContain("msg-01.md");
  });

  it("is refused beside what's unmapped, nothing written", async () => {
    const boxes = box(
      { "msg-1.md": OK, "msg-01.md": OK, "msg-2.md": UNREADABLE },
      `${DATED}cl-rv1 msg 1 read\n`,
    );
    expect(await refused(boxes)).toMatchObject({ code: "NUMBER_TWICE", rows: 0 });
  });
});

describe("the files that aren't rows (answers 10, 22, 45)", () => {
  it("lists a file with no header and one that's no message, by path; the indexes are neither", async () => {
    const fake = await migrationWorld({
      boxes: {
        ...box({
          "msg-1.md": OK,
          "msg-2.md": "no header here\n",
          "board.md": "# a board",
          "to-cl-rv1.md": "index\n",
        }),
        "docs/dalbo/system-of-record/sliks/messages/README.md": "no box's\n",
      },
    });
    const report = await migrateAs(fake, "cl-vk7");
    expect(report.filter((line) => line.kind === "listed")).toEqual([
      {
        kind: "listed",
        why: "not-a-message",
        path: inBox("cl-vk7", "board.md"),
        line: "# a board",
        forTheRecord: false,
      },
      {
        kind: "listed",
        why: "reads-nothing",
        path: inBox("cl-vk7", "inbox.md"),
        line: DATED.trim(),
        forTheRecord: false,
      },
      {
        kind: "listed",
        why: "header-unread",
        path: inBox("cl-vk7", "msg-2.md"),
        line: "no header here",
        forTheRecord: false,
      },
    ]);
    expect(report.find((line) => line.kind === "counts")).toMatchObject({ files: 3, rows: 1 });
  });
});

describe("a noted header (answers 44, 53)", () => {
  it("is kept whole in a header line", async () => {
    const noted = messageText("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1; a note]:");
    const report = await migrateAs(
      await migrationWorld({ boxes: box({ "msg-1.md": noted }) }),
      "cl-vk7",
    );
    expect(report.filter((line) => line.kind === "header")).toEqual([
      {
        kind: "header",
        message: { writer: "cl-vk7", number: 1 },
        whole: "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1; a note]:",
      },
    ]);
  });
});
