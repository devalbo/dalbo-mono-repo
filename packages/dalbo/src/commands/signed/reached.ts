import type { Joined } from "#src/adapters/recordingPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import { type FactTypeName, StoreLocked, type StoreLockedOf } from "dalbo-facts";
import { isForEveryCommand, LineUnreadableError, type OwnWrites } from "dalbo-store-interface";
import type { CommandError, CommandResult, Refused } from "#src/commands/result.ts";
import { NOTHING_JOINED } from "#src/commands/signing.ts";
import type { SignedAs, Writer } from "#src/commands/storeAccess.ts";
import { refusalOf } from "#src/commands/signed/storeRefusals.ts";
import { withWriting, writtenTo } from "./writingOf.ts";

/** How far a signed command has got, the run's rows it carries, and what's said of a throw by how far that was. */

/** How far a command has got, a step at a time: the run's rows it carries, its facts given to the store, and written. */
type Step<B> =
  | { readonly is: "held"; readonly joined: Joined; readonly found: B }
  | {
      readonly is: "given";
      readonly types: readonly FactTypeName[];
      readonly into: OwnWrites["stores"];
    }
  | { readonly is: "wrote" };
/** Its steps till now, each added as it's reached. */
export interface Reached<B> {
  readonly steps: () => readonly Step<B>[];
  readonly add: (step: Step<B>) => void;
}
export const reachedFrom = <B>(): Reached<B> => {
  const steps = new Set<Step<B>>();
  return {
    steps: () => [...steps],
    add: (step) => {
      steps.add(step);
    },
  };
};
type Held<B> = Extract<Step<B>, { readonly is: "held" }>;
export const heldIn = <B>(reached: Reached<B>): Held<B> | undefined =>
  reached.steps().find((step) => step.is === "held");
const givenIn = <B>(reached: Reached<B>) => reached.steps().find((step) => step.is === "given");
export const got = <B>(reached: Reached<B>, to: Exclude<Step<B>["is"], "held">): boolean =>
  reached.steps().some(({ is }) => is === to);

/** The run's own rows and its author's pending ones, set aside once there's something to write (slice-013a, Design 24). */
export const joinedFor = async (ctx: Context, writer: Writer): Promise<Joined> => {
  const { me, repoId } = writer;
  const joined = await ctx.recording?.joining({ me, repoId, lacks: writer.writesTo.lacks });
  return joined ?? NOTHING_JOINED;
};

/** What a refusal's said by: the command's own words for the lock not had, and what a suggested command takes. */
interface Refusing<B> extends SignedAs, Pick<Writer, "writeFailed"> {
  readonly command: { readonly heldOff?: (locked: StoreLockedOf, found: B) => CommandError };
}

/** What was thrown once the command had shown something, said as its refusal; null for anything else, to be thrown on. */
export const refusalAfter = <B>(
  thrown: Parameters<typeof refusalOf>[0],
  reached: Reached<B>,
  { command: { heldOff }, me, asMe, writeFailed }: Refusing<B>,
): Refused | null => {
  const held = heldIn(reached);
  if (thrown instanceof StoreLocked && held !== undefined && heldOff !== undefined)
    return { success: false, error: heldOff(thrown, held.found) };
  // Said for every command as it is elsewhere: a log's line gone bad, a lock held, a file not writable.
  const elsewhere = thrown instanceof LineUnreadableError || isForEveryCommand(thrown);
  const given = givenIn(reached);
  if (elsewhere || given === undefined) return null;
  return refusalOf(thrown, asMe, { me, types: given.types, writeFailed });
};

/**
 * `result` as it is, but a store's fault refused elsewhere once its rows were decided, as a log's line gone bad under the lock: that says
 * what was being written, and whether it was kept, which is so where the store failed only as it closed (slice-033d2, Design 2).
 */
export const sayingWhatWasWritten = <B, T>(
  result: CommandResult<T>,
  reached: Reached<B>,
): CommandResult<T> => {
  const given = givenIn(reached);
  if (result.success || given === undefined) return result;
  // said already, where the write itself was refused
  const { error } = result;
  if (error.fault === undefined || error.fault.writing !== null) return result;
  const has = got(reached, "wrote") ? "kept" : "not-kept";
  return withWriting(
    error,
    writtenTo(
      given.types,
      given.into.map((store) => ({ store, has })),
    ),
  );
};
