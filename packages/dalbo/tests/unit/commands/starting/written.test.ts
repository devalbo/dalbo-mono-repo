import { StoreWriteError } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { Context } from "#src/adapters/ports.ts";
import { startSlice } from "#src/commands/sliceStart.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import {
  byIn,
  endOf,
  FOLDER,
  START,
  world,
  type World,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { plainError } from "#tests/helpers/plainError.ts";
import { id, IN_REPO, set, WRITE } from "#tests/helpers/sliceCommands.ts";
import { start } from "#tests/helpers/sliceStarting.ts";
import { shortNameSchema } from "#src/commands/planFile.ts";
import { agentSchema } from "dalbo-facts";

/** What's written by a start by `--in`, once its steps are done: by whom, when, and what if it can't be (slice-044, Designs 4, 5, 7 and 10). */

/** The world, with `meanwhile` done by somebody else as the install runs. */
const meanwhile = (at: World, act: () => Promise<unknown>): World => {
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
const refusing = (at: World, taken: Parameters<Array<unknown>["slice"]>[0] = 0): World => {
  const left = Array.from({ length: taken });
  const open: Context["facts"]["open"] = async (...asked) => {
    const store = await at.ctx.facts.open(...asked);
    const exclusive: typeof store.exclusive = (body) => {
      if (left.length === 0) return Promise.reject(new StoreWriteError("sqlite", "disk full"));
      left.pop();
      return store.exclusive(body);
    };
    return { ...store, exclusive };
  };
  return { ...at, ctx: { ...at.ctx, facts: { ...at.ctx.facts, open } } };
};

const refusal = (result: Awaited<ReturnType<typeof byIn>>) =>
  result.success ? null : plainError(result.error);

describe("a start by --in, and others meanwhile", () => {
  it("keeps nobody waiting: another's write is taken while its install runs", async () => {
    // Arrange
    const at = await world();
    const owner = agentSchema.parse("cl-rv1");
    const writes: unknown[] = [];

    // Act
    const result = await byIn(
      meanwhile(at, async () => {
        const wrote = await updateSlice(
          at.ctx,
          IN_REPO,
          WRITE,
          set({ slice: id("slice-001"), owner }),
        );
        writes.push(wrote.success);
      }),
    );

    // Assert
    expect(writes).toEqual([true]);
    expect(result).toMatchObject({ data: { is: "ran" } });
  });

  it("is refused where another start of the slice got in, and leaves what it made", async () => {
    // Arrange
    const at = await world();
    const short = shortNameSchema.parse("other");

    // Act
    const result = await byIn(
      meanwhile(at, () => startSlice(at.ctx, IN_REPO, WRITE, start({ ...START, short }))),
    );

    // Assert
    expect(refusal(result)?.code).toBe("SLICE_STARTED");
    expect(refusal(result)?.message).toContain(`what was made stays, in ${FOLDER}`);
    expect(endOf(at).folders).toHaveLength(2);
    expect(endOf(at).states).toHaveLength(1);
  });

  it("is refused where the slice was dropped meanwhile", async () => {
    // Arrange
    const at = await world();

    // Act
    const result = await byIn(
      meanwhile(at, () =>
        updateSlice(at.ctx, IN_REPO, WRITE, set({ slice: id("slice-001"), state: "dropped" })),
      ),
    );

    // Assert
    expect(refusal(result)?.code).toBe("SLICE_MOVE_INVALID");
  });
});

describe("a start by --in, the store refusing", () => {
  it.each([
    ["its first row", 0],
    ["building", 1],
  ])("says so at %s, and run again ends the same", async (_at, taken) => {
    // Arrange
    const [whole, at] = [await world(), await world()];
    await byIn(whole);

    // Act
    const refused = refusal(await byIn(refusing(at, taken)));
    const again = await byIn(at);

    // Assert
    expect(refused?.code).toBe("STORE_WRITE_FAILED");
    expect(refused?.message).toContain("run this again as typed");
    expect(again.success).toBe(true);
    expect(endOf(at)).toEqual(endOf(whole));
  });

  it("says the step it stopped at too, where that couldn't be kept", async () => {
    // Arrange
    const at = await world();
    at.git.failAt("pnpm");

    // Act
    const refused = refusal(await byIn(refusing(at)));

    // Assert
    expect(refused?.message).toContain("it stopped at install: stopped here");
  });
});

describe("a start by --in, its steps kept", () => {
  it("keeps each step's line, and how each ended, as a block's run", async () => {
    // Arrange
    const [whole, stopped] = [await world(), await world()];
    stopped.git.failAt("git", "switch");

    // Act
    await byIn(whole);
    await byIn(stopped);

    // Assert
    const kept = (at: World) => [...at.rows.sqlite.values()].map(({ fact }) => fact);
    expect(kept(whole)).toContainEqual(
      expect.objectContaining({ type: "runEnded", runOutcome: "every-stage-passed" }),
    );
    expect(kept(whole).filter(({ type }) => type === "runStageReached")).toHaveLength(14);
    expect(kept(whole)).toContainEqual(
      expect.objectContaining({
        runKind: "command-block",
        targetsTyped: expect.stringMatching(
          /^"slice start slice-001" -- .*pnpm install --offline/u,
        ),
      }),
    );
    expect(kept(stopped)).toContainEqual(
      expect.objectContaining({ runOutcome: "failed-at-a-stage", failedAtStage: "line-4" }),
    );
  });
});
