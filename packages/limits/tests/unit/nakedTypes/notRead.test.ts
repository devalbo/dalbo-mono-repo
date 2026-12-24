import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { linted } from "./linted.ts";
import { held } from "./asked.ts";
import { lintOutputSchema } from "../../../src/nakedTypes/naked.contract.ts";
import { nakedIn } from "../../../src/nakedTypes/found.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * NAKED-04 (slice-038): the lint not run, or not as it should be, fails the check, and never reads as none found. With
 * the two ways cl-vk7/352 and cl-rp1/351 found it goes quiet: a comment that turns it off, and a file that doesn't parse.
 */

const A = "packages/a/src/a.ts";
const NAKED = {
  message: "a naked string: give it its brand",
  code: "brands(no-naked-types)",
  severity: "error",
  filename: A,
  labels: [{ span: { offset: 14, length: 6, line: 1, column: 15 } }],
};
const output = (over: object = {}) =>
  JSON.stringify({ diagnostics: [NAKED], number_of_files: 1, number_of_rules: 1, ...over });
const read = (text: unknown, files = held(A)) => nakedIn(lintOutputSchema.parse(text), files);

describe("the lint's output", () => {
  it("is read where it's whole", () => {
    expect(read(output())).toEqual({
      is: "read",
      found: [{ file: A, line: 1, column: 15, word: "string" }],
    });
    expect(read(output({ diagnostics: [] }))).toEqual({ is: "read", found: [] });
  });

  it.each([
    ["nothing", ""],
    ["words", "Failed to load JS plugin: ./plugin.js"],
    [
      "words, then JSON",
      `No files found to lint.\n${output({ diagnostics: [], number_of_files: 0 })}`,
    ],
    ["cut short", output().slice(0, -20)],
    ["JSON of another form", `{ "errors": [] }`],
    ["no count of files", `{ "diagnostics": [] }`],
    ["no rule run", output({ diagnostics: [], number_of_rules: 0 })],
    ["fewer files than there are", output({ diagnostics: [], number_of_files: 0 })],
    ["more files than there are", output({ number_of_files: 2 })],
    ["a finding with no rule's name", output({ diagnostics: [{ ...NAKED, code: undefined }] })],
    [
      "another rule's finding",
      output({ diagnostics: [NAKED, { ...NAKED, code: "eslint(eqeqeq)" }] }),
    ],
    ["a finding in no file asked for", output({ diagnostics: [{ ...NAKED, filename: "b.ts" }] })],
    ["a finding with no place", output({ diagnostics: [{ ...NAKED, labels: [] }] })],
  ])("isn't believed: %s", (_name, text) => {
    const said = read(text);
    expect(said).toMatchObject({ is: "not-read", report: { passed: false } });
    expect(said.is === "not-read" ? said.report.lines.join("") : "").not.toBe("");
  });
});

describe("a file the lint can't read", () => {
  it("fails, naming it, though the others are read", () => {
    const said = linted({
      "packages/a/src/broken.ts": "export const a: = 1;\n",
      "packages/a/src/whole.ts": "export type A = string;\n",
    });
    expect(said.is).toBe("not-read");
    expect(JSON.stringify(said)).toContain("packages/a/src/broken.ts");
  });
});

describe("a comment that turns the lint off", () => {
  it.each([
    ["the next line", "// oxlint-disable-next-line\nexport type A = string;", 1],
    [
      "by the rule's name",
      "// oxlint-disable-next-line brands/no-naked-types\nexport type A = string;",
      1,
    ],
    ["its own line", "export type A = string; // eslint-disable-line", 1],
    ["a whole file", "/* oxlint-disable */\nexport type A = string;", 1],
    ["the older name", "/* eslint-disable */\nexport type A = string;", 1],
    [
      "further down",
      "export const a = 1;\n\n/* eslint-disable brands/no-naked-types -- why */\n",
      3,
    ],
  ])("fails, by its file and line: %s", (_name, text, line) => {
    const said = linted({ [A]: `${text}\n` });
    expect(said.is).toBe("not-read");
    expect(JSON.stringify(said)).toContain(`${A}:${line}`);
  });

  it.each([
    ["a text that names it", `export const a = "oxlint-disable-next-line";`],
    ["a text that holds one, as this file's do", `export const a = "// oxlint-disable-next-line";`],
    ["a comment that speaks of it", "// we never write oxlint-disable here\nexport const a = 1;"],
  ])("isn't one: %s", (_name, text) => {
    expect(linted({ [A]: `${text}\n` })).toEqual({ is: "read", found: [] });
  });
});
