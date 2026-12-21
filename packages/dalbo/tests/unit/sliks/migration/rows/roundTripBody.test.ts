import { describe, expect, it } from "vitest";
import { cli } from "../../../../helpers/cli.ts";
import { DATED, inBox, messageText, migrate, migrateAs, migrationWorld } from "./world.ts";

/**
 * The round trip's body, its whom-it's-to, and what it doesn't compare (slice-012f's answer 41): a body differing in
 * whitespace alone is `whitespace`; one the rows don't hold, fields that disagree, and whom it's to written otherwise
 * than the page writes it (a question for cl-albo1, msg 260) are the script's fault, thrown.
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
  it("in another order than the page's is thrown, no reason on the list", async () => {
    const reordered = messageText("cl-vk7 → cl-rv1, cl-albo1 @ Dec 21 10:00:00 UTC [msg 1]:");
    await expect((await run({ "msg-1.md": reordered })).report()).rejects.toThrow(
      "differs for no reason on the list",
    );
  });

  it("reordered beside a note is thrown too", async () => {
    const reordered = messageText(
      "cl-vk7 → cl-rv1, cl-albo1 @ Dec 21 10:00:00 UTC [msg 1; a note]:",
    );
    await expect((await run({ "msg-1.md": reordered })).report()).rejects.toThrow(
      "differs for no reason on the list",
    );
  });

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
