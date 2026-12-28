// cl-rv1, 2026-12-22: reading agent-b's Evolu database when its file is there and empty. Copied to packages/dalbo/tests/helpers/ in a
// scratch copy; run with: write <x/dalbo-db-evolu>; empty the .db file; read <the same>. The reader makes the tables in it.
import { readdirSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../../src/facts/evoluStore.ts";
import { evoluFileOf, openEvoluReader, evoluAuthorsIn } from "../../src/facts/evoluReader.ts";
import { relayAddressSchema } from "../../src/facts/relayAddress.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { sliceAddedFact } from "./sliceFacts.ts";
import { wsAt } from "./parts.ts";
const [how, raw] = process.argv.slice(2);
const folder = evoluFolderSchema.parse(raw);
const B = agentSchema.parse("agent-b");
const relay = relayAddressSchema.parse(wsAt("localhost:9/"));
if (how === "write") {
  const s = await openEvoluStore(DALBO_EVOLU, { folder, author: B, relay });
  await s.write([sliceAddedFact()]);
  await s.close();
  process.exit(0);
}
if (how === "read") {
  console.log("authors", await evoluAuthorsIn(folder));
  const f = await evoluFileOf(folder, B);
  const before = statSync(f!).size;
  try {
    const r = await openEvoluReader(DALBO_EVOLU, { folder, author: B });
    const rows = await Promise.race([
      r.list("sliceAdded"),
      new Promise((x) => setTimeout(() => x("NO ANSWER in 5 s"), 5000)),
    ]);
    console.log("rows", Array.isArray(rows) ? rows.length : rows);
    await Promise.race([r.close(), new Promise((x) => setTimeout(x, 1000))]);
  } catch (e) {
    console.log("threw", String(e).slice(0, 200));
  }
  console.log("file bytes", before, "->", statSync(f!).size);
  process.exit(0);
}
