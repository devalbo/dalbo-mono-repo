import { describe, expect, it } from "vitest";
import type { MigrationReportLine } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { DATED, inBox, messageText, migrateAs, migrationWorld, rowsOf } from "../rows/world.ts";

/**
 * A `;` relation clause through a run (slice-012f, answer 74's 8; cl-rp1's landing review): it waits on its target's
 * box as a clause before the `;` does, then is a row, its word stored, its header `header-rewrapped`; a `;` note is no
 * row, the header kept whole.
 */

const RV1 = {
  [inBox("cl-rv1", "msg-1.md")]: messageText("cl-rv1 → cl-vk7 @ Dec 21 09:00:00 UTC [msg 1]:"),
  [inBox("cl-rv1", "inbox.md")]: DATED,
};
const VK7_1 = inBox("cl-vk7", "msg-1.md");

const world = (header: string, inbox = DATED) =>
  migrationWorld({
    boxes: {
      ...RV1,
      [VK7_1]: messageText(header),
      [inBox("cl-vk7", "inbox.md")]: inbox,
    },
  });

const ofKind = <K extends MigrationReportLine["kind"]>(
  lines: readonly MigrationReportLine[],
  kind: K,
) => lines.filter((line): line is Extract<MigrationReportLine, { kind: K }> => line.kind === kind);

describe("a ; relation clause through a run", () => {
  it("waits on its target's box, then is a row, its word stored, the header rewrapped", async () => {
    const fake = await world(
      "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1, re cl-rv1 msg 1; follows cl-rv1 msg 1]:",
    );
    const first = await migrateAs(fake, "cl-vk7");
    expect(ofKind(first, "waiting")).toHaveLength(2);
    await migrateAs(fake, "cl-rv1");
    const again = await migrateAs(fake, "cl-vk7");
    expect(
      rowsOf(fake, "slikRelatesTo")
        .map((row) => String(row["relation"]))
        .toSorted((a, b) => a.localeCompare(b)),
    ).toEqual(["after", "re"]);
    expect(ofKind(again, "difference").map(({ why }) => why)).toContain("header-rewrapped");
    expect(ofKind(again, "header")).toEqual([]);
  });

  it("a ; note: no row, the header kept whole", async () => {
    const fake = await world("cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC [msg 1; in place of msg 2]:");
    const lines = await migrateAs(fake, "cl-vk7");
    expect([ofKind(lines, "header").length, ofKind(lines, "waiting")]).toEqual([1, []]);
  });
});
