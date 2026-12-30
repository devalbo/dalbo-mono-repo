import type { HeldStore } from "dalbo-facts";
import { atVersion, broughtUp, type UnderAll } from "#src/commands/store/migrating/under.ts";
import type { StoreConfig } from "#src/facts/layout/config.ts";
import type { RunDoes } from "#src/facts/migrating/workedOut/broughtInOrder.ts";
import type { Stands } from "./allStand.ts";
import type { Steps } from "./steps.ts";

/** The folder's config as a run of `facts migrate` writes it, a store's version at a time (slice-062h, Design 3). */

export interface Versions extends Pick<RunDoes, "version"> {
  /** Before anything else: an old file put back is behind its config, so a stop from here leaves what every stop leaves (slice-062, Design 5). Nothing where none is. */
  readonly putBack: () => Promise<void>;
}

const isAhead = ({ bringUp }: Stands): boolean => bringUp !== null && bringUp.configFirst !== null;

export const versionsBy = (under: UnderAll, all: readonly Stands[], steps: Steps): Versions => {
  const { ctx, where, set } = under;
  const first = all.reduce(
    (config, { entry, bringUp }) => atVersion(config, entry, bringUp?.configFirst ?? undefined),
    set,
  );
  const done = new Set<HeldStore>();
  const writes = (config: StoreConfig): Promise<void> =>
    steps.doing("the config", () => ctx.facts.writeConfig(where.folder, config));
  return {
    putBack: () => (all.some((each) => isAhead(each)) ? writes(first) : Promise.resolve()),
    version: (store) => {
      done.add(store);
      const at = all.filter(({ entry }) => done.has(entry.type));
      return writes(at.reduce((config, { entry }) => broughtUp(config, entry, under), first));
    },
  };
};
