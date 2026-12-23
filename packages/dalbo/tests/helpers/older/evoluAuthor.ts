// A second process for the Evolu bring-up's tests (slice-003a2c, step 6): makes the author's Evolu
// database in the folder given, with version 1's schema and one slice written, then says "ready"
// and exits. In a process of its own, as a version-1 dalbo made it: Evolu keeps the schema a
// database was first opened with in a process, so the test's own first open is the bring-up's.
// With `old` after the author, the database is an older dalbo's instead, holding the author's own
// old messages (slice-012c, R8); with `synced`, every author's, as a sync would have left it.
import { appIn } from "../../../src/facts/evolu/app.ts";
import { evoluFolderSchema, openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { writerOver } from "../../../src/facts/evolu/evoluWriter.ts";
import { OLD_EVOLU } from "../../../src/facts/migrating/readOld.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import { factOfSchema } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { V1_EVOLU } from "../../../src/facts/v1/stores.ts";
import { OLD_MESSAGES } from "./oldMessages.ts";
import { v1SliceFact } from "./v1Facts.ts";
import { wsAt } from "../parts.ts";
import { nodeProcesses } from "../../../src/adapters/node.ts";
import { madeWhole } from "../../../src/facts/evolu/madeWhole.ts";
import { realClock } from "../../../src/facts/basics/clock.ts";

const [rawFolder, rawAuthor, old] = process.argv.slice(2);
const folder = evoluFolderSchema.parse(rawFolder);
const author = agentSchema.parse(rawAuthor);
const relay = relayAddressSchema.parse(wsAt("localhost:9/"));
if (old === "old" || old === "synced") {
  // Each row written as its own author's, as a sync brings another author's rows in.
  await madeWhole(OLD_EVOLU.tables, { folder, author }, nodeProcesses.running);
  await using app = await appIn(OLD_EVOLU.tables, folder, author);
  const fact = factOfSchema(OLD_EVOLU.facts);
  const rows = OLD_MESSAGES.filter((row) => old === "synced" || row.author === author);
  for (const writer of new Set(rows.map((row) => agentSchema.parse(row.author)))) {
    const theirs = rows.filter((row) => row.author === writer);
    const ids = new Map(
      theirs.map(({ type, id, fields }) => [id, fact.parse({ type, ...fields })]),
    );
    await writerOver<typeof OLD_EVOLU.facts>(app.evolu, OLD_EVOLU.tables, app.group, writer)(ids);
  }
} else {
  const store = await openEvoluStore(V1_EVOLU, {
    folder,
    author,
    relay,
    clock: realClock,
    running: nodeProcesses.running,
  });
  await store.write([v1SliceFact()]);
  await store[Symbol.asyncDispose]();
}
process.stdout.write("ready\n");
