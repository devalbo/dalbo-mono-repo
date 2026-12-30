import { join } from "node:path";
import {
  agentSchema,
  type FilePath,
  JSONL_FS,
  relayAddressSchema,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { factsOver } from "#src/adapters/facts.ts";
import type { Facts, FactsApart } from "#src/adapters/folderPorts.ts";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import { type StoreConfig, storeConfigSchema } from "#src/facts/layout/config.ts";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { factsGiven, SAID_NOTHING } from "#shared-test/opening.ts";

/** Real stores opened in folders of their own, for the tests of `factsOver`. */

type Signal = "SIGINT" | "SIGTERM";

/** Something heard on a signal. */
type Listener = () => void;

/** A process the test signals: each listener hears its signal once. */
interface Stopper {
  readonly once: (signal: Signal, listener: Listener) => void;
  readonly emit: (signal: Signal) => void;
}

const stopper = (): Stopper => {
  const heard: Readonly<Record<Signal, Set<Listener>>> = { SIGINT: new Set(), SIGTERM: new Set() };
  return {
    once: (signal, listener) => {
      heard[signal].add(listener);
    },
    emit: (signal) => {
      for (const listener of heard[signal]) listener();
    },
  };
};

const freshFolder = (): StoreFolder =>
  storeFolderSchema.parse(join(tempFolder("dalbo-facts-"), "store"));

/** The facts a real dalbo opens, over a process nobody signals. */
const realFacts = (): FactsApart => factsOver(factsGiven({ stopper: stopper() }));

/** How the JSON store is opened, by an author; with another kind, how that one is. */
const JSON_CHOICE: Parameters<Facts["open"]>[1] = {
  kind: JSONL_FS,
  author: agentSchema.parse("agent-a"),
  relay: relayAddressSchema.parse(wsAt("localhost:9/")),
  held: null,
  stillCurrent: JUST_BUILT,
};

/** How the stores together are. */
const TOGETHER: Parameters<Facts["open"]>[1] = {
  ...JSON_CHOICE,
  kind: "parity",
  met: SAID_NOTHING,
};

/** The trio's config, its JSON store's root `root`. */
const trioAt = (root: FilePath): StoreConfig => {
  const config = configOf("trio", THIS_REPO, newest);
  return storeConfigSchema.parse({
    ...config,
    stores: config.stores.map((entry) =>
      entry.type === JSONL_FS ? { ...entry, config: { root } } : entry,
    ),
  });
};

export { freshFolder, JSON_CHOICE, realFacts, stopper, TOGETHER, trioAt };
