import type { Joined } from "#src/adapters/recordingPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import { StoreLocked, type StoreLockedOf } from "dalbo-facts";
import { StoreUnreadable } from "dalbo-store-json";
import { isForEveryCommand } from "dalbo-store-interface";
import type { CommandError, Refused } from "#src/commands/result.ts";
import { intoOf, NOTHING_JOINED } from "#src/commands/signing.ts";
import type { Writer, WriterStores } from "#src/commands/storeAccess.ts";
import { refusalOf } from "#src/commands/signed/storeRefusals.ts";

/** How far a signed command has got, the run's rows it carries, and what's said of a throw by how far that was. */

/** How far a command has got, a step at a time: the run's rows it carries, its facts given to the store, and written. */
type Step<B> =
  | { readonly is: "held"; readonly joined: Joined; readonly found: B }
  | { readonly is: "given" | "wrote" };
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
export const got = <B>(reached: Reached<B>, to: Exclude<Step<B>["is"], "held">): boolean =>
  reached.steps().some(({ is }) => is === to);

/** The run's own rows and its author's pending ones, set aside once there's something to write (slice-013a, Design 24). */
export const joinedFor = async (ctx: Context, writer: Writer): Promise<Joined> => {
  const { me, repoId, holds } = writer;
  const joined = await ctx.recording?.joining({ me, repoId, into: intoOf(writer), holds });
  return joined ?? NOTHING_JOINED;
};

/** What a refusal's said by: the command's own words for the lock not had, and what a suggested command takes. */
interface Refusing<B> extends Pick<Writer, "asMe" | keyof WriterStores> {
  readonly command: { readonly heldOff?: (locked: StoreLockedOf, found: B) => CommandError };
}

/** What was thrown once the command had shown something, said as its refusal; null for anything else, to be thrown on. */
export const refusalAfter = <B>(
  thrown: Parameters<typeof refusalOf>[0],
  reached: Reached<B>,
  { command: { heldOff }, asMe, ...stores }: Refusing<B>,
): Refused | null => {
  const held = heldIn(reached);
  if (thrown instanceof StoreLocked && held !== undefined && heldOff !== undefined)
    return { success: false, error: heldOff(thrown, held.found) };
  // Said for every command as it is elsewhere: a log's line gone bad, a lock held, a file not writable.
  const elsewhere = thrown instanceof StoreUnreadable || isForEveryCommand(thrown);
  return elsewhere || !got(reached, "given") ? null : refusalOf(thrown, asMe, intoOf(stores));
};
