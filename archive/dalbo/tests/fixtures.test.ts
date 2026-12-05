import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { nodeContext } from "../src/adapters/node.ts";
import { runCheck } from "../src/commands/runCheck.ts";
import type { CheckName } from "../src/schemas/names.ts";

/** One fixture package per check, built to fail it: `tests/fixtures/<check>/<case>/`. */
interface MustFail {
  readonly check: CheckName;
  readonly fixture: string;
  readonly counts: Readonly<Record<string, number>>;
}

const MUST_FAIL: readonly MustFail[] = [
  { check: "typecheck", fixture: "type-error", counts: { errors: 1 } },
  { check: "lint", fixture: "finding", counts: { errors: 1, warnings: 0, smells: 0 } },
  { check: "format", fixture: "unformatted", counts: { unformatted: 1 } },
  { check: "css", fixture: "unknown-property", counts: { errors: 1, warnings: 0 } },
  { check: "coverage", fixture: "untested-branch", counts: { branches: 50 } },
];

const FIXTURES = join(import.meta.dirname, "fixtures");

/** The real tools against the real fixtures: a check that can't fail them checks nothing. */
describe("every check fails its fixture", () => {
  const ctx = { ...nodeContext(process.env), print: (): void => undefined };
  it.each(MUST_FAIL)("$check fails $fixture", { timeout: 60_000 }, async (mustFail) => {
    const dir = join(FIXTURES, mustFail.check, mustFail.fixture);
    expect(await runCheck(ctx, { dir, check: mustFail.check })).toMatchObject({
      success: true,
      data: { status: "fail", counts: mustFail.counts },
    });
  });
});
