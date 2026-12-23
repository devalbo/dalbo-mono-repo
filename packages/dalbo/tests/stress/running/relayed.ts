import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { relayFolderSchema, type RunningRelay, STORE_FILES } from "dalbo-facts";
import { startRelay } from "dalbo-store-evolu";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";

/** A relay of one try's own, and how many messages it was given (slice-031e). */
export interface TryRelay extends RunningRelay {
  /** Read from its own database, past Evolu: none means nothing was synced with it. */
  readonly kept: () => number;
}

const countSchema = z.object({ kept: z.number() });
const keptIn = (file: string): number => {
  using relay = new DatabaseSync(file, { readOnly: true });
  return countSchema.parse(relay.prepare("select count(*) as kept from evolu_message").get()).kept;
};

/** The last relay started: starting one changes the folder the process is in, and back, so each waits for the last. */
let lastStarted: Promise<unknown> = Promise.resolve();
export const relayStarted = async (): Promise<TryRelay> => {
  const folder = join(tempFolder("dalbo-stress-relay-"), STORE_FILES.relay);
  const started = lastStarted.then(() => startRelay(relayFolderSchema.parse(folder), 0));
  lastStarted = started.catch(() => null);
  const relay = await started;
  return { ...relay, kept: () => keptIn(join(folder, `${STORE_FILES.relay}.db`)) };
};
