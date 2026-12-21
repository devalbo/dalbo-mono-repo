import { describe, expect, it } from "vitest";
import { migrationReportLineSchema } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { DATED, inBox, messageText, migrateAs, migrationWorld } from "./world.ts";

/**
 * Where the report goes (slice-012f's answer 9): appended, a JSON line each, to `<JSON root>/sliks/migration/<author>.jsonl`,
 * each run from its `run` line, and its page, the last run's, beside it; a store with no `jsonl-fs` part has none.
 */

const ROOT = "/records/sor";
const LINES = `${ROOT}/sliks/migration/cl-vk7.jsonl`;
const PAGE = `${ROOT}/sliks/migration/cl-vk7.md`;
const BOX = {
  [inBox("cl-vk7", "msg-1.md")]: messageText("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1]:"),
  [inBox("cl-vk7", "board.md")]: "# a board\n",
  [inBox("cl-vk7", "inbox.md")]: DATED,
};

const kindsOf = (text: string | undefined) =>
  (text ?? "")
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => migrationReportLineSchema.parse(JSON.parse(line)).kind);

describe("the report's file", () => {
  it("holds the run's lines, a JSON line each, as the run returns them", async () => {
    const fake = await migrationWorld({ boxes: BOX, store: "trio", root: ROOT });
    const report = await migrateAs(fake, "cl-vk7");
    expect(fake.files.get(LINES)).toBe(report.map((line) => `${JSON.stringify(line)}\n`).join(""));
  });

  it("has each run appended from its run line", async () => {
    const fake = await migrationWorld({ boxes: BOX, store: "trio", root: ROOT });
    await migrateAs(fake, "cl-vk7");
    await migrateAs(fake, "cl-vk7");
    expect(kindsOf(fake.files.get(LINES))).toEqual([
      "run",
      "counts",
      "listed",
      "listed",
      "run",
      "counts",
      "listed",
      "listed",
    ]);
  });

  it("isn't written for a store with no jsonl-fs part", async () => {
    const fake = await migrationWorld({ boxes: BOX });
    await migrateAs(fake, "cl-vk7");
    expect([...fake.files.keys()].filter((path) => path.includes("sliks/migration"))).toEqual([]);
  });
});

describe("the report's page", () => {
  it("is the last run's: its run, its counts a row, each kind of line a section", async () => {
    const fake = await migrationWorld({ boxes: BOX, store: "trio", root: ROOT });
    await migrateAs(fake, "cl-vk7");
    const page = fake.files.get(PAGE) ?? "";
    expect(page).toContain("# cl-vk7's migration report");
    expect(page).toContain(`the boxes at commit \`${"c".repeat(40)}\``);
    expect(page).toContain("| box | files | rows | written | listed | relationsNamed |");
    expect(page).toContain("| cl-vk7 | 2 | 1 | 1 | 2 | 0 | 0 | 0 | 1 | 0 | 0 |");
    expect(page).toContain(
      `## Listed\n\n- not-a-message: ${inBox("cl-vk7", "board.md")}: # a board\n`,
    );
    expect(page).toContain("## Waiting\n\nNone.\n");
  });

  it("says each kind of line in words", async () => {
    const noted = messageText("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1; a note]:");
    const fake = await migrationWorld({
      boxes: { ...BOX, [inBox("cl-vk7", "msg-1.md")]: noted },
      store: "trio",
      root: ROOT,
    });
    await migrateAs(fake, "cl-vk7");
    const page = fake.files.get(PAGE) ?? "";
    expect(page).toContain(
      "## Headers kept whole\n\n- cl-vk7 msg 1: cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1; a note]:\n",
    );
    expect(page).toContain(
      `## Differences\n\n- header-note-in-report: ${inBox("cl-vk7", "msg-1.md")} (`,
    );
  });
});
