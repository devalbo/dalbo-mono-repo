import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { placeSchema, rowsAt } from "#src/secrets/scan/row.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";
import { type FakeFiles, fakeScan, hashOf, LIST, listOf, rowOf } from "./fakeScan.ts";

/** `--row <file>:<line>`: the row to fill in once devalbo has accepted a line (slice-024, Design 5). */

const RELAY = wsAt("localhost:4000/");
const OTHER = wsAt("localhost:5000/");
const KEY = joined("-----BEGIN ", "PRIVATE KEY-----");

const asked = (
  files: FakeFiles,
  place: z.input<typeof placeSchema>,
  list: FakeFiles[typeof LIST],
) => rowsAt(fakeScan({ [LIST]: list, ...files }), placeSchema.parse(place), LIST);

const rowLine = async (...[file, text]: Parameters<typeof rowOf>) => {
  const hash = await hashOf(text);
  return JSON.stringify({ file, sha256: hash, why: "", approved: "" });
};

describe("rowsAt, a row for each different match (Design 5)", () => {
  it("prints a row for each different match on the line, its words left to fill in", async () => {
    // Act
    const said = await asked({ "a.md": `x\n${RELAY} ${OTHER} ${RELAY}` }, "a.md:2", "[]");

    // Assert
    const row = await rowLine("a.md", RELAY);
    const other = await rowLine("a.md", OTHER);
    expect(said).toStrictEqual({
      rows: [row, other],
      words: [],
      exit: 0,
    });
    expect(said.rows.join("\n")).not.toContain("localhost");
  });

  it("says a match is allowed already, with its row's start, and prints only what's new", async () => {
    // Arrange
    const row = await rowOf("a.md", RELAY);
    const list = listOf(row);
    const hash = await hashOf(RELAY);
    const already = `a.md:1: a relay address is allowed already, by the row ${hash.slice(0, 8)}`;

    // Act
    const beside = await asked({ "a.md": `${RELAY} ${OTHER}` }, "a.md:1", list);
    const alone = await asked({ "a.md": RELAY }, "a.md:1", list);

    // Assert
    const other = await rowLine("a.md", OTHER);
    expect(beside).toStrictEqual({
      rows: [other],
      words: [already],
      exit: 0,
    });
    expect(alone).toStrictEqual({
      rows: [],
      words: [already],
      exit: 0,
    });
  });
});

describe("rowsAt, the place it's given", () => {
  it("takes a path with a colon in it, the line after the last", () => {
    // Act, Assert
    expect(placeSchema.parse("a:1.md:12")).toStrictEqual({ file: "a:1.md", line: 12 });
  });

  it.each(["a.md", "a.md:", "a.md:0", "a.md:x", ":3"])("refuses %s as a place", (place) => {
    // Act, Assert
    expect(placeSchema.safeParse(place).success).toBe(false);
  });
});

describe("rowsAt, no row (Design 5)", () => {
  it.each(["a.md:1", "a.md:9"])("exits 1 with no match on the line: %s", async (place) => {
    // Act
    const said = await asked({ "a.md": `clean\n${RELAY}` }, place, "[]");

    // Assert
    expect(said).toStrictEqual({
      rows: [],
      words: [`${place}: nothing the scan would stop on`],
      exit: 1,
    });
  });

  it("exits 1 for a private key, beside a row for what else is on its line", async () => {
    // Act
    const said = await asked({ "a.md": `${RELAY} ${KEY}` }, "a.md:1", "[]");

    // Assert
    const row = await rowLine("a.md", RELAY);
    expect(said).toStrictEqual({
      rows: [row],
      words: ["a.md:1: a private key is never allowed, so no row"],
      exit: 1,
    });
  });

  it("exits 1 for a test value's file", async () => {
    // Arrange
    const file = "packages/dalbo/tests/a.test.ts";

    // Act
    const said = await asked({ [file]: RELAY }, `${file}:1`, "[]");

    // Assert
    expect(said).toStrictEqual({
      rows: [],
      words: [`${file}:1: a test value is built from its parts, never allowed, so no row`],
      exit: 1,
    });
  });
});

describe("rowsAt, what it can't read (Design 5)", () => {
  it("exits 2 for a file it can't read, one not there, and a list it can't use", async () => {
    // Act
    const unread = await asked({ "a.md": null }, "a.md:1", "[]");
    const gone = await asked({}, "gone.md:1", "[]");
    const badList = await asked({ "a.md": RELAY }, "a.md:1", "{");

    // Assert
    expect(unread).toStrictEqual({
      rows: [],
      words: ["scrubCheck: a.md can't be read"],
      exit: 2,
    });
    expect(gone.exit).toBe(2);
    expect(badList.exit).toBe(2);
  });
});
