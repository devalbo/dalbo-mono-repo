import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { fileTextSchema } from "dalbo-facts";
import { mergeBodyRefusal } from "../../../src/commits/mergeMessage.ts";

/**
 * A merge's message, as the commit-msg hook judges it while a merge is in progress (slice-029,
 * Design 2; devalbo: "Refuse any merge body"): its subject alone, as any commit's, and git's
 * `# Conflicts:` lines are a body here, as git keeps them under `--no-edit` though commitlint reads
 * them as comments.
 */

const refused = (message: z.input<typeof fileTextSchema>) =>
  mergeBodyRefusal(fileTextSchema.parse(message));

describe("a merge's message", () => {
  it("takes a subject alone, with or without its newline", () => {
    // Act, Assert
    expect(refused("merge: the halves into the reconciliation\n")).toBeNull();
    expect(refused("merge: the halves into the reconciliation")).toBeNull();
    expect(refused("merge: the halves\n\n   \n")).toBeNull();
  });

  it("refuses git's conflict lines, kept as --no-edit keeps them", () => {
    // Act, Assert
    expect(refused("merge: the halves\n\n# Conflicts:\n#\tpackages/dalbo/src/x.ts\n")).toBe(
      'a message committed in a merge, cherry-pick or revert is its subject alone, and 2 lines follow it (git keeps "#" lines when it\'s committed without an editor): commit it with -m "<subject>"',
    );
  });

  it("refuses a body of words, as any commit's", () => {
    // Act, Assert
    expect(refused("merge: the halves\n\nwhy we merged them\n")).toBe(
      'a message committed in a merge, cherry-pick or revert is its subject alone, and 1 line follows it (git keeps "#" lines when it\'s committed without an editor): commit it with -m "<subject>"',
    );
  });
});
