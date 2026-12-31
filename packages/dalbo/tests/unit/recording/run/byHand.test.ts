import { object } from "@optique/core";
import { describe, expect, it } from "vitest";
import { agentSchema, commandNameSchema, repoIdSchema } from "dalbo-facts";
import { refuse } from "#src/cli/args.ts";
import { cliWordSchema, usageSchema } from "#src/cli/words.ts";
import type { Ran } from "#src/recording/row.ts";
import { runRecorded } from "#src/recording/run.ts";
import { workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { IN_REPO, workspace } from "#tests/helpers/sliceCommands.ts";
import { pendingIn } from "#tests/unit/recording/pendingRows.ts";

/** A command run by hand, through `runRecorded` alone: no options, none of the four. */
const TRY_IT: Ran = {
  name: commandNameSchema.parse("try it"),
  options: object({}),
  read: true,
  words: ["try", "it"].map((word) => cliWordSchema.parse(word)),
  usage: usageSchema.parse("usage"),
  why: null,
  program: "dalbo",
  inRun: null,
};

/** What a command's own body is given. */
type Inside = Parameters<Parameters<typeof runRecorded>[4]>[0];

/** What the run's recording joins to one write of its command, settled as written. */
const joinedBy = async (ctx: Inside) => {
  const joining = await ctx.recording?.joining({
    me: agentSchema.parse("devalbo"),
    repoId: repoIdSchema.parse("0123456789ab"),
    lacks: [],
  });
  await joining?.settle(true);
  return joining;
};
type Joining = Awaited<ReturnType<typeof joinedBy>>;

describe("a run called by hand: its writes, and a throw", () => {
  it("carries its own row in its first write alone", async () => {
    // Arrange
    const fake = workspace({});
    const carried: Joining[] = [];

    // Act
    await runRecorded(
      fake.ctx,
      IN_REPO,
      TRY_IT,
      {},
      async (ctx) => {
        const joined = await joinedBy(ctx);
        const again = await joinedBy(ctx);
        carried.push(joined, again);
        return 0;
      },
      refuse,
    );

    // Assert
    expect(carried.map((joining) => joining?.facts.length)).toStrictEqual([1, 0]);
    expect(pendingIn(fake)).toStrictEqual([]);
  });

  it("keeps a throw as failed, and passes it on", async () => {
    // Arrange
    const fake = workspace({ files: workspaceFiles("dalbo-mono-repo") });

    // Act, Assert
    await expect(
      runRecorded(fake.ctx, IN_REPO, TRY_IT, {}, () => Promise.reject(new Error("broke")), refuse),
    ).rejects.toThrow("broke");
    expect(pendingIn(fake)).toMatchObject([
      {
        fact: {
          commandName: "try it",
          commandOutcome: "failed",
          resolvedToCommand: "dalbo try it",
        },
      },
    ]);
  });
});
