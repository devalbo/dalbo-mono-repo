import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import {
  type FilePath,
  filePathSchema,
  relayFolderSchema,
  type RunningRelay,
  STORE_FILES,
} from "dalbo-facts";
import { startRelay } from "dalbo-store-evolu";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import { type Count, countSchema } from "#tests/stress/judging/setting.ts";

/** A relay of one try's own, and how many messages it was given (slice-031e). */
export interface TryRelay extends RunningRelay {
  /** Read from its own database, past Evolu: none means nothing was synced with it. */
  readonly kept: () => Count;
}

const keptSchema = z.object({ kept: countSchema });
const keptIn = (file: FilePath): Count => {
  using relay = new DatabaseSync(file, { readOnly: true });
  return keptSchema.parse(relay.prepare("select count(*) as kept from evolu_message").get()).kept;
};

/** Each relay's start, settled however it went: starting one changes the folder the process is in, and back, so each waits for the last. */
const starts: Promise<void>[] = [];
export const relayStarted = async (): Promise<TryRelay> => {
  const folder = join(tempFolder("dalbo-stress-relay-"), STORE_FILES.relay);
  const last = starts.at(-1) ?? Promise.resolve();
  const started = last.then(() => startRelay(relayFolderSchema.parse(folder), 0));
  const settled = async (): Promise<void> => {
    await Promise.allSettled([started]);
  };
  starts.push(settled());
  const relay = await started;
  return {
    ...relay,
    kept: () => keptIn(filePathSchema.parse(join(folder, `${STORE_FILES.relay}.db`))),
  };
};
