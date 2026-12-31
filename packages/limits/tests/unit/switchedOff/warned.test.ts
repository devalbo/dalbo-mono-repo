import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { linted } from "./linted.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** OFF-05 (slice-040), the lint's half: what would switch it off without a comment, in the repo's own config. */

const FAULT = "export const a = 1;\ndebugger;\n";

describe("a rule in the repo's lint", () => {
  it("passes a file it has nothing against, so what fails below is the rule", () => {
    // Act
    const { status, said } = linted({ "a.ts": FAULT }, "off");

    // Assert
    expect(status, said).toBe(0);
  });

  it.each<"error" | "warn">(["error", "warn"])("fails its file at %s", (level) => {
    // Act
    const { status, said } = linted({ "a.ts": FAULT }, level);

    // Assert
    expect(said).toContain("no-debugger");
    expect(status, said).toBe(1);
  });
});

describe("a folder in a package, named as one the lint skips at the root", () => {
  it.each(["docs", "ideas", "legacy"])("is linted: %s", (folder) => {
    // Act
    const { status, said } = linted(
      {
        "src/a.ts": "export const a = 1;\n",
        [`tests/unit/${folder}/a.ts`]: FAULT,
        [`${folder}/a.ts`]: FAULT,
      },
      "error",
    );

    // Assert
    expect(status, said).toBe(1);
    expect(said).toContain(`tests/unit/${folder}/a.ts:2`);
    expect(said).toMatch(new RegExp(`(?<!/)\\b${folder}/a\\.ts:2`, "u"));
  });

  it.each(["dist", "coverage"])("isn't where a tool makes it: %s", (folder) => {
    // Act
    const { status, said } = linted(
      {
        "src/a.ts": "export const a = 1;\n",
        [`${folder}/a.ts`]: FAULT,
      },
      "error",
    );

    // Assert
    expect(status, said).toBe(0);
  });
});
