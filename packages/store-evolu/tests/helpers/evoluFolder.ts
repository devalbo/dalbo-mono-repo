import { type EvoluFolder, evoluFolderSchema } from "#src/node/files.ts";
import {
  type RelayAddress,
  type Running,
  STORE_FILES,
  agentSchema,
  relayFolderSchema,
} from "dalbo-facts";
import { join } from "node:path";
import { onTestFinished } from "vitest";
import { startRelay } from "#src/node/evoluRelay.ts";
import { tempFolder } from "dalbo-vitest-preset";

/** Evolu's folder for one test, and what a store in it is opened with. */

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");

/** Where it goes, nothing there yet: in a folder of its own that goes when the test ends. */
const freshFolder = (): EvoluFolder =>
  evoluFolderSchema.parse(join(tempFolder("dalbo-evolu-"), STORE_FILES.evolu));

/** Every maker of a folder still runs: none is taken over here (`madeWhole.test.ts` has those). */
const running: Running = () => Promise.resolve(true);

/** A relay running for this test, stopped when it ends; its address. */
const relayRunning = async (): Promise<RelayAddress> => {
  const folder = relayFolderSchema.parse(join(tempFolder("dalbo-relay-"), STORE_FILES.relay));
  const relay = await startRelay(folder, 0);
  onTestFinished(() => relay.stop());
  return relay.address;
};

export { AGENT_A, AGENT_B, freshFolder, running, relayRunning };
