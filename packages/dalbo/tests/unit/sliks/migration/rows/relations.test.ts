import { describe, expect, it } from "vitest";
import type { MigrationReportLine } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { DATED, inBox, messageText, migrateAs, migrationWorld, rowsOf } from "./world.ts";

/**
 * A header's relations (slice-012f's correspondence; V1): a row each target with a row, its word as stored; a target
 * there at the commit with no row yet `waiting`, a row at the author's next run; a box without the number
 * `target-not-found`; a name that's no box `no-box-here`, an agent with none too. Keyed by message, word and target.
 */

const HEADER = "cl-vk7 → cl-rv1 @ Dec 21 10:00:00 UTC";
const RV1 = {
  [inBox("cl-rv1", "msg-1.md")]: messageText("cl-rv1 → cl-vk7 @ Dec 21 09:00:00 UTC [msg 1]:"),
  [inBox("cl-rv1", "inbox.md")]: DATED,
};

const world = (relation: string, more: Readonly<Record<string, string>> = {}) =>
  migrationWorld({
    boxes: {
      ...RV1,
      [inBox("cl-vk7", "msg-1.md")]: messageText(`${HEADER} [msg 1, ${relation}]:`),
      [inBox("cl-vk7", "inbox.md")]: DATED,
      ...more,
    },
  });

const lines = (fake: Awaited<ReturnType<typeof world>>, author = "cl-vk7") =>
  migrateAs(fake, author);

const ofKind = (all: readonly MigrationReportLine[], kind: MigrationReportLine["kind"]) =>
  all.filter((line) => line.kind === kind);

describe("a target with no row yet (V1, waiting)", () => {
  it("waits on its box, counted, and nothing written for it", async () => {
    const fake = await world("re cl-rv1 msg 1");
    const report = await lines(fake);
    expect(ofKind(report, "waiting")).toEqual([
      { kind: "waiting", on: "cl-rv1", message: { writer: "cl-rv1", number: 1 } },
    ]);
    expect(ofKind(report, "counts")[0]).toMatchObject({
      relationsNamed: 1,
      relationRows: 0,
      waiting: 1,
    });
    expect(rowsOf(fake, "slikRelatesTo")).toEqual([]);
  });

  it("is a row at the author's next run, once its box is migrated, its word stored", async () => {
    const fake = await world("follows cl-rv1 msg 1");
    await lines(fake);
    await lines(fake, "cl-rv1");
    const again = await lines(fake);
    expect(ofKind(again, "waiting")).toEqual([]);
    expect(ofKind(again, "counts")[0]).toMatchObject({ relationRows: 1, waiting: 0, written: 1 });
    expect(rowsOf(fake, "slikRelatesTo").map((row) => row["relation"])).toEqual(["after"]);
  });
});

describe("a target that can't be (V1)", () => {
  it.each([
    ["re cl-rv1 msg 9", "target-not-found"],
    ["re clanker-1 msg 1", "no-box-here"],
    ["re cl-albo1 msg 1", "no-box-here"],
  ])("%s is listed %s, the header quoted, counted", async (relation, why) => {
    const report = await lines(await world(relation));
    expect(ofKind(report, "listed")).toContainEqual({
      kind: "listed",
      why,
      path: inBox("cl-vk7", "msg-1.md"),
      line: `${HEADER} [msg 1, ${relation}]:`,
      forTheRecord: false,
    });
    expect(ofKind(report, "counts")[0]).toMatchObject({
      relationsNamed: 1,
      relationRows: 0,
      waiting: 0,
    });
  });
});

describe("a target within the author's own box", () => {
  it("is a row in the same run, the messages written first", async () => {
    const two = { [inBox("cl-vk7", "msg-2.md")]: messageText(`${HEADER} [msg 2]:`) };
    const fake = await world("re cl-vk7 msg 2", two);
    expect(ofKind(await lines(fake), "counts")[0]).toMatchObject({ relationRows: 1, written: 3 });
    expect(rowsOf(fake, "slikRelatesTo").map((row) => row["relation"])).toEqual(["re"]);
  });

  it("is one row each target of a list, each kept once on a run again", async () => {
    const two = { [inBox("cl-vk7", "msg-2.md")]: messageText(`${HEADER} [msg 2]:`) };
    const fake = await world("adds to cl-vk7 msgs 2 and 2", two);
    await lines(fake);
    expect(ofKind(await lines(fake), "counts")[0]).toMatchObject({
      relationsNamed: 2,
      relationRows: 2,
      written: 0,
    });
    expect(rowsOf(fake, "slikRelatesTo").map((row) => row["relation"])).toEqual(["adds"]);
  });
});
