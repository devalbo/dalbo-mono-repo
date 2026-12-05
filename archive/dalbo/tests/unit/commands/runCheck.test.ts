import { describe, expect, it } from "vitest";
import { runCheck } from "../../../src/commands/runCheck.ts";
import { checkResultSchema } from "../../../src/schemas/result.ts";
import { exitWith, fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";

const DIR = "/repo/packages/p";
const RESULT = `${DIR}/.check/typecheck.json`;

describe("runCheck", () => {
  it("runs the check, times it, and writes the result file", async () => {
    const fake = fakeContext({ files: workspaceFiles(), clock: [1000, 1250.4] });
    const result = await runCheck(fake.ctx, { dir: DIR, check: "typecheck" });
    const expected = {
      check: "typecheck",
      package: "@x/p",
      status: "pass",
      durationMs: 250,
      counts: { errors: 0 },
      exceptionsApplied: [],
      reports: [],
    };
    expect(result).toEqual({ success: true, data: expected });
    expect(checkResultSchema.parse(JSON.parse(fake.files.get(RESULT) ?? ""))).toEqual(expected);
  });

  it("records a failing check as a result, not an error", async () => {
    const fake = fakeContext({
      files: workspaceFiles(),
      script: () => exitWith(2, "a.ts: error TS1: x"),
    });
    expect(await runCheck(fake.ctx, { dir: DIR, check: "typecheck" })).toMatchObject({
      success: true,
      data: { status: "fail" },
    });
  });
});

describe("runCheck: exceptions", () => {
  it("skips a check the package excepts whole, and says why in the result", async () => {
    const exception = { check: "css", why: "no stylesheets: a CLI" };
    const fake = fakeContext({
      files: workspaceFiles({ name: "@x/p", check: { except: [exception] } }),
    });
    const result = await runCheck(fake.ctx, { dir: DIR, check: "css" });
    expect(result).toMatchObject({
      success: true,
      data: { status: "skipped", counts: {}, exceptionsApplied: [exception] },
    });
    expect(fake.calls).toEqual([]);
  });

  it("passes file exceptions to a check that takes them, and lists them as applied", async () => {
    const exception = { check: "lint", files: ["src/gen.ts"], why: "generated" };
    const fake = fakeContext({
      files: workspaceFiles({
        name: "@x/p",
        check: { except: [exception, { check: "coverage", why: "other check" }] },
      }),
      script: () => exitWith(0, JSON.stringify({ diagnostics: [] })),
    });
    const result = await runCheck(fake.ctx, { dir: DIR, check: "lint" });
    expect(result).toMatchObject({ success: true, data: { exceptionsApplied: [exception] } });
    expect(fake.calls[0]?.args).toContain("src/gen.ts");
  });
});

describe("runCheck: refusals", () => {
  it("refuses a file exception on a check that can only be excepted whole", async () => {
    const fake = fakeContext({
      files: workspaceFiles({
        name: "@x/p",
        check: { except: [{ check: "typecheck", files: ["a.ts"], why: "x" }] },
      }),
    });
    expect(await runCheck(fake.ctx, { dir: DIR, check: "typecheck" })).toMatchObject({
      success: false,
      error: { code: "MANIFEST_INVALID" },
    });
  });

  it("reports a missing workspace and a bad manifest", async () => {
    expect(await runCheck(fakeContext().ctx, { dir: "/nowhere", check: "lint" })).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
    const bad = fakeContext({ files: { ...workspaceFiles(), [`${DIR}/package.json`]: "{" } });
    expect(await runCheck(bad.ctx, { dir: DIR, check: "lint" })).toMatchObject({
      success: false,
      error: { code: "MANIFEST_INVALID" },
    });
  });
});
