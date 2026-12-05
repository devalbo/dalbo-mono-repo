import { describe, expect, it } from "vitest";
import type { RunSummary } from "../../../src/commands/runs.ts";
import {
  renderCache,
  renderError,
  renderExceptions,
  renderResult,
  renderRuns,
  renderSmells,
  renderTimes,
  renderVerdict,
} from "../../../src/cli/render.ts";
import { packageNameSchema } from "../../../src/schemas/names.ts";
import { checkResultSchema } from "../../../src/schemas/result.ts";

const result = checkResultSchema.parse({
  check: "coverage",
  package: "@x/p",
  status: "fail",
  durationMs: 1,
  counts: { lines: 92.5 },
  exceptionsApplied: [{ check: "coverage", files: ["a"], why: "w" }],
  reports: [],
});

describe("render", () => {
  it("renders a result with its counts and exceptions", () => {
    expect(renderResult(result)).toBe("✗ coverage @x/p: lines 92.5 (1 exception)");
    expect(
      renderResult({
        ...result,
        status: "pass",
        counts: {},
        exceptionsApplied: [...result.exceptionsApplied, ...result.exceptionsApplied],
      }),
    ).toBe("✓ coverage @x/p (2 exceptions)");
  });

  it("renders a verdict, listing what failed or is missing", () => {
    const none = { passed: [], failed: [], skipped: [], missing: [], tasksFailed: [] };
    expect(renderVerdict({ ...none, passed: [result] })).toBe("dalbo: all 1 checks passed");
    expect(
      renderVerdict({ ...none, failed: [result], missing: ["p:css"], tasksFailed: ["p:build"] }),
    ).toBe(
      "✗ coverage @x/p: lines 92.5 (1 exception)\n✗ p:css: no result (the check crashed)\n✗ p:build: the task failed\ndalbo: 3 failed, 0 passed",
    );
  });

  it("lists checks skipped by exception, and never counts them as passed", () => {
    const skipped = { ...result, status: "skipped" as const, counts: {} };
    const none = { passed: [], failed: [], skipped: [skipped], missing: [], tasksFailed: [] };
    expect(renderVerdict(none)).toBe(
      "– coverage @x/p (1 exception)\ndalbo: all 0 checks passed, 1 skipped by exception",
    );
    expect(renderVerdict({ ...none, failed: [result] })).toMatch(
      /dalbo: 1 failed, 0 passed, 1 skipped by exception$/u,
    );
  });
});

describe("render: times", () => {
  it("renders times as a table, with dashes for no real runs", () => {
    const table = renderTimes([
      {
        target: "p:lint",
        runs: 2,
        hits: 1,
        medianMs: 100,
        p95Ms: 300,
        lastFinding: { status: "pass", counts: { errors: 0 }, exceptions: 0, realMs: 1 },
      },
      {
        target: "p:typecheck",
        runs: 0,
        hits: 3,
        medianMs: undefined,
        p95Ms: undefined,
        lastFinding: undefined,
      },
      { target: "p:e2e", runs: 1, hits: 0, medianMs: 9, p95Ms: 9, lastFinding: "missing" },
    ]).split("\n");
    expect(table[0]).toMatch(/^target\s+runs\s+hits\s+median\s+p95\s+last finding$/u);
    expect(table[1]).toMatch(/^p:lint\s+2\s+1\s+100ms\s+300ms\s+pass errors 0$/u);
    expect(table[2]).toMatch(/^p:typecheck\s+0\s+3\s+-\s+-$/u);
    expect(table[3]).toMatch(/missing: no result \(the check crashed or was stopped\)$/u);
  });
});

const run: RunSummary = {
  id: "r",
  at: "2026-12-03T10:00:00.000Z",
  author: null,
  machine: "box",
  pid: 4242,
  owner: "agent-a",
  worktree: "/repo",
  commit: "abc1234def",
  targets: ":lint",
  state: "passed",
  error: null,
  recorded: 36,
  expected: 36,
  missingResults: 0,
  cached: 34,
  savedMs: 37_542,
  complete: true,
};

describe("render: the cache", () => {
  it("says the cache's share, with the time it saved when that could be counted", () => {
    expect(renderCache({ tasks: 36, cached: 34, savedMs: 37_542 })).toBe(
      "dalbo: from moon's cache, 34 of 36 tasks, saved 38s",
    );
    expect(renderCache({ tasks: 2, cached: 0, savedMs: null })).toBe(
      "dalbo: from moon's cache, 0 of 2 tasks",
    );
  });
});

describe("render: runs", () => {
  it("renders each run, and what's wrong with it: unfinished, incomplete, results missing", () => {
    expect(renderRuns([])).toBe("dalbo: no runs yet; dalbo all records each run it begins");
    expect(renderRuns([run])).toBe(
      "2026-12-03T10:00:00.000Z  agent-a  abc1234  /repo\n    passed; cache 34 of 36, saved 38s",
    );
    const lines = renderRuns([
      {
        ...run,
        state: "unfinished",
        author: "agent-a",
        expected: null,
        complete: false,
        savedMs: null,
      },
      {
        ...run,
        state: "unable",
        error: "REPORT_MISSING",
        recorded: 1,
        cached: 0,
        missingResults: 2,
        complete: false,
      },
      { ...run, recorded: 30, complete: false },
      { ...run, state: "running" },
      { ...run, state: "aborted" },
    ]).split("\n");
    expect(lines[7]).toBe("    running now (pid 4242); cache 34 of 36, saved 38s");
    expect(lines[9]).toContain("aborted: pid 4242 is gone, and the run never ended");
    expect(lines[0]).toContain("  agent-a  ");
    expect(lines[1]).toBe(
      "    unfinished: on box, so whether it's still going can't be told from here; cache 34 of 36",
    );
    expect(lines[3]).toBe(
      "    unable (REPORT_MISSING), 1 of 36 task runs in the store, 2 checks left no result; cache 0 of 1",
    );
    expect(lines[5]).toContain("passed, 30 of 36 task runs in the store;");
  });
});

describe("render: exceptions and errors", () => {
  it("renders exceptions with their reasons", () => {
    expect(renderExceptions([])).toBe("dalbo: no exceptions");
    const name = packageNameSchema.parse("@x/p");
    expect(
      renderExceptions([
        {
          package: name,
          exception: { check: "coverage", files: ["a.ts", "b.ts"], why: "generated" },
        },
        { package: name, exception: { check: "css", why: "no styles" } },
      ]),
    ).toBe(
      "@x/p  coverage  a.ts, b.ts\n    why: generated\n@x/p  css  (whole check)\n    why: no styles",
    );
  });

  it("renders an error with its code", () => {
    expect(renderError({ code: "HISTORY_EMPTY", message: "none" })).toBe(
      "dalbo: HISTORY_EMPTY: none",
    );
  });
});

describe("render: smells", () => {
  const smell = {
    id: "s",
    author: null,
    taskRun: "r",
    file: "src/a.ts",
    rule: "eslint(complexity)",
    line: 12,
    column: 3,
    value: 11,
    message: "m",
  };

  it("renders each project's smells under its run, or says none were measured", () => {
    expect(renderSmells([])).toBe("dalbo: no smells measured yet; a lint run measures them");
    expect(
      renderSmells([
        {
          project: "p",
          at: "2026-12-03T10:00:00",
          commit: "abc1234def",
          smells: [smell, { ...smell, line: null, value: null }],
        },
      ]),
    ).toBe(
      "p (abc1234, 2026-12-03T10:00:00): 2 smells\n  eslint(complexity)  src/a.ts:12  11\n  eslint(complexity)  src/a.ts",
    );
  });
});
