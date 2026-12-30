import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import type { EvoluFolder } from "#src/node/files.ts";
import { NO_RELAY, sliceAddedFact, steppedClock } from "dalbo-facts/shared-test";
import { agentSchema, factIdSchema } from "dalbo-facts";
import { freshFolder, running } from "./evoluFolder.ts";

/** An author's Evolu database with one slice in it, as an older run of dalbo left it. */

const VK7 = agentSchema.parse("cl-vk7");
const NEW = factIdSchema.parse(`${"B".repeat(21)}A`);

/** What a store of cl-vk7's is opened with, but its folder. */
const as = { author: VK7, relay: NO_RELAY, clock: steppedClock(0), running };

/** The author's database made, with one slice in it, and closed; the folder it's in. */
const oneSlice = async (): Promise<EvoluFolder> => {
  const folder = freshFolder();
  const store = await openEvoluStore(DALBO_EVOLU, { ...as, folder });
  await store.write([sliceAddedFact({})]);
  await store[Symbol.asyncDispose]();
  return folder;
};

export { VK7, NEW, as, oneSlice };
