import type { FilePath } from "dalbo-facts";
import { z } from "zod";
import { envValueSchema, type ToolArg, toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { NO_RELAY } from "#tests/helpers/realDalbo.ts";
import type { Ran } from "#tests/stress/judging/judged.contract.ts";
import type { Count } from "#tests/stress/judging/setting.ts";
import { bounded } from "#tests/stress/running/bounded.ts";
import { relayStarted } from "#tests/stress/running/relayed.ts";
import { copyOf } from "./copied.ts";

/** One try of a stress case: a store of its own, and the commands run in it (slice-031e). */

/** A command's words, as a step writes them. */
export type Typed = readonly z.input<typeof toolArgSchema>[];
/** What a killed writer is given besides, by each variable's name. */
const environmentSchema = z.record(toolSchema, envValueSchema);

/** Runs a command in one try's own store, as `--author` says. */
export type RunHere = (
  args: Typed,
  more?: Readonly<z.input<typeof environmentSchema>>,
) => Promise<Ran>;
export interface OneTry {
  readonly folder: FilePath;
  readonly run: RunHere;
  /** How many messages its relay was given; null where it has none. */
  readonly relayKept: () => Count | null;
  /** The most of its dalbos there were running at any moment. */
  readonly mostTogether: () => Count;
}

const argsOf = (args: Typed): readonly ToolArg[] => args.map((arg) => toolArgSchema.parse(arg));
type Relay = Parameters<typeof bounded>[2];
/** A command of the case's own beginning: it has to do what it says. */
export const done = async (folder: FilePath, args: Typed, relay: Relay): Promise<void> => {
  const ran = await bounded(folder, argsOf(args), relay, {});
  if (ran.exit !== 0) throw new Error(`${ran.typed}: ${ran.stdout}${ran.stderr}`);
};

/** What every try is made from: the store it's a copy of, and whether it has a relay of its own. */
interface From {
  readonly from: FilePath;
  readonly relayed: boolean;
}
/** One try, in a copy of its own: `store.pending.jsonl` is beside the store and not in it, so the whole workspace is copied. */
export const triedIn = async <T>(
  { from, relayed }: From,
  use: (one: OneTry) => Promise<T>,
): Promise<T> => {
  const folder = copyOf(from);
  const starting = relayed ? relayStarted() : null;
  const relay = await starting;
  const running = new Set<symbol>();
  const together: Count[] = [0];
  const run: RunHere = async (args, more) => {
    const mine = Symbol("a command");
    running.add(mine);
    together.push(running.size);
    const ran = await bounded(
      folder,
      argsOf(args),
      // `pages render` reads this store alone, and takes no relay.
      args[0] === "pages" ? null : (relay?.address ?? NO_RELAY),
      environmentSchema.parse(more ?? {}),
    );
    running.delete(mine);
    return ran;
  };
  try {
    return await use({
      folder,
      run,
      relayKept: () => relay?.kept() ?? null,
      mostTogether: () => Math.max(...together),
    });
  } finally {
    await relay?.stop();
  }
};
