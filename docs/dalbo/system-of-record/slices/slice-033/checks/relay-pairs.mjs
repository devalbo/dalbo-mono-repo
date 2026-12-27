// node relay-pairs.mjs <packages/dalbo> <scratch> <relay|none> <rounds>: each round another author writes a row, then one author runs two commands at once
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const [pkg, scratch, mode, rounds] = process.argv.slice(2);
const here = import.meta.dirname;
const folder = mkdtempSync(join(scratch, `${mode}-`));
mkdirSync(join(folder, "dalbo-db-evolu"));
let relay = "ws://localhost:9/",
  server = null;
if (mode === "relay") {
  const at = join(folder, "dalbo-db-relay");
  mkdirSync(at);
  server = spawn(process.execPath, [join(here, "relay-pairs-relay.mjs"), pkg, at]);
  relay = await new Promise((r, no) => {
    let said = "";
    server.stdout.on("data", (d) => {
      said += d;
      const a = /ws:\/\/localhost:\d+\//.exec(said);
      if (a) r(a[0]);
    });
    server.stderr.on("data", (d) => console.log("relay:", String(d).slice(0, 200)));
    server.once("exit", () => no(new Error("the relay stopped")));
  });
}
const one = (author, n, at) =>
  new Promise((r) => {
    const p = spawn(
      process.execPath,
      [join(here, "relay-pairs-one.mjs"), pkg, folder, author, relay, n, String(at)],
      { cwd: pkg },
    );
    let s = "";
    p.stdout.on("data", (d) => (s += d));
    p.stderr.on("data", (d) => (s += d));
    p.on("close", () => r(s.trim().slice(0, 260)));
  });
console.log("first:", await one("cl-a", "a0", 0), "|", await one("cl-b", "b0", 0));
const tally = {};
let okRows = 1;
for (let i = 1; i <= Number(rounds); i++) {
  await one("cl-b", `b${i}`, 0);
  const at = Date.now() + 450;
  for (const o of await Promise.all([one("cl-a", `a${i}x`, at), one("cl-a", `a${i}y`, at)])) {
    tally[o] = (tally[o] ?? 0) + 1;
    if (o === "ok") okRows++;
  }
}
const { openEvoluReader } = await import(join(pkg, "src/facts/evoluReader.ts"));
const { DALBO_EVOLU } = await import(join(pkg, "src/facts/evoluStore.ts"));
const s = await openEvoluReader(DALBO_EVOLU, {
  folder: join(folder, "dalbo-db-evolu"),
  author: "cl-a",
});
const rows = await s.list("sliceAdded");
const mine = rows.filter((r) => r.author === "cl-a").length;
console.log(
  `${mode}, ${rounds} rounds:`,
  JSON.stringify(tally, null, 1),
  `| cl-a's rows said ok ${okRows}, kept ${mine}; cl-b's in cl-a's database ${rows.length - mine}`,
);
if (server) {
  server.removeAllListeners("exit");
  server.kill();
}
process.exit(0);
