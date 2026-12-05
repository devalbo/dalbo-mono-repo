import { describe, expect, it } from "vitest";
import { lint } from "../../../src/checks/lint.ts";
import { exitWith, fakeContext, ok } from "../../helpers/fakeContext.ts";
import { pkgUnderCheck } from "./pkg.ts";

const report = (diagnostics: readonly object[]): string =>
  JSON.stringify({ diagnostics, number_of_files: 1 });

describe("lint", () => {
  it("passes with no diagnostics, keeping oxlint's report", async () => {
    const fake = fakeContext({ script: () => ok(report([])) });
    expect(await lint.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "pass",
      counts: { errors: 0, warnings: 0, smells: 0 },
      reports: [".check/oxlint.json", ".check/smells.json"],
    });
    expect(fake.files.get("/repo/packages/p/.check/smells.json")).toBe(
      JSON.stringify({ diagnostics: [] }),
    );
    expect(fake.files.get("/repo/packages/p/.check/oxlint.json")).toBe(report([]));
    expect(fake.calls[0]?.args).toEqual([
      "--type-aware",
      "-c",
      "/repo/.oxlintrc.json",
      "--format",
      "json",
      ".",
    ]);
  });

  it("counts errors and warnings and shows each diagnostic", async () => {
    const diagnostics = [
      {
        severity: "error",
        filename: "src/a.ts",
        code: "typescript(no-explicit-any)",
        message: "Unexpected any",
      },
      { severity: "warning" },
    ];
    const fake = fakeContext({ script: () => exitWith(1, report(diagnostics)) });
    expect(await lint.run(fake.ctx, pkgUnderCheck())).toMatchObject({
      status: "fail",
      counts: { errors: 1, warnings: 1 },
    });
    expect(fake.printed).toEqual(["src/a.ts: typescript(no-explicit-any) Unexpected any", "?: ?"]);
  });
});

describe("lint: exceptions", () => {
  it("ignores the files a reasoned exception names", async () => {
    const fake = fakeContext({ script: () => ok(report([])) });
    await lint.run(
      fake.ctx,
      pkgUnderCheck([{ check: "lint", files: ["src/gen/**", "src/x.ts"], why: "generated" }]),
    );
    expect(fake.calls[0]?.args).toEqual(
      expect.arrayContaining(["--ignore-pattern", "src/gen/**", "--ignore-pattern", "src/x.ts"]),
    );
  });
});

describe("lint: smells", () => {
  const smelly = report([
    {
      severity: "warning",
      code: "eslint(complexity)",
      message: "function has a complexity of 11.",
    },
  ]);
  const withConfig = { "/repo/.oxlintrc.smells.json": "{}" };

  it("runs a smell pass with the repo's smell config, counting smells without failing", async () => {
    const fake = fakeContext({
      files: withConfig,
      script: (call) => ok(call.args[0] === "-c" ? smelly : report([])),
    });
    expect(await lint.run(fake.ctx, pkgUnderCheck())).toMatchObject({
      status: "pass",
      counts: { errors: 0, warnings: 0, smells: 1 },
    });
    expect(fake.calls[1]?.args).toEqual([
      "-c",
      "/repo/.oxlintrc.smells.json",
      "--format",
      "json",
      ".",
    ]);
    expect(fake.files.get("/repo/packages/p/.check/smells.json")).toBe(smelly);
  });

  it("counts no smells when oxlint finds no files to look at", async () => {
    const fake = fakeContext({
      files: withConfig,
      script: (call) => ok(call.args[0] === "-c" ? "No files found to lint." : report([])),
    });
    expect(await lint.run(fake.ctx, pkgUnderCheck())).toMatchObject({ counts: { smells: 0 } });
  });
});
