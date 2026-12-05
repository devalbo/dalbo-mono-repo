import { describe, expect, it } from "vitest";
import { format } from "../../../src/checks/format.ts";
import { exitWith, fakeContext } from "../../helpers/fakeContext.ts";
import { pkgUnderCheck } from "./pkg.ts";

describe("format", () => {
  it("passes when oxfmt finds nothing to change", async () => {
    const fake = fakeContext();
    expect(await format.run(fake.ctx, pkgUnderCheck())).toEqual({
      status: "pass",
      counts: { unformatted: 0 },
      reports: [],
    });
    expect(fake.calls[0]?.args).toEqual([
      "--check",
      "--ignore-path",
      ".gitignore",
      "--ignore-path",
      ".oxfmtignore",
    ]);
  });

  it("counts the files oxfmt lists", async () => {
    const out =
      "Checking formatting...\n\nsrc/a.ts (3ms)\ndocs/b.md (12ms)\n\nFormat issues found in above 2 files.\nFinished in 7ms on 9 files using 14 threads.\n";
    const fake = fakeContext({ script: () => exitWith(1, out) });
    expect(await format.run(fake.ctx, pkgUnderCheck())).toMatchObject({
      status: "fail",
      counts: { unformatted: 2 },
    });
  });
});
