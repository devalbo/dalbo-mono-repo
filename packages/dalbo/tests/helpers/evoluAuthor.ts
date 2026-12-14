// A second process for the Evolu bring-up's test (slice-003a2c, step 6): makes the author's Evolu
// database in the folder given, with version 1's schema and one slice written, then says "ready"
// and exits. In a process of its own, as a version-1 dalbo made it: Evolu keeps the schema a
// database was first opened with in a process, so the test's own first open is the bring-up's.
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../../src/facts/evoluStore.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { sliceFact } from "./sliceFacts.ts";

const [folder, author] = process.argv.slice(2);
const store = await openEvoluStore(DALBO_EVOLU, {
  folder: evoluFolderSchema.parse(folder),
  author: agentSchema.parse(author),
  relay: relayAddressSchema.parse("ws://localhost:9/"),
});
await store.write([sliceFact()]);
await store.close();
process.stdout.write("ready\n");
