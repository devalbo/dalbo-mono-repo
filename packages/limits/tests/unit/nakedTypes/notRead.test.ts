import { describe, expect, it, vi } from "vitest";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { linted } from "./linted.ts";
import { held } from "./asked.ts";
import { lintOutputSchema } from "#src/reading/ruleOutput.ts";
import { nakedIn } from "#src/nakedTypes/found.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/**
 * NAKED-04 (slice-038): the lint not run, or not as it should be, fails the check, and never reads as none found. With a
 * file that doesn't parse (cl-rp1/351); a comment that turns the lint off is switched-off-checks' (slice-040).
 */

const A = "packages/a/src/a.ts";
const NAKED = {
  message: "a naked string: give it its brand",
  code: "brands(no-naked-types)",
  severity: "error",
  filename: A,
  labels: [{ span: { offset: 14, length: 6, line: 1, column: 15 } }],
};
type Finding = Readonly<{ [K in keyof typeof NAKED]: (typeof NAKED)[K] | undefined }>;
interface Output {
  readonly diagnostics?: readonly Finding[];
  readonly number_of_files?: Count;
  readonly number_of_rules?: Count;
}
const output = (over: Output) =>
  JSON.stringify({ diagnostics: [NAKED], number_of_files: 1, number_of_rules: 1, ...over });
const read = (text: Words, files: ReturnType<typeof held>) =>
  nakedIn(lintOutputSchema.parse(text), files);
/** Why it wasn't read; nothing where it was. */
const whyOf = (said: ReturnType<typeof read>) =>
  said.is === "not-read" ? said.report.lines.join("") : "";

describe("the lint's output", () => {
  it("is read where it's whole", () => {
    // Act, Assert
    expect(read(output({}), held(A))).toStrictEqual({
      is: "read",
      found: [{ file: A, line: 1, column: 15, word: "string" }],
    });
    expect(read(output({ diagnostics: [] }), held(A))).toStrictEqual({ is: "read", found: [] });
  });

  it.each([
    ["nothing", ""],
    ["words", "Failed to load JS plugin: ./plugin.js"],
    [
      "words, then JSON",
      `No files found to lint.\n${output({ diagnostics: [], number_of_files: 0 })}`,
    ],
    ["cut short", output({}).slice(0, -20)],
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
    // Act
    const said = read(text, held(A));

    // Assert
    expect(said).toMatchObject({ is: "not-read", report: { exit: 2 } });
    expect(whyOf(said)).not.toBe("");
  });
});

describe("a file the lint can't read", () => {
  it("fails, naming it, though the others are read", () => {
    // Act
    const said = linted({
      "packages/a/src/broken.ts": "export const a: = 1;\n",
      "packages/a/src/whole.ts": "export type A = string;\n",
    });

    // Assert
    expect(said.is).toBe("not-read");
    expect(JSON.stringify(said)).toContain("packages/a/src/broken.ts");
  });
});
