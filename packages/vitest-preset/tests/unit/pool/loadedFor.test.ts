import { describe, expect, it } from "vitest";
import { hadBy, loadedFor, ONLY_LISTS, RUN_HAS } from "#src/pool/loadedFor.ts";

/** What a process that loads a config is about to do (slice-031h, Design 7). */

const PLAIN = ["node", "/r/node_modules/vitest/vitest.mjs"];
const PLAINLY = { env: {}, argv: [...PLAIN, "run"], pid: 412, watches: true };

describe("what a config is loaded for", () => {
  it.each([
    { is: "tests", given: {} },
    { is: "tests", given: { argv: ["node", "/r/node_modules/.bin/vitest", "--run"] } },
    { is: "tests", given: { env: { [RUN_HAS]: "412 4" } } },
    { is: "inside", given: { env: { [RUN_HAS]: "7 4" } } },
    { is: "inside", given: { env: { [RUN_HAS]: "7 0" } } },
    { is: "listing", given: { env: { [ONLY_LISTS]: "1" } } },
    { is: "listing", given: { argv: ["node", "/r/node_modules/vitest/vitest.mjs", "list"] } },
    { is: "listing", given: { argv: ["node", "/r/node_modules/knip/bin/knip.js"] } },
    { is: "listing", given: { argv: ["node"] } },
    { is: "watching", given: { argv: PLAIN } },
    { is: "watching", given: { argv: [...PLAIN, "run", "--inspect-brk=9229"] } },
    { is: "watching", given: { argv: [...PLAIN, "--inspect", "--run"], watches: false } },
    { is: "watching", given: { argv: [...PLAIN, "--watch"], watches: false } },
    { is: "watching", given: { argv: [...PLAIN, "watch"], watches: false } },
    { is: "tests", given: { argv: PLAIN, watches: false } },
    { is: "tests", given: { argv: [...PLAIN, "--no-watch"] } },
  ])("is $is, given $given", ({ is, given }) => {
    // Act, Assert
    expect(loadedFor({ ...PLAINLY, ...given })).toBe(is);
  });
});

describe("what a run round this one has", () => {
  it.each([
    ["7 4", { pid: 7, workers: 4 }],
    ["7 0", { pid: 7, workers: 1 }],
    ["no run's", undefined],
  ])("is read from %s", (said, had) => {
    // Act, Assert
    expect(hadBy({ env: { [RUN_HAS]: said } })).toStrictEqual(had);
  });
});
