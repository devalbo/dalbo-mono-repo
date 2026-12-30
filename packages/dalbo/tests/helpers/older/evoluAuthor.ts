// A second process for the Evolu bring-up's tests (slice-003a2c, step 6): makes the author's Evolu
// database in the folder given, with version 1's schema and one slice written, then says "ready"
// and exits. In a process of its own, as a version-1 dalbo made it: Evolu keeps the schema a
// database was first opened with in a process, so the test's own first open is the bring-up's.
// With `old` after the author, the database is an older dalbo's instead, holding the author's own
// old messages (slice-012c, R8); with `synced`, every author's, as a sync would have left it. The letters
// after either are the old messages it lacks (slice-062h).
import { appIn, evoluFolderSchema, openEvoluStore, writerOver, madeWhole } from "dalbo-store-evolu";
import { OLDER_TABLES } from "#src/adapters/node/kept/evoluIn.ts";
import { V1_EVOLU } from "./v1EvoluTables.ts";
import { OLD_FACTS } from "#src/facts/migrating/rewrite.ts";
import { relayAddressSchema, factOfSchema, agentSchema, realClock } from "dalbo-facts";
import { OLD_MESSAGES } from "./oldMessages.ts";
import { v1SliceFact } from "./v1Facts.ts";
import { wsAt } from "dalbo-facts/shared-test";
import { nodeProcesses } from "#src/adapters/node.ts";

const [rawFolder, rawAuthor, old, lacks = ""] = process.argv.slice(2);
const folder = evoluFolderSchema.parse(rawFolder);
const author = agentSchema.parse(rawAuthor);
const relay = relayAddressSchema.parse(wsAt("localhost:9/"));
if (old === "old" || old === "synced") {
  // Each row written as its own author's, as a sync brings another author's rows in.
  await madeWhole(OLDER_TABLES, { folder, author }, nodeProcesses.running);
  await using app = await appIn(OLDER_TABLES, folder, author);
  const fact = factOfSchema(OLD_FACTS);
  const held = OLD_MESSAGES.filter(({ id }) => !lacks.includes(id.slice(0, 1)));
  const rows = held.filter((row) => old === "synced" || row.author === author);
  for (const writer of new Set(rows.map((row) => agentSchema.parse(row.author)))) {
    const theirs = rows.filter((row) => row.author === writer);
    const ids = new Map(
      theirs.map(({ type, id, fields }) => [id, fact.parse({ type, ...fields })]),
    );
    await writerOver<typeof OLD_FACTS>(app.evolu, OLDER_TABLES, app.group, writer)(ids);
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
