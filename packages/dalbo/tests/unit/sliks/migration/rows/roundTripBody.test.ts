import { describe, expect, it } from "vitest";
import { DATED, inBox, messageText, migrate, migrateAs, migrationWorld, rowsOf } from "./world.ts";

/**
 * The round trip's body, its whom-it's-to, and what it doesn't compare (slice-012f's answer 41): a body differing in
 * whitespace alone is `whitespace` (one the rows don't hold, and fields that disagree, thrown: `held.test.ts`);
 * whom it's to in another order is `to-in-byte-order`, written otherwise `unmapped` in `DIFFERENCE_UNLISTED`'s place
 * (answers 60 Q4 and Q5, 67).
 */

const AT = "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC";

const run = async (files: Readonly<Record<string, string>>, inbox = DATED) => {
  const boxes = Object.fromEntries(
    Object.entries(files).map(([name, text]) => [inBox("cl-vk7", name), text]),
  );
  const fake = await migrationWorld({
    boxes: { ...boxes, [inBox("cl-vk7", "inbox.md")]: inbox },
    clanker: "cl-vk7",
  });
  return { fake, report: () => migrate(fake, "cl-vk7") };
};

const whys = async (files: Readonly<Record<string, string>>) => {
  const result = await (await run(files)).report();
  return result.success
    ? result.data.flatMap((line) => (line.kind === "difference" ? [line.why] : []))
    : [];
};

describe("the body", () => {
  it("differing in whitespace alone is whitespace", async () => {
    expect(await whys({ "msg-1.md": messageText(`${AT} [msg 1]:`, "first\nsecond") })).toEqual([
      "whitespace",
    ]);
  });
});

describe("whom it's to", () => {
  it.each([
    [
      "in another order than the page's",
      "cl-vk7 → cl-rv1, cl-albo1 @ Dec 21 10:00:00 UTC [msg 1]:",
      ["to-in-byte-order"],
    ],
    [
      "reordered beside a note",
      "cl-vk7 → cl-rv1, cl-albo1 @ Dec 21 10:00:00 UTC [msg 1; a note]:",
      ["header-note-in-report", "to-in-byte-order"],
    ],
    [
      "nobody, rendered no one",
      "cl-vk7 → nobody @ Dec 21 10:00:00 UTC [msg 1]:",
      ["to-in-byte-order"],
    ],
  ])("%s is to-in-byte-order (answer 60, Q4)", async (_case, header, expected) => {
    expect(await whys({ "msg-1.md": messageText(header) })).toEqual(expected);
  });
});

describe("whom it's to, written otherwise than in another order", () => {
  it.each([
    ["joined with and", "cl-vk7 → cl-albo1 and cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:"],
    [
      "joined with and, beside a note",
      "cl-vk7 → cl-albo1 and cl-rv1 @ Dec 21 10:00:00 UTC [msg 1; a note]:",
    ],
  ])(
    "%s is unmapped, the header as written, its row kept and counted (answers 60 Q5, 67)",
    async (_case, header) => {
      const { fake, report } = await run({ "msg-1.md": messageText(header) });
      const result = await report();
      const lines = result.success ? result.data : [];
      expect(lines.filter((line) => line.kind === "unmapped")).toEqual([
        {
          kind: "unmapped",
          path: inBox("cl-vk7", "msg-1.md"),
          line: 0,
          text: header,
          instead: "DIFFERENCE_UNLISTED",
        },
      ]);
      expect(lines.find((line) => line.kind === "counts")).toMatchObject({ files: 1, rows: 1 });
      expect(rowsOf(fake, "slikWritten")).toHaveLength(1);
    },
  );

  it("another repo's, read as nobody, is the note's (answer 55)", async () => {
    const elsewhere = messageText(
      "cl-vk7 (dalbo-mono-repo) → bfg-mono-repo's clanker @ Dec 21 10:00:00 UTC [msg 1]:",
    );
    expect(await whys({ "msg-1.md": elsewhere })).toEqual(["header-note-in-report"]);
  });
});

describe("a header with a relation that's no row", () => {
  it("isn't compared: the report has the relation as waiting or listed", async () => {
    const report = await migrateAs(
      await migrationWorld({
        boxes: {
          [inBox("cl-vk7", "msg-1.md")]: messageText(`${AT} [msg 1, follows cl-rv1 msg 1]:`),
          [inBox("cl-vk7", "inbox.md")]: DATED,
          [inBox("cl-rv1", "msg-1.md")]: messageText(
            "cl-rv1 → cl-vk7 @ Dec 21 09:00:00 UTC [msg 1]:",
          ),
          [inBox("cl-rv1", "inbox.md")]: DATED,
        },
      }),
      "cl-vk7",
    );
    expect(report.filter((line) => line.kind === "difference")).toEqual([]);
  });
});
