import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { DATED, inBox, messageText, migrate, migrateAs, migrationWorld, rowsOf } from "./world.ts";

/**
 * The run's reading, over the whole run before anything's written (slice-012f's contract, "The refusals"; answer
 * 45): `FORM_UNKNOWN`, then `TIME_UNPLACED`, then `NUMBER_TWICE`, each naming every line it's for; and the files that
 * aren't rows, listed (answer 10's first identity).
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

describe("FORM_UNKNOWN (answer 45)", () => {
  it("names every header the grammar can't read, and writes nothing", async () => {
    const result = await refused(
      box({
        "msg-1.md": OK,
        "msg-2.md": UNREADABLE,
        "msg-3.md": UNREADABLE.replace("msg 2", "msg 3"),
      }),
    );
    expect(result).toMatchObject({ code: "FORM_UNKNOWN", rows: 0 });
    expect(result.words).toContain("msg-2.md");
    expect(result.words).toContain("msg-3.md");
  });

  it("names a header whose number isn't its file's, both numbers said", async () => {
    const result = await refused(box({ "msg-7.md": OK.replace("[msg 1]", "[msg 8]") }));
    expect(result.code).toBe("FORM_UNKNOWN");
    expect(result.words).toContain("cl-vk7's msg 8, the file cl-vk7's msg-7.md");
  });

  it("names a header whose writer isn't its box's", async () => {
    expect((await refused(box({ "msg-1.md": OK.replace("cl-vk7 →", "cl-rv1 →") }))).code).toBe(
      "FORM_UNKNOWN",
    );
  });

  it("names a message to nobody and another", async () => {
    const result = await refused(box({ "msg-1.md": OK.replace("→ cl-rv1", "→ nobody, cl-rv1") }));
    expect(result.words).toContain("to nobody and another");
  });
});

describe("FORM_UNKNOWN, of the year and of other boxes (answers 12, 45)", () => {
  it("names a header with no year: no inbox line dates its box", async () => {
    const result = await refused(box({ "msg-1.md": OK }, "nothing dated\n"));
    expect(result.code).toBe("FORM_UNKNOWN");
    expect(result.words).toContain("no year");
  });

  it("isn't said of another box's header: that box's run says it", async () => {
    const result = await refused({
      ...box({ "msg-1.md": OK }),
      [inBox("cl-rv1", "msg-1.md")]: UNREADABLE,
    });
    expect(result).toMatchObject({ code: null, rows: 1 });
  });
});

describe("TIME_UNPLACED and NUMBER_TWICE, after FORM_UNKNOWN", () => {
  const UNTIMED = `${DATED}cl-rv1 msg 1 read, no time said\n`;

  it("TIME_UNPLACED names each line naming a message with no time", async () => {
    const result = await refused(box({ "msg-1.md": OK }, UNTIMED));
    expect(result.code).toBe("TIME_UNPLACED");
    expect(result.words).toContain("no time said");
  });

  it("NUMBER_TWICE names the second file of a number, in byte order", async () => {
    const result = await refused(box({ "msg-1.md": OK, "msg-01.md": OK }));
    expect(result.code).toBe("NUMBER_TWICE");
    expect(result.words).toContain("/msg-1.md");
    expect(result.words).not.toContain("msg-01.md");
  });

  it("comes in the contract's order: the form first, then the time, then the number", async () => {
    expect(
      (await refused(box({ "msg-1.md": OK, "msg-01.md": OK, "msg-2.md": UNREADABLE }, UNTIMED)))
        .code,
    ).toBe("FORM_UNKNOWN");
    expect((await refused(box({ "msg-1.md": OK, "msg-01.md": OK }, UNTIMED))).code).toBe(
      "TIME_UNPLACED",
    );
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
