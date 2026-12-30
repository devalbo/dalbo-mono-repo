import { readFileSync } from "node:fs";
import { join } from "node:path";
import { commandFreeTextSchema, fileTextSchema } from "dalbo-facts";
import { generated } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { scrubbedRow } from "#src/recording/row.ts";
import { rowsIn } from "#src/recording/usage/pendingLines.ts";
import { SECRETS } from "#tests/helpers/across/secrets.ts";
import { aLine, pick } from "./leakLines.ts";

/**
 * A waiting row scrubbed as it's taken, and again by the next write to take it (slice-062e): the same row, so it has one id. Each scrub reads
 * the line afresh. Some lines leave an argument out, which is what a relay's value once went by (seen to fail at 4b79a59d, before its mend).
 */

const CASES = 2000;
const OLDER = fileTextSchema.parse(
  readFileSync(join(import.meta.dirname, "../../helpers/locks/pending/olderPending.jsonl"), "utf8"),
);

/** A row an older dalbo left waiting. */
const olderRow = () => {
  const [row] = rowsIn(OLDER);
  if (row === undefined) throw new Error("the older file has a row");
  return row.fact;
};

describe("a waiting row scrubbed twice", () => {
  it("is as it was once, whatever its line", () => {
    expect.hasAssertions();
    generated(CASES, (random) => {
      // Arrange
      const { given } = aLine(random, pick(random, SECRETS), () => random.below(2) === 0);
      const commandTyped = commandFreeTextSchema.parse(`dalbo ${given.join(" ")}`);

      // Act
      const once = scrubbedRow({ ...olderRow(), commandTyped, resolvedToCommand: commandTyped });

      // Assert
      expect(scrubbedRow(once), commandTyped).toStrictEqual(once);
    });
  });
});
