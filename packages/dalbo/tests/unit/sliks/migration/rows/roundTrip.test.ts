import { describe, expect, it } from "vitest";
import { gitBlobOf } from "../../../../../src/facts/kinds/files.ts";
import type { MigrationReportLine } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { DATED, inBox, messageText, migrateAs, migrationWorld } from "./world.ts";

/**
 * The round trip (slice-012f's answers 23, 41): each message rendered back from the rows through the pages code and
 * compared with its file, the body byte for byte, the header field by field; a header's text differing while its
 * fields agree is a `difference` a reason each, from the closed list.
 */

const AT = "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC";

/** The differences of a run over cl-vk7's box holding these messages, by file name. */
const differences = async (files: Readonly<Record<string, string>>) => {
  const boxes = Object.fromEntries(
    Object.entries(files).map(([name, text]) => [inBox("cl-vk7", name), text]),
  );
  const report = await migrateAs(
    await migrationWorld({ boxes: { ...boxes, [inBox("cl-vk7", "inbox.md")]: DATED } }),
    "cl-vk7",
  );
  return report.flatMap((line: MigrationReportLine) =>
    line.kind === "difference" ? [[line.path.slice(line.path.lastIndexOf("/") + 1), line.why]] : [],
  );
};

const ONE = messageText(`${AT} [msg 1]:`, "first line\n\nthe rest");

describe("a message that renders back as it's written", () => {
  it("has no difference", async () => {
    expect(await differences({ "msg-1.md": ONE })).toEqual([]);
  });
});

describe("a header differing for a reason on the list (answers 18, 41)", () => {
  it.each([
    ["re cl-vk7\nmsg 1", "header-rewrapped"],
    ["follows cl-vk7 msg 1", "relation-word-stored"],
    ["re msg 1", "targets-spelled-out"],
  ])("[msg 2, %s] is %s", async (relation, why) => {
    expect(
      await differences({
        "msg-1.md": ONE,
        "msg-2.md": messageText(`${AT} [msg 2, ${relation}]:`),
      }),
    ).toEqual([["msg-2.md", why]]);
  });
});

describe("a header differing for a note, a supersession or whitespace (answers 18, 41)", () => {
  it("a note after `;` is header-note-in-report", async () => {
    expect(
      await differences({ "msg-1.md": messageText(`${AT} [msg 1; merge in place of it]:`) }),
    ).toEqual([["msg-1.md", "header-note-in-report"]]);
  });

  it("a message superseded is superseded-by-added, the one superseding it as written", async () => {
    const two = messageText(`${AT} [msg 2, supersedes cl-vk7 msg 1]:`);
    expect(await differences({ "msg-1.md": ONE, "msg-2.md": two })).toEqual([
      ["msg-1.md", "superseded-by-added"],
    ]);
  });

  it("whitespace alone is whitespace", async () => {
    expect(
      await differences({
        "msg-1.md": messageText("cl-vk7 →  cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:"),
      }),
    ).toEqual([["msg-1.md", "whitespace"]]);
  });
});

describe("a difference line", () => {
  it("each reason a line, the header's blobs as written and as rendered", async () => {
    const two = messageText(`${AT} [msg 2, follows msg 1]:`);
    const boxes = {
      [inBox("cl-vk7", "msg-1.md")]: ONE,
      [inBox("cl-vk7", "msg-2.md")]: two,
      [inBox("cl-vk7", "inbox.md")]: DATED,
    };
    const report = await migrateAs(await migrationWorld({ boxes }), "cl-vk7");
    const was = await gitBlobOf(new TextEncoder().encode(`${AT} [msg 2, follows msg 1]:`));
    const rendered = await gitBlobOf(
      new TextEncoder().encode(`${AT} [msg 2, after cl-vk7 msg 1]:`),
    );
    expect(report.filter((line) => line.kind === "difference")).toEqual([
      {
        kind: "difference",
        why: "relation-word-stored",
        path: inBox("cl-vk7", "msg-2.md"),
        was,
        rendered,
      },
      {
        kind: "difference",
        why: "targets-spelled-out",
        path: inBox("cl-vk7", "msg-2.md"),
        was,
        rendered,
      },
    ]);
  });
});

describe("relations rendered in their rows' order (answer 61, Q12)", () => {
  const boxes = {
    [inBox("cl-vk7", "msg-1.md")]: messageText(
      `${AT} [msg 1, re cl-rv1 msg 1, after cl-albo1 msg 1]:`,
    ),
    [inBox("cl-vk7", "inbox.md")]: DATED,
    [inBox("cl-rv1", "msg-1.md")]: messageText("cl-rv1 → cl-vk7 @ Dec 21 09:00:00 UTC [msg 1]:"),
    [inBox("cl-rv1", "inbox.md")]: DATED,
    [inBox("cl-albo1", "msg-1.md")]: messageText(
      "cl-albo1 → cl-vk7 @ Dec 21 09:00:00 UTC [msg 1]:",
    ),
    [inBox("cl-albo1", "inbox.md")]: DATED,
  };
  const whysAfter = async (order: readonly string[]) => {
    const fake = await migrationWorld({ boxes });
    let last: readonly MigrationReportLine[] = [];
    for (const author of order) last = await migrateAs(fake, author);
    return last.flatMap((line) => (line.kind === "difference" ? [line.why] : []));
  };

  it("is relations-in-row-order when one relation waited a round", async () => {
    expect(await whysAfter(["cl-albo1", "cl-vk7", "cl-rv1", "cl-vk7"])).toEqual([
      "relations-in-row-order",
    ]);
  });

  it("is no difference when both rows were made in the header's order", async () => {
    expect(await whysAfter(["cl-albo1", "cl-rv1", "cl-vk7"])).toEqual([]);
  });
});
