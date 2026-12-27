// mixed.mjs <root> <bin> <kind> <rounds>: each round one send and four plain reads at once, by one author; each run's exit, stderr, and whether its record was kept
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
const [root, bin, kind, rounds] = process.argv.slice(2);
const d = join(root, kind);
mkdirSync(join(d, "ws/records"), { recursive: true });
writeFileSync(join(d, "ws/pnpm-workspace.yaml"), "packages: []\n");
writeFileSync(join(d, "ws/package.json"), '{"name":"dalbo-mono-repo"}');
const run = (...args) =>
  new Promise((r) => {
    const p = spawn(process.execPath, [bin, ...args], {
      cwd: join(d, "ws"),
      env: {
        PATH: process.env.PATH,
        HOME: d,
        TEST_DALBO_STORE_DIR: join(d, "store"),
        DALBO_AUTHOR: "agent-a",
        DALBO_CLANKER: "agent-a",
      },
    });
    let o = "",
      e = "";
    p.stdout.on("data", (x) => (o += x));
    p.stderr.on("data", (x) => (e += x));
    p.on("exit", (c) => r({ c, o, e }));
  });
const i = await run(
  "init",
  "--store",
  kind,
  ...(kind === "sqlite" || kind === "evolu" ? [] : ["--root", join(d, "ws/records")]),
);
if (i.c) {
  console.log(i.o, i.e);
  process.exit(1);
}
const bad = {};
let sent = 0,
  reads = 0;
for (let n = 0; n < +rounds; n++) {
  const rs = await Promise.all([
    run("sliks", "tx", `m${n}`, "--to", "agent-b,agent-c"),
    run("sliks"),
    run("slices"),
    run("status"),
    run("sliks"),
  ]);
  sent += rs[0].c === 0;
  reads += 4;
  for (const r of rs)
    if (r.c || r.e) {
      const k = `exit ${r.c}: ${(r.e || r.o)
        .split("\n")
        .find((l) => /rror|dalbo:/.test(l))
        ?.slice(0, 150)}`;
      bad[k] = (bad[k] ?? 0) + 1;
    }
}
await run("sliks", "tx", "last", "--to", "agent-b");
const list = await run("sliks");
const u = await run("usage");
console.log(
  kind,
  "sent ok",
  sent,
  "of",
  rounds,
  "; listed",
  Array.from({ length: +rounds }, (_, n) => list.o.includes(`m${n}`)).filter(Boolean).length,
  "; not clean:",
  JSON.stringify(bad),
);
console.log(
  "records expected: sliks tx",
  +rounds + 1,
  " sliks",
  2 * rounds + 1,
  " slices",
  +rounds,
  " status",
  +rounds,
);
console.log(
  u.o
    .split("\n")
    .filter((l) => /^(sliks|slices|status|command)/.test(l))
    .join("\n"),
);
console.log("left:", readdirSync(d).join(" "));
