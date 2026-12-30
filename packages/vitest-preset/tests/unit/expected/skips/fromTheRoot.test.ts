import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { runOver } from "#tests/unit/writtenOff/planted.ts";

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** A real run of every package's tests from a repo's root, which is judged as each package's own is (slice-040b; cl-vk7's second finding). */

const config = join(import.meta.dirname, "root.config.ts");
const ITS_CONFIG =
  'export default { test: { name: "unit", globals: true, include: ["tests/*.test.ts"] } };\n';

/** The run over one package, `planted`, whose tests are these. */
const ranOver = (source: ReturnType<typeof join>) =>
  runOver(
    {},
    {
      config,
      beside: {
        "package.json": '{ "type": "module" }',
        "packages/planted/vitest.config.ts": ITS_CONFIG,
        "packages/planted/tests/a.test.ts": `it("runs", () => {});\n${source}`,
      },
    },
  );

describe("a run of every package's tests, from the root", () => {
  it("passes where each does what it's expected to", () => {
    // Act
    const { status, said } = ranOver("");

    // Assert
    expect(status, said).toBe(0);
    expect(said).toContain("Tests  1 passed (1)");
  });

  it.each([
    [
      "skips itself",
      'it("a", (c) => { c.skip(); });',
      "planted: tests/a.test.ts > a: it skipped itself, and nothing beside it says so",
    ],
    ["is skipped with no tag", 'it.skip("a", () => {});', "a: skipped with no tag that says why"],
    [
      "is expected to fail",
      'it.fails("a", () => { throw new Error("a"); });',
      "No test may be expected to fail",
    ],
  ])("fails, naming the one that %s", (_name, source, named) => {
    // Act
    const { status, said } = ranOver(source);

    // Assert
    expect(status, said).toBe(1);
    expect(said).toContain(named);
  });
});
