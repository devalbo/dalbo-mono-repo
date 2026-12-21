import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { envValueSchema } from "../../../../src/adapters/ports.ts";
import {
  HOOK_POLL,
  hookDecision,
  hookInputSchema,
  type PollRan,
} from "../../../../src/poll/hook.ts";

/**
 * The poll hook (slice-012d, Design 7, R13b; POLL-08 and POLL-08c): the session's own `/dalbo poll`
 * blocked with `poll`'s lines at 0; let through at 1 and 2, and for a session without both variables.
 */

const VK7 = envValueSchema.parse("cl-vk7");
const SESSION = { clanker: VK7, author: VK7 };
const IDLE = "--self is cl-vk7, from DALBO_CLANKER\nnothing new for cl-vk7 since cl-rv1/1\n";

/** A `poll` that gives `code` and `stdout`, keeping the words it was run with. */
const pollGiving = (code: number | null, stdout = IDLE) => {
  const ran: (readonly string[])[] = [];
  const poll = (words: readonly string[]): Promise<PollRan> => {
    ran.push(words);
    return Promise.resolve({ code, stdout: shownWords(stdout) });
  };
  return { ran, poll };
};

const prompt = (typed: string) => hookInputSchema.parse({ prompt: typed, session_id: "s" });

const BLOCK = {
  decision: "block",
  reason: "--self is cl-vk7, from DALBO_CLANKER\nnothing new for cl-vk7 since cl-rv1/1",
  hookSpecificOutput: { hookEventName: "UserPromptSubmit", suppressOriginalPrompt: true },
};

describe("the poll hook at poll's 0 (POLL-08)", () => {
  it.each(["/dalbo poll --self", "/dalbo poll cl-vk7", "  /dalbo  poll --self \n"])(
    "%j: blocked with poll's lines, poll run as --self --exit-code --check",
    async (typed) => {
      const { ran, poll } = pollGiving(0);
      expect(await hookDecision(prompt(typed), SESSION, poll)).toEqual(BLOCK);
      expect(ran).toEqual([["poll", "--self", "--exit-code", "--check"]]);
      expect(HOOK_POLL).toEqual(["poll", "--self", "--exit-code", "--check"]);
    },
  );

  it("typed as ping: its line, then that it's poll's old name", async () => {
    const { poll } = pollGiving(0);
    expect(await hookDecision(prompt("/dalbo ping --self"), SESSION, poll)).toEqual({
      ...BLOCK,
      reason: `${BLOCK.reason}\nping is poll's old name, being retired`,
    });
  });
});

describe("the poll hook lets the prompt through (POLL-08)", () => {
  it.each([1, 2, null])("poll's %s: nothing printed", async (code) => {
    expect(await hookDecision(prompt("/dalbo poll --self"), SESSION, pollGiving(code).poll)).toBe(
      null,
    );
  });

  it.each([
    "/dalbo poll",
    "/dalbo poll cl-rv1",
    "/dalbo poll --self --exit-code",
    "/dalbo pong --self",
    "dalbo poll --self",
    "please poll",
    "",
  ])("%j: not the session's own poll, poll never run", async (typed) => {
    const { ran, poll } = pollGiving(0);
    expect(await hookDecision(prompt(typed), SESSION, poll)).toBe(null);
    expect(ran).toEqual([]);
  });

  it("no DALBO_CLANKER: poll never run", async () => {
    const { ran, poll } = pollGiving(0);
    const session = { clanker: null, author: VK7 };
    expect(await hookDecision(prompt("/dalbo poll --self"), session, poll)).toBe(null);
    expect(ran).toEqual([]);
  });

  it("no DALBO_AUTHOR (POLL-08c, answer 30): poll never run", async () => {
    const { ran, poll } = pollGiving(0);
    const session = { clanker: VK7, author: null };
    expect(await hookDecision(prompt("/dalbo poll --self"), session, poll)).toBe(null);
    expect(ran).toEqual([]);
  });
});
