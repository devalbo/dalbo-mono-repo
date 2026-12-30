import { shownWords } from "dalbo-brands";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { envValueSchema } from "#src/adapters/ports.ts";
import { hookDecision, hookPoll, hookInputSchema, type PollRan } from "#src/poll/hook.ts";

/**
 * The poll hook (slice-012d, Design 7, R13b; POLL-08 and POLL-08c): the session's own `/dalbo poll`
 * blocked with `poll`'s lines at 0; let through otherwise. Each time it fires, its line (slice-012f,
 * answer 80); silent for any other prompt and for a session without `DALBO_CLANKER`.
 */

const VK7 = envValueSchema.parse("cl-vk7");
const SESSION = { clanker: VK7, author: VK7 };
const IDLE = "--self is cl-vk7, from DALBO_CLANKER\nnothing new for cl-vk7 since cl-rv1/1\n";

/** A `poll` that gives `code` and `stdout`, keeping the words it was run with. */
const pollSaying = (stdout: Parameters<typeof shownWords>[0], code: PollRan["code"]) => {
  const poll = vi.fn<Parameters<typeof hookDecision>[2]>(() =>
    Promise.resolve({ code, stdout: shownWords(stdout) }),
  );
  return { ran: () => poll.mock.calls.flat(), poll };
};
const pollGiving = (code: PollRan["code"]) => pollSaying(IDLE, code);

const prompt = (typed: z.input<typeof hookInputSchema>["prompt"]) =>
  hookInputSchema.parse({ prompt: typed, session_id: "s" });

const FIRED = "poll hook fired: nothing to do, answered without the model";

const BLOCK = {
  decision: "block",
  reason: `${FIRED}\n--self is cl-vk7, from DALBO_CLANKER\nnothing new for cl-vk7 since cl-rv1/1`,
  hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
};

describe("the poll hook at poll's 0 (POLL-08)", () => {
  it.each(["/dalbo poll --self", "  /dalbo  poll --self \n"])(
    "%j: blocked with the hook's line, then poll's, poll run as --self --exit-code --check",
    async (typed) => {
      // Arrange
      const { ran, poll } = pollGiving(0);

      // Act, Assert
      await expect(hookDecision(prompt(typed), SESSION, poll)).resolves.toStrictEqual(BLOCK);
      expect(ran()).toStrictEqual([["poll", "--self", "--exit-code", "--check"]]);
    },
  );

  it("by name: poll run by name, its lines as they are, nothing dropped (HOOK-06)", async () => {
    // Arrange
    const { ran, poll } = pollSaying("nothing new for cl-vk7 since cl-rv1/1\n", 0);

    // Act, Assert
    const decision = await hookDecision(prompt("/dalbo poll cl-vk7"), SESSION, poll);
    expect(decision).toStrictEqual({
      ...BLOCK,
      reason: `${FIRED}\nnothing new for cl-vk7 since cl-rv1/1`,
    });
    expect(ran()).toStrictEqual([["poll", "cl-vk7", "--exit-code", "--check"]]);
    expect(hookPoll("cl-vk7")).toStrictEqual(["poll", "cl-vk7", "--exit-code", "--check"]);
  });
});

describe("the poll hook by poll's old name (POLL-08)", () => {
  it("ping by name: run by name, then that it's poll's old name", async () => {
    // Arrange
    const { ran, poll } = pollSaying("nothing new for cl-vk7 since cl-rv1/1\n", 0);

    // Act, Assert
    const decision = await hookDecision(prompt("/dalbo ping cl-vk7"), SESSION, poll);
    expect(decision).toStrictEqual({
      ...BLOCK,
      reason: `${FIRED}\nnothing new for cl-vk7 since cl-rv1/1\nping is poll's old name, being retired`,
    });
    expect(ran()).toStrictEqual([["poll", "cl-vk7", "--exit-code", "--check"]]);
  });

  it("typed as ping: its line, then that it's poll's old name", async () => {
    // Arrange
    const { poll } = pollGiving(0);

    // Act, Assert
    const decision = await hookDecision(prompt("/dalbo ping --self"), SESSION, poll);
    expect(decision).toStrictEqual({
      ...BLOCK,
      reason: `${BLOCK.reason}\nping is poll's old name, being retired`,
    });
  });
});

describe("the poll hook lets the prompt through (POLL-08)", () => {
  it.each([
    [1, "poll hook fired: something to do, passed to cl-vk7"],
    [2, "poll hook fired: poll was refused, passed to cl-vk7"],
    [70, "poll hook fired: poll was refused, passed to cl-vk7"],
    [null, "poll hook fired: poll didn't end in time, passed to cl-vk7"],
  ])("poll's %s: the hook's line alone, no decision (answer 80)", async (code, line) => {
    // Arrange
    const { poll } = pollGiving(code);

    // Act, Assert
    await expect(hookDecision(prompt("/dalbo poll --self"), SESSION, poll)).resolves.toStrictEqual({
      systemMessage: line,
    });
  });

  it.each([
    "/dalbo poll",
    "/dalbo poll cl-rv1",
    "/dalbo poll --self --exit-code",
    "/dalbo pong --self",
    "dalbo poll --self",
    "please poll",
    "",
  ])("%j: not the session's own poll, silent, poll never run", async (typed) => {
    // Arrange
    const { ran, poll } = pollGiving(0);

    // Act, Assert
    await expect(hookDecision(prompt(typed), SESSION, poll)).resolves.toBeNull();
    expect(ran()).toStrictEqual([]);
  });
});

describe("the poll hook with no agent or author (POLL-08)", () => {
  it("no DALBO_CLANKER: silent, poll never run", async () => {
    // Arrange
    const { ran, poll } = pollGiving(0);
    const session = { clanker: null, author: VK7 };

    // Act, Assert
    await expect(hookDecision(prompt("/dalbo poll --self"), session, poll)).resolves.toBeNull();
    expect(ran()).toStrictEqual([]);
  });

  it("no DALBO_AUTHOR (POLL-08c, answer 30): poll never run, and the line says why", async () => {
    // Arrange
    const { ran, poll } = pollGiving(0);
    const session = { clanker: VK7, author: null };

    // Act, Assert
    await expect(hookDecision(prompt("/dalbo poll --self"), session, poll)).resolves.toStrictEqual({
      systemMessage: "poll hook fired: DALBO_AUTHOR is unset, passed to cl-vk7",
    });
    expect(ran()).toStrictEqual([]);
  });

  it("another prompt with no DALBO_AUTHOR: silent", async () => {
    // Arrange
    const session = { clanker: VK7, author: null };

    // Act, Assert
    await expect(
      hookDecision(prompt("please poll"), session, pollGiving(0).poll),
    ).resolves.toBeNull();
  });
});
