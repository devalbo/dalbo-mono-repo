import {
  fileIsSchema,
  lineAtSchema,
  pageFoundSchema,
  pagePathSchema,
  pagesCameToSchema,
  pagesFoundSchema,
  pathFromRootSchema,
} from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

/** What only some stores can do, and what a page is: the contracts' own examples (slice-062c). */

const LOG = "store/days/2026-12-28.log.jsonl";
const pages = [{ page: "slices.md", found: "written" }];

describe("what a store that keeps files says of them", () => {
  it.each([
    { what: "a line of a log", schema: lineAtSchema, given: { log: LOG, line: 3 } },
    { what: "a page's path", schema: pagePathSchema, given: "slices/slice-057j/slice.md" },
    { what: "what was found of a page", schema: pageFoundSchema, given: "stale" },
    {
      what: "what was found of them all",
      schema: pagesFoundSchema,
      given: { pages, messagePages: true },
    },
    {
      what: "what came of those a write left",
      schema: pagesCameToSchema,
      given: "left-for-the-next",
    },
    { what: "a path from its root", schema: pathFromRootSchema, given: "store/journal.jsonl" },
    { what: "what a file is to it", schema: fileIsSchema, given: "its-working-file" },
  ])("can be $what", ({ schema, given }) => {
    // Act, Assert
    expect(schema.parse(given)).toStrictEqual(given);
  });

  it.each([
    { what: "a line before the first", schema: lineAtSchema, given: { log: LOG, line: 0 } },
    { what: "a line of no log", schema: lineAtSchema, given: { line: 3 } },
    { what: "a page with no path", schema: pagePathSchema, given: "" },
    { what: "a page that's only left", schema: pageFoundSchema, given: "left" },
    {
      what: "pages without saying if messages' were on",
      schema: pagesFoundSchema,
      given: { pages },
    },
    { what: "a path from the disk's root", schema: pathFromRootSchema, given: "/slices.md" },
    { what: "a file that's a page to it", schema: fileIsSchema, given: "a-page" },
  ])("is never $what", ({ schema, given }) => {
    // Act, Assert
    expect(schema.safeParse(given).success).toBe(false);
  });
});
