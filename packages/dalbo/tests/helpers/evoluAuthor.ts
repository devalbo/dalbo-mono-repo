// A second process for the Evolu bring-up's test (slice-003a2c, step 6): makes the author's Evolu
// database in the folder given, with version 1's schema and one slice written, then says "ready"
// and exits. In a process of its own, as a version-1 dalbo made it: Evolu keeps the schema a
// database was first opened with in a process, so the test's own first open is the bring-up's.
import { evoluFolderSchema, openEvoluStore } from "../../src/facts/evoluStore.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { V1_EVOLU } from "../../src/facts/v1/stores.ts";
import { v1SliceFact } from "./v1Facts.ts";
import { wsAt } from "./parts.ts";

const [folder, author] = process.argv.slice(2);
const store = await openEvoluStore(V1_EVOLU, {
  folder: evoluFolderSchema.parse(folder),
  author: agentSchema.parse(author),
  relay: relayAddressSchema.parse(wsAt("localhost:9/")),
});
await store.write([v1SliceFact()]);
await store.close();
process.stdout.write("ready\n");
