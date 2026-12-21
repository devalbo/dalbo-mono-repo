import { describe, expect, it } from "vitest";
import { migrationReportLineSchema } from "../../../../../scripts/migrate-boxes/migrate.contract.ts";
import { reportOrdered, reportPage } from "../../../../../scripts/migrate-boxes/rows/reportFile.ts";

/**
 * The report's order (slice-012f's contract), and its page saying each kind of line: `run`, `counts`, then each message's `header` before its `placed`, by
 * writer in byte order then number; `listed` by path then line; `waiting` by the box waited on; `difference` by path;
 * `unmapped` by path then line (answer 67).
 */

const BLOB = "b".repeat(40);
const key = (writer: string, number: number) => ({ writer, number });
const header = (writer: string, number: number) => ({
  kind: "header",
  message: key(writer, number),
  whole: "h",
});
const placed = (writer: string, number: number) => ({
  kind: "placed",
  message: key(writer, number),
  reader: "cl-vk7",
  at: "2026-12-21T10:00:00.000Z",
  rule: "day",
  words: "w",
});
const listed = (path: string, line: string) => ({
  kind: "listed",
  why: "not-a-message",
  path,
  line,
  forTheRecord: false,
});
const waiting = (on: string, writer: string, number: number) => ({
  kind: "waiting",
  on,
  message: key(writer, number),
});
const difference = (path: string) => ({
  kind: "difference",
  why: "whitespace",
  path,
  was: BLOB,
  rendered: BLOB,
});
const unmapped = (path: string, line: number) => ({
  kind: "unmapped",
  path,
  line,
  text: "t",
  instead: "TIME_UNPLACED",
});
const COUNTS = {
  kind: "counts",
  box: "cl-vk7",
  ...Object.fromEntries(
    [
      "files",
      "rows",
      "written",
      "listed",
      "relationsNamed",
      "relationRows",
      "waiting",
      "inboxLines",
      "linesSeen",
      "seens",
    ].map((field) => [field, 0]),
  ),
};
const RUN = {
  kind: "run",
  author: "cl-vk7",
  commit: "c".repeat(40),
  at: "2026-12-21T10:00:00.000Z",
};

const ordered = (lines: readonly unknown[]) =>
  reportOrdered(lines.map((line) => migrationReportLineSchema.parse(line))).map((line) =>
    JSON.stringify(line),
  );
const as = (lines: readonly unknown[]) =>
  lines.map((line) => JSON.stringify(migrationReportLineSchema.parse(line)));

describe("the report's order", () => {
  it("is run, counts, then the messages, listed, waiting, differences", () => {
    const lines = [
      difference("p"),
      waiting("cl-rv1", "cl-vk7", 1),
      listed("p", "l"),
      placed("cl-vk7", 1),
      COUNTS,
      RUN,
    ];
    expect(ordered(lines)).toEqual(
      as([
        RUN,
        COUNTS,
        placed("cl-vk7", 1),
        listed("p", "l"),
        waiting("cl-rv1", "cl-vk7", 1),
        difference("p"),
      ]),
    );
  });

  it("has each message's header before its placed, by writer in byte order, then number", () => {
    const lines = [
      placed("cl-vk7", 2),
      placed("cl-albo1", 10),
      header("cl-vk7", 2),
      placed("cl-albo1", 9),
    ];
    expect(ordered(lines)).toEqual(
      as([placed("cl-albo1", 9), placed("cl-albo1", 10), header("cl-vk7", 2), placed("cl-vk7", 2)]),
    );
  });

  it("has a message's placed lines in the order given, its header first", () => {
    const second = { ...placed("cl-vk7", 1), reader: "cl-rv1" };
    expect(ordered([placed("cl-vk7", 1), second, header("cl-vk7", 1)])).toEqual(
      as([header("cl-vk7", 1), placed("cl-vk7", 1), second]),
    );
  });
});

describe("the report's order within listed, waiting and differences", () => {
  it("has listed by path, then line, in byte order", () => {
    const lines = [listed("b", "a"), listed("a", "z"), listed("a", "Z"), listed("a", "z")];
    expect(ordered(lines)).toEqual(
      as([listed("a", "Z"), listed("a", "z"), listed("a", "z"), listed("b", "a")]),
    );
  });

  it("has waiting by the box waited on, then writer, then number", () => {
    const lines = [
      waiting("cl-rv1", "cl-vk7", 2),
      waiting("cl-rv1", "cl-vk7", 1),
      waiting("cl-albo1", "cl-vk7", 3),
    ];
    const lines2 = [waiting("cl-rv1", "cl-vk7", 1), waiting("cl-rv1", "cl-albo1", 1)];
    expect(ordered(lines)).toEqual(
      as([
        waiting("cl-albo1", "cl-vk7", 3),
        waiting("cl-rv1", "cl-vk7", 1),
        waiting("cl-rv1", "cl-vk7", 2),
      ]),
    );
    expect(ordered(lines2)).toEqual(
      as([waiting("cl-rv1", "cl-albo1", 1), waiting("cl-rv1", "cl-vk7", 1)]),
    );
  });

  it("has differences by path, a path's reasons in the order given", () => {
    const lines = [
      difference("b"),
      difference("a"),
      { ...difference("a"), why: "header-rewrapped" },
    ];
    expect(ordered(lines)).toEqual(
      as([difference("a"), { ...difference("a"), why: "header-rewrapped" }, difference("b")]),
    );
  });
});

describe("unmapped lines (answer 67)", () => {
  it("come last, by path then line", () => {
    const lines = [unmapped("b", 1), unmapped("a", 10), difference("a"), unmapped("a", 2)];
    expect(ordered(lines)).toEqual(
      as([difference("a"), unmapped("a", 2), unmapped("a", 10), unmapped("b", 1)]),
    );
  });
});

describe("the report's page, in words", () => {
  it("says a placed line and a waiting line", () => {
    const run = migrationReportLineSchema.parse(RUN);
    if (run.kind !== "run") throw new Error("not a run line");
    const lines = [RUN, placed("cl-vk7", 1), waiting("cl-rv1", "cl-vk7", 2)].map((line) =>
      migrationReportLineSchema.parse(line),
    );
    const page = reportPage(run, lines);
    expect(page).toContain(
      '## Times placed by a rule\n\n- cl-vk7 msg 1, read by cl-vk7 at 2026-12-21T10:00:00.000Z: day, from "w"\n',
    );
    expect(page).toContain("## Waiting\n\n- on cl-rv1: cl-vk7 msg 2\n");
  });

  it("says an unmapped line, its text quoted whole", () => {
    const run = migrationReportLineSchema.parse(RUN);
    if (run.kind !== "run") throw new Error("not a run line");
    const lines = [RUN, { ...unmapped("x/inbox.md", 4), text: 'said "06:xx"' }].map((line) =>
      migrationReportLineSchema.parse(line),
    );
    expect(reportPage(run, lines)).toContain(
      '## Unmapped, each to be accepted by name\n\n- TIME_UNPLACED: x/inbox.md:4: "said \\"06:xx\\""\n',
    );
  });
});
