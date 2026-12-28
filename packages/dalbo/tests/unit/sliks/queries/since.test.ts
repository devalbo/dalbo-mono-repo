import { describe, expect, it } from "vitest";
import { KINDS, agentSchema } from "dalbo-facts";
import type { Kinds } from "dalbo-facts";
import type { z } from "zod";
import { type Ran, sinceOf } from "../../../../src/sliks/queries/since.ts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { ALBO1, at, RV1, VK7 } from "./sliksRows.ts";

/**
 * `sinceOf` (slice-012d, Design 6; POLL-10 as a unit): the `startedAt` of an agent's last look of
 * its own that succeeded; the mount says what was a look, and for whom.
 */

type Typed = z.input<Kinds["commandRan"]>;
type Minute = Parameters<typeof at>[0];
const ranTo = (
  commandOutcome: Typed["commandOutcome"],
  by: z.input<typeof agentSchema>,
  commandTyped: Typed["commandTyped"],
  minute: Minute,
): Ran => ({
  author: agentSchema.parse(by),
  ran: KINDS.commandRan.parse(
    rawRowOf("commandRan", {
      commandName: "poll",
      commandTyped,
      commandOutcome,
      startedAt: at(minute),
    }),
  ),
});
const ran = (by: z.input<typeof agentSchema>, typed: Typed["commandTyped"], minute: Minute): Ran =>
  ranTo("done", by, typed, minute);

/** `poll`'s looks as its parser would read them: `--self` or a name; a `--check`, or words it refuses, none. */
const polled: Parameters<typeof sinceOf>[2] = ({ author, ran: { commandTyped } }) => {
  const [command, ...words] = commandTyped.split(" ");
  if (command !== "poll" || words.length !== 1) return null;
  const [named] = words;
  if (named === "--self") return author;
  const parsed = agentSchema.safeParse(named);
  return parsed.success ? parsed.data : null;
};

describe("the agent's last look, its own, done (Design 6)", () => {
  it("is the startedAt of the latest, whatever order the runs come in", () => {
    // Arrange
    const runs = [ran("cl-vk7", "poll --self", 5), ran("cl-vk7", "poll cl-vk7", 2)];

    // Act, Assert
    expect(sinceOf(runs, VK7, polled)).toBe(at(5));
  });

  it("is none before any look", () => {
    // Act, Assert
    expect(sinceOf([], VK7, polled)).toBeNull();
  });

  it("never counts a run refused or failed (SINCE-01)", () => {
    // Arrange
    const runs = [
      ran("cl-vk7", "poll --self", 2),
      ranTo("refused", "cl-vk7", "poll --self", 4),
      ranTo("failed", "cl-vk7", "poll --self", 5),
    ];

    // Act, Assert
    expect(sinceOf(runs, VK7, polled)).toBe(at(2));
  });

  it("never counts a run naming another, nor another's run naming the agent (SINCE-02)", () => {
    // Arrange
    const runs = [
      ran("cl-vk7", "poll --self", 2),
      ran("cl-vk7", "poll cl-rv1", 4),
      ran("cl-albo1", "poll cl-vk7", 5),
    ];

    // Act, Assert
    expect(sinceOf(runs, VK7, polled)).toBe(at(2));
    expect(sinceOf(runs, RV1, polled)).toBeNull();
    expect(sinceOf(runs, ALBO1, polled)).toBeNull();
  });
});

describe("a run that isn't a look (POLL-10, R13b)", () => {
  it("never counts a --check, nor a run whose words don't parse, nor another command", () => {
    // Arrange
    const runs = [
      ran("cl-vk7", "poll --self", 2),
      ran("cl-vk7", "poll --check --self", 4),
      ran("cl-vk7", "poll --sefl", 5),
      ran("cl-vk7", "slices --self", 6),
    ];

    // Act, Assert
    expect(sinceOf(runs, VK7, polled)).toBe(at(2));
  });
});
