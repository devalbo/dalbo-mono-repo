import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { cli } from "../../../../helpers/cli.ts";
import { DATED, inBox, messageText, migrate, migrateAs, migrationWorld, rowsOf } from "./world.ts";

/**
 * The round trip's body, its whom-it's-to, and what it doesn't compare (slice-012f's answer 41): a body differing in
 * whitespace alone is `whitespace`; one the rows don't hold, and fields that disagree, are the script's fault, thrown;
 * whom it's to in another order is `to-in-byte-order`, written otherwise `DIFFERENCE_UNLISTED` (answer 60, Q4 and Q5).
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

  it("the rows don't hold is thrown, naming the file", async () => {
    const { fake, report } = await run(
      {
        "msg-1.md": messageText(
          "cl-vk7 → cl-rv1 @ Jan 1 00:00:00 UTC [msg 1]:",
          "the file's words",
        ),
      },
      "1970-01-01 00:00 poll; nothing new\n",
    );
    await cli(fake, "sliks", "tx", "other words", "--to", "cl-rv1");
    await expect(report()).rejects.toThrow("msg-1.md: its body isn't the row's");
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

  it.each([
    ["joined with and", "cl-vk7 → cl-albo1 and cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:"],
    [
      "joined with and, beside a note",
      "cl-vk7 → cl-albo1 and cl-rv1 @ Dec 21 10:00:00 UTC [msg 1; a note]:",
    ],
  ])(
    "%s is refused DIFFERENCE_UNLISTED, nothing written (answer 60, Q5)",
    async (_case, header) => {
      const { fake, report } = await run({ "msg-1.md": messageText(header) });
      const result = await report();
      const words = result.success ? "" : formatMessage(result.error.message, { quotes: false });
      expect(result.success ? null : result.error.code).toBe("DIFFERENCE_UNLISTED");
      expect(words).toContain(`written:  ${header}`);
      expect(words).toContain("rendered: cl-vk7 → cl-albo1, cl-rv1 @ Dec 21 10:00:00 UTC [msg 1");
      expect(rowsOf(fake, "slikWritten")).toEqual([]);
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
