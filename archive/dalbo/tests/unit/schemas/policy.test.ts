import { describe, expect, it } from "vitest";
import { DEFAULT_COVERAGE_MINIMUM, packageManifestSchema } from "../../../src/schemas/policy.ts";

describe("packageManifestSchema", () => {
  it("defaults a package with no check key to no exceptions and the full coverage minimum", () => {
    const manifest = packageManifestSchema.parse({ name: "@x/p", version: "1.0.0" });
    expect(manifest.check).toEqual({ except: [], coverageMinimum: DEFAULT_COVERAGE_MINIMUM });
  });

  it("accepts an exception that says why", () => {
    const manifest = packageManifestSchema.parse({
      name: "@x/p",
      check: { except: [{ check: "coverage", files: ["src/a.ts"], why: "generated" }] },
    });
    expect(manifest.check.except).toHaveLength(1);
  });

  it("refuses an exception with no why, or a blank one", () => {
    for (const why of [undefined, "   "]) {
      const parsed = packageManifestSchema.safeParse({
        name: "@x/p",
        check: { except: [{ check: "lint", why }] },
      });
      expect(parsed.success).toBe(false);
    }
  });

  it("refuses an unknown check name and an unknown policy key", () => {
    expect(
      packageManifestSchema.safeParse({
        name: "@x/p",
        check: { except: [{ check: "nope", why: "x" }] },
      }).success,
    ).toBe(false);
    expect(packageManifestSchema.safeParse({ name: "@x/p", check: { exept: [] } }).success).toBe(
      false,
    );
  });

  it("refuses a package with no name", () => {
    expect(packageManifestSchema.safeParse({ check: {} }).success).toBe(false);
  });
});
