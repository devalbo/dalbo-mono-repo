import { describe, expect, it } from "vitest";
import { css } from "../../../src/checks/css.ts";
import { type Fake, exitWith, fakeContext } from "../../helpers/fakeContext.ts";
import { pkgUnderCheck } from "./pkg.ts";

const REPORT = "/repo/packages/p/.check/stylelint.json";

describe("css", () => {
  it("passes with no stylesheets, leaving an empty report", async () => {
    const fake = fakeContext();
    expect(await css.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "pass",
      counts: { errors: 0, warnings: 0 },
      reports: [".check/stylelint.json"],
    });
    expect(fake.files.get(REPORT)).toBe("[]");
    expect(fake.calls[0]?.args).toEqual([
      "src/**/*.{css,astro}",
      "--config",
      "/repo/.stylelintrc.json",
      "--allow-empty-input",
      "--formatter",
      "json",
      "--output-file",
      ".check/stylelint.json",
    ]);
  });
});

describe("css: findings", () => {
  it("counts and prints errors and warnings from stylelint's report", async () => {
    const report = JSON.stringify([
      {
        source: "/p/a.css",
        warnings: [{ severity: "error", line: 2, column: 3, text: "Unknown property" }],
      },
      { warnings: [{ severity: "warning" }] },
      { warnings: [] },
    ]);
    // stylelint overwrites the empty report the check seeded
    const fake: Fake = fakeContext({
      script: () => {
        fake.files.set(REPORT, report);
        return exitWith(2);
      },
    });
    expect(await css.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "fail",
      counts: { errors: 1, warnings: 1 },
      reports: [".check/stylelint.json"],
    });
    expect(fake.printed).toEqual(["/p/a.css:2:3 Unknown property", "?:?:? warning"]);
  });

  it("shows stylelint's own output when it dies before reporting", async () => {
    const fake = fakeContext({ script: () => exitWith(78, "", "Invalid config\n") });
    expect(await css.run(fake.ctx, pkgUnderCheck())).toMatchObject({
      status: "fail",
      counts: { errors: 0, warnings: 0 },
    });
    expect(fake.printed).toEqual(["Invalid config"]);
  });
});
