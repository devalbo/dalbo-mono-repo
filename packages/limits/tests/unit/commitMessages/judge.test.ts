import { commitSchema } from "dalbo-facts";
import { messageFreeTextSchema } from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import { messagesJudged } from "#src/commitMessages/judge.ts";
import type { Words } from "#tests/helpers/written.ts";

/** commit-messages' judging (slice-023g): a message is one line. */

const of = (...messages: readonly Words[]) =>
  messagesJudged(
    messages.map((message, index) => ({
      commit: commitSchema.parse(String(index + 1).repeat(40)),
      message: messageFreeTextSchema.parse(message),
    })),
  );

describe("messagesJudged, passing", () => {
  it("passes messages of one line, whatever blank lines follow, and says how many it read", () => {
    // Act, Assert
    expect(of("plan: approved\n", "fix: a\n\n\n", "step 1: b")).toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["commit-messages ✓: 3 read, each one line"],
    });
  });

  it("passes with none to read, and says so", () => {
    // Act, Assert
    expect(of()).toStrictEqual({
      exit: 0,
      counts: [],
      lines: [
        "commit-messages ✓: none to read: HEAD has no commit that main hasn't, or on main, origin/main",
      ],
    });
  });
});

const refused: readonly (readonly [what: Words, message: Words, follows: readonly Words[]])[] = [
  ["a body", "fix: a\n\nand why\n", ["    and why"]],
  ["a line straight after the subject", "fix: a\nand why\n", ["    and why"]],
  ["a trailer", "fix: a\n\nReviewed-by: b\n", ["    Reviewed-by: b"]],
  ["a merge's conflicts", "fix: a\n\n# Conflicts:\n#\tb.ts\n", ["    # Conflicts:", "    #\tb.ts"]],
  ["a body after a lone carriage return", "fix: a\r\rand why", ["    and why"]],
];

describe("messagesJudged, refusing", () => {
  it.each(refused)("refuses %s, naming the commit, its subject and what follows", (...row) => {
    // Arrange
    const [, message, follows] = row;

    // Act, Assert
    expect(of("plan: approved", message)).toStrictEqual({
      exit: 1,
      counts: [{ of: "more-than-a-subject", in: ".", many: 1, needsApproval: false }],
      lines: [
        '✗ 22222222 "fix: a" has more than its subject:',
        ...follows,
        "commit-messages ✗: 1 refused of 2 read: a message is one line, with no body and no trailer",
      ],
    });
  });

  it.each(["", "\n", " \n\t\n"])("refuses an empty message, %j", (message) => {
    // Act, Assert
    expect(of(message)).toStrictEqual({
      exit: 1,
      counts: [{ of: "no-subject", in: ".", many: 1, needsApproval: false }],
      lines: [
        "✗ 11111111 has an empty message",
        "commit-messages ✗: 1 refused of 1 read: a message is one line, with no body and no trailer",
      ],
    });
  });
});
