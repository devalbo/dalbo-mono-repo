import { describe, expect, it } from "vitest";
import type { MigrationReportLine } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { DATED, inBox, messageText, migrateAs, migrationWorld } from "./world.ts";

/**
 * Answer 10's three identities, each held by a case over one box of every kind of line, counted from the report's
 * own lines: files = rows + listed (`header-unread`, `not-a-message`); relationsNamed = relationRows + listed
 * (`target-not-found`, `no-box-here`) + waiting; inboxLines = linesSeen + the lines listed (answer 57).
 */

const vk7 = (n: number, relation: string) =>
  messageText(`cl-vk7 → cl-rv1 @ Dec 21 10:0${String(n)}:00 UTC [msg ${String(n)}${relation}]:`);

const BOXES = {
  [inBox("cl-rv1", "msg-1.md")]: messageText("cl-rv1 → cl-vk7 @ Dec 21 09:00:00 UTC [msg 1]:"),
  [inBox("cl-rv1", "msg-2.md")]: messageText("cl-rv1 → cl-albo1 @ Dec 21 09:01:00 UTC [msg 2]:"),
  [inBox("cl-rv1", "inbox.md")]: DATED,
  [inBox("cl-vk7", "msg-1.md")]: vk7(1, ", re cl-rv1 msgs 1 and 2"),
  [inBox("cl-vk7", "msg-2.md")]: vk7(2, ", after cl-rv1 msg 9, re clanker-1 msg 1"),
  [inBox("cl-vk7", "msg-3.md")]: vk7(3, ", re cl-vk7 msg 1"),
  [inBox("cl-vk7", "msg-4.md")]: "a draft, no header\n",
  [inBox("cl-vk7", "notes.md")]: "# notes\n",
  [inBox("cl-vk7", "inbox.md")]: [
    "cl-rv1 msg 1 read 2026-12-21 10:05",
    "cl-rv1 msg 2 read 2026-12-21 10:06",
    "2026-12-21 10:07 poll; nothing new",
    "fresh reader msg 1 read 2026-12-21 10:08",
    "cl-rv1 msgs 1 (2 not to me) read again 2026-12-21 10:09",
    "",
  ].join("\n"),
};

/** The run's report, cl-rv1's box not yet migrated, so some wait. */
const report = async () => migrateAs(await migrationWorld({ boxes: BOXES }), "cl-vk7");

const countsOf = (lines: readonly MigrationReportLine[]) => {
  const counts = lines.find((line) => line.kind === "counts");
  if (counts?.kind !== "counts") throw new Error("no counts");
  return counts;
};

const listedFor = (lines: readonly MigrationReportLine[], whys: readonly string[], path?: string) =>
  lines.filter(
    (line) =>
      line.kind === "listed" &&
      whys.includes(line.why) &&
      (path === undefined || line.path === path),
  );

describe("answer 10's identities", () => {
  it("files = rows + listed (header-unread, not-a-message)", async () => {
    const lines = await report();
    const { files, rows } = countsOf(lines);
    expect([files, rows]).toEqual([5, 3]);
    expect(files).toBe(rows + listedFor(lines, ["header-unread", "not-a-message"]).length);
  });

  it("relationsNamed = relationRows + listed (target-not-found, no-box-here) + waiting", async () => {
    const lines = await report();
    const { relationsNamed, relationRows, waiting } = countsOf(lines);
    expect([relationsNamed, relationRows, waiting]).toEqual([5, 1, 2]);
    const headers = listedFor(lines, ["target-not-found", "no-box-here"]).filter(
      (line) => line.kind === "listed" && !line.path.endsWith("inbox.md"),
    );
    expect(relationsNamed).toBe(relationRows + headers.length + waiting);
  });

  it("inboxLines = linesSeen + the lines listed, each once; a line seen beside an aside isn't listed apart", async () => {
    const lines = await report();
    const { inboxLines, linesSeen } = countsOf(lines);
    expect([inboxLines, linesSeen]).toEqual([5, 2]);
    const inbox = inBox("cl-vk7", "inbox.md");
    const notSeen = listedFor(lines, ["not-to-me", "reads-nothing", "no-box-here"], inbox).filter(
      (line) => line.kind === "listed" && !line.line.includes("(2 not to me)"),
    );
    expect(inboxLines).toBe(linesSeen + notSeen.length);
  });
});
