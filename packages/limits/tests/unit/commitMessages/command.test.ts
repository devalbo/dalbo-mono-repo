import { shownWords } from "dalbo-brands";
import { commitSchema } from "dalbo-facts";
import { messageFreeTextSchema, VersionControlFailedError } from "dalbo-version-control";
import { describe, expect, it, vi } from "vitest";
import { commitMessagesRun, USAGE } from "#src/commitMessages/command.ts";
import type { AsksCommits } from "#src/commitMessages/commitMessages.contract.ts";
import type { Words } from "#tests/helpers/written.ts";

/** commit-messages over version control stood in (slice-023g): which commits it reads, and when it can't say. Nothing is started. */

const at = (letter: Words) => commitSchema.parse(letter.repeat(40));
const [MAIN, HEAD, ORIGIN] = [at("a"), at("b"), at("c")];
const BROKE = "the history couldn't be read";
const fails = () => Promise.reject(new VersionControlFailedError(shownWords(BROKE)));
const said = (commit: typeof HEAD, message: Words) => ({
  commit,
  message: messageFreeTextSchema.parse(message),
});

/** A branch two commits ahead of `main`; `changed` lays other answers over. */
const asking = (changed: Partial<AsksCommits>): AsksCommits => ({
  isWhole: () => Promise.resolve(true),
  at: () => Promise.resolve(HEAD),
  headOf: () => Promise.resolve(MAIN),
  sharedHeadOf: () => Promise.resolve(ORIGIN),
  said: () => Promise.resolve([said(HEAD, "fix: a\n"), said(ORIGIN, "plan: b\n")]),
  ...changed,
});
const run = (changed?: Partial<AsksCommits>) => commitMessagesRun([], asking(changed ?? {}));
const judged = (passed: boolean, ...lines: readonly Words[]) => ({
  kind: "judged",
  report: {
    exit: passed ? 0 : 1,
    lines,
    counts: passed ? [] : [{ of: "more-than-a-subject", in: ".", many: 1, needsApproval: false }],
  },
});
const READ_NONE =
  "commit-messages ✓: none to read: HEAD has no commit that main hasn't, or on main, origin/main";
const ON_MAIN: Partial<AsksCommits> = { at: () => Promise.resolve(MAIN) };

describe("commit-messages, what it reads", () => {
  it("reads the commits HEAD has and main hasn't, asked of the root it's given", async () => {
    // Arrange
    const asks = asking({});
    const [between, main] = [vi.spyOn(asks, "said"), vi.spyOn(asks, "headOf")];

    // Act
    const found = await commitMessagesRun(["packages/one"], asks);

    // Assert
    expect(found).toStrictEqual(judged(true, "commit-messages ✓: 2 read, each one line"));
    expect(between).toHaveBeenCalledExactlyOnceWith("packages/one", MAIN, HEAD);
    expect(main).toHaveBeenCalledExactlyOnceWith("packages/one", "main");
  });

  it("keeps a message whole, blank lines and all", async () => {
    // Act
    const found = await run({ said: () => Promise.resolve([said(HEAD, "fix: a\n\nwhy\n")]) });

    // Assert
    expect(found).toStrictEqual(
      judged(
        false,
        '✗ bbbbbbbb "fix: a" has more than its subject:',
        "    why",
        "commit-messages ✗: 1 refused of 1 read: a message is one line, with no body and no trailer",
      ),
    );
  });
});

describe("commit-messages, on main itself", () => {
  it("reads what the shared main hasn't", async () => {
    // Arrange
    const asks = asking({ ...ON_MAIN, said: () => Promise.resolve([said(MAIN, "fix: here")]) });
    const [between, shared] = [vi.spyOn(asks, "said"), vi.spyOn(asks, "sharedHeadOf")];

    // Act
    const found = await commitMessagesRun([], asks);

    // Assert
    expect(found).toStrictEqual(judged(true, "commit-messages ✓: 1 read, each one line"));
    expect(between).toHaveBeenCalledExactlyOnceWith(".", ORIGIN, MAIN);
    expect(shared).toHaveBeenCalledExactlyOnceWith(".", "main");
  });

  it.each<readonly [what: Words, changed: Partial<AsksCommits>]>([
    ["no shared main", { sharedHeadOf: () => Promise.resolve(null), said: fails }],
    ["all of it shared", { said: () => Promise.resolve([]) }],
  ])("reads none with %s", async (_what, changed) => {
    // Act
    const found = await run({ ...ON_MAIN, ...changed });

    // Assert
    expect(found).toStrictEqual(judged(true, READ_NONE));
  });
});

const unable: readonly (readonly [what: Words, changed: Partial<AsksCommits>, why: Words])[] = [
  [
    "a clone without its history",
    { isWhole: () => Promise.resolve(false) },
    "this clone hasn't its whole history: git fetch --unshallow",
  ],
  [
    "no main",
    { headOf: () => Promise.resolve(null) },
    "there's no branch main here to compare with",
  ],
  ["whether it's whole not told", { isWhole: fails }, BROKE],
  ["no commit yet, or no repo", { at: fails }, BROKE],
  ["main not told of", { headOf: fails }, BROKE],
  ["the shared main not told of", { ...ON_MAIN, sharedHeadOf: fails }, BROKE],
  ["the messages not told", { said: fails }, BROKE],
];

describe("commit-messages, when version control can't say", () => {
  it.each(unable)("never passes: %s", async (_what, changed, why) => {
    // Act
    const found = await run(changed);

    // Assert
    expect(found).toStrictEqual({
      kind: "unable",
      why: `commit-messages: couldn't look: ${why}`,
    });
  });

  it("refuses a second root", async () => {
    // Act
    const found = await commitMessagesRun(["a", "b"], asking({}));

    // Assert
    expect(found).toStrictEqual({ kind: "unable", why: USAGE });
  });

  it("lets a fault of our own through, as no answer of version control's", async () => {
    // Arrange
    const ours = new TypeError("a fault of ours");

    // Act
    const found = run({ at: () => Promise.reject(ours) });

    // Assert
    await expect(found).rejects.toBe(ours);
  });
});
