import { agentSchema, StoreWriteError } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import type { Context } from "#src/adapters/ports.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { type Started, startSlice } from "#src/commands/sliceStart.ts";
import { type SetDone, updateSlice } from "#src/commands/sliceSet.ts";
import {
  byIn,
  endOf,
  FOLDER,
  refusal,
  START,
  world,
  type World,
} from "#tests/helpers/git/startGit/bothWays.ts";
import type { Word } from "#tests/helpers/git/startGit/repo.ts";
import { id, IN_REPO, set, WRITE } from "#tests/helpers/sliceCommands.ts";
import { start } from "#tests/helpers/sliceStarting.ts";
import { shortNameSchema } from "#src/commands/planning/planLines.ts";

/** What's written by a start by `--in`, once its steps are done: by whom, when, and what if it can't be (slice-044, Designs 4, 5, 7 and 10). */

/** The world, with `meanwhile` done by somebody else as the install runs. */
const meanwhile = (at: World, act: () => Promise<CommandResult<SetDone | Started>>): World => {
  const { run } = at.ctx.processes;
  const processes: Context["processes"] = {
    ...at.ctx.processes,
    run: async (tool, ...rest) => {
      if (tool === "pnpm") await act();
      return run(tool, ...rest);
    },
  };
  return { ...at, ctx: { ...at.ctx, processes } };
};

/** The world, its store refusing every write after the first `taken`. */
const refusing = (at: World, ...taken: readonly "a write"[]): World => {
  const left = [...taken];
  const open: Context["facts"]["open"] = async (...asked) => {
    const store = await at.ctx.facts.open(...asked);
    const write: typeof store.write = (facts) => {
      if (left.length === 0)
        return Promise.reject(new StoreWriteError("sqlite", new Error("disk full"), []));
      left.pop();
      return store.write(facts);
    };
    return { ...store, write };
  };
  return { ...at, ctx: { ...at.ctx, facts: { ...at.ctx.facts, open } } };
};

/** Every fact in the store. */
const kept = ({ rows }: World) => [...rows.sqlite.values()].map(({ fact }) => fact);

describe("a start by --in, and others meanwhile", () => {
  it("keeps nobody waiting: another's write is taken while its install runs", async () => {
    // Arrange
    const at = await world({});
    const owner = agentSchema.parse("cl-rv1");

    // Act
    const result = await byIn(
      meanwhile(at, () =>
        updateSlice(at.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), owner })),
      ),
      START,
      {},
    );

    // Assert
    expect(kept(at)).toContainEqual(expect.objectContaining({ sliceOwner: owner }));
    expect(result).toMatchObject({ data: { is: "ran" } });
  });
});

describe("a start by --in, another getting in first", () => {
  it("is refused where another start of the slice got in, and leaves what it made", async () => {
    // Arrange
    const at = await world({});
    const short = shortNameSchema.parse("other");

    // Act
    const result = await byIn(
      meanwhile(at, () => startSlice(at.ctx, IN_REPO, WRITE, start({ ...START, short }))),
      START,
      {},
    );

    // Assert
    expect(refusal(result)?.code).toBe("SLICE_STARTED");
    expect(refusal(result)?.message).toContain(`what was made stays, in ${FOLDER}`);
    expect(endOf(at).folders).toHaveLength(2);
    expect(endOf(at).states).toHaveLength(1);
  });

  it("is refused where the slice was dropped meanwhile", async () => {
    // Arrange
    const at = await world({});

    // Act
    const result = await byIn(
      meanwhile(at, () =>
        updateSlice(at.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "dropped" })),
      ),
      START,
      {},
    );

    // Assert
    expect(refusal(result)?.code).toBe("SLICE_MOVE_INVALID");
  });
});

describe("a start by --in, the store refusing", () => {
  it.each<readonly [Word, readonly "a write"[]]>([
    ["its first row", []],
    ["building", ["a write"]],
  ])("says so at %s, and run again ends the same", async (_at, taken) => {
    // Arrange
    const whole = await world({});
    const at = await world({});
    await byIn(whole, START, {});

    // Act
    const by = await byIn(refusing(at, ...taken), START, {});
    const refused = refusal(by);
    const again = await byIn(at, START, {});

    // Assert
    expect(refused?.code).toBe("STORE_WRITE_FAILED");
    expect(refused?.message).toContain("run this again as typed");
    expect(again.success).toBe(true);
    expect(endOf(at)).toStrictEqual(endOf(whole));
  });

  it("says the step it stopped at too, where that couldn't be kept", async () => {
    // Arrange
    const at = await world({});
    at.git.failAt("pnpm");

    // Act
    const by = await byIn(refusing(at), START, {});
    const refused = refusal(by);

    // Assert
    expect(refused?.message).toContain("it stopped at install: stopped here");
  });
});

describe("a start by --in, its steps kept", () => {
  it("keeps each step's line, and how each ended, as a block's run", async () => {
    // Arrange
    const whole = await world({});
    const stopped = await world({});
    stopped.git.failAt("git", "switch");

    // Act
    await byIn(whole, START, {});
    await byIn(stopped, START, {});

    // Assert
    expect(kept(whole)).toContainEqual(
      expect.objectContaining({ type: "runEnded", runOutcome: "every-stage-passed" }),
    );
    expect(kept(whole).filter(({ type }) => type === "runStageReached")).toHaveLength(14);
    const run = kept(whole).find((fact) => fact.type === "runStarted");
    expect(run?.runKind).toBe("command-block");
    expect(run?.targetsTyped).toMatch(/^"slice start slice-001" -- .*pnpm install --offline/u);
    expect(kept(stopped)).toContainEqual(
      expect.objectContaining({ runOutcome: "failed-at-a-stage", failedAtStage: "line-4" }),
    );
  });
});

describe("a start by --in, and the workspace's install", () => {
  it("runs no install where none is set", async () => {
    // Arrange
    const at = await world({});

    // Act
    const result = await byIn(at, START, { install: null });

    // Assert
    expect(result.success).toBe(true);
    expect(at.git.ran.filter(([program]) => program === "pnpm")).toStrictEqual([]);
    expect(endOf(at).steps).toHaveLength(3);
  });

  it("gives the install its variables", async () => {
    // Arrange
    const at = await world({});
    const run = vi.fn<Context["processes"]["run"]>((...asked) => at.git.processes.run(...asked));

    // Act
    await byIn({ ...at, ctx: { ...at.ctx, processes: { ...at.ctx.processes, run } } }, START, {});

    // Assert
    const installs = run.mock.calls.filter(([tool]) => tool === "pnpm");
    expect(installs.map((asked) => asked.at(4))).toStrictEqual([{ CI: "true" }]);
  });
});
