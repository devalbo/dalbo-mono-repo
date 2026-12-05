import { describe, expect, it } from "vitest";
import { typecheck } from "../../../src/checks/typecheck.ts";
import { exitWith, fakeContext, ok } from "../../helpers/fakeContext.ts";
import { pkgUnderCheck } from "./pkg.ts";

describe("typecheck", () => {
  it("passes a clean package with plain tsc", async () => {
    const fake = fakeContext();
    expect(await typecheck.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "pass",
      counts: { errors: 0 },
      reports: [],
    });
    expect(fake.calls.map((c) => c.tool)).toEqual(["tsc"]);
    expect(fake.calls[0]?.args).not.toContain("--runExternalCode");
  });

  it("counts tsc's errors", async () => {
    const fake = fakeContext({
      script: () => exitWith(2, "a.ts(1,1): error TS2322: x\nb.ts(2,2): error TS7006: y\n"),
    });
    expect(await typecheck.run(fake.ctx, pkgUnderCheck())).toMatchObject({
      status: "fail",
      counts: { errors: 2 },
    });
  });

  it("syncs an Astro app's types first and lets the content mapper run", async () => {
    for (const config of ["astro.config.ts", "astro.config.mjs"]) {
      const fake = fakeContext({ files: { [`/repo/packages/p/${config}`]: "" } });
      expect((await typecheck.run(fake.ctx, pkgUnderCheck())).status).toBe("pass");
      expect(fake.calls.map((c) => c.tool)).toEqual(["astro", "tsc"]);
      expect(fake.calls[1]?.args).toContain("--runExternalCode");
    }
  });

  it("fails without running tsc when astro sync fails", async () => {
    const fake = fakeContext({
      files: { "/repo/packages/p/astro.config.ts": "" },
      script: (call) => (call.tool === "astro" ? exitWith(1, "", "bad config") : ok()),
    });
    expect(await typecheck.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "fail",
      counts: { errors: 1 },
      reports: [],
    });
    expect(fake.calls.map((c) => c.tool)).toEqual(["astro"]);
  });
});
