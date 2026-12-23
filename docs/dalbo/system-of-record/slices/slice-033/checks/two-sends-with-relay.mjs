// TRIAL_LOCK=1 PAIRS=24 DALBO_RELAY=ws://localhost:<port>/ node two-sends-with-relay.mjs <scratch folder> <dalbo bin> <evolu|trio> <known|new>, a `dalbo relay` of a scratch store running (cl-albo1, 2026-12-22). TRIAL_LOCK is the prototype alone.
// at once by one author, 12 pairs, and what was kept. Chance, not a check that fails every time.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [root, bin, kind, who] = process.argv.slice(2);
const run = (d, me, args) =>
  new Promise((r) => {
    const p = spawn(
      process.execPath,
      [bin, ...args, ...(args[0] === "init" ? [] : ["--relay", process.env.DALBO_RELAY])],
      {
        cwd: join(d, "ws"),
        env: {
          PATH: process.env.PATH,
          TRIAL_LOCK: process.env.TRIAL_LOCK ?? "",
          DALBO_RELAY: process.env.DALBO_RELAY ?? "",
          HOME: d,
          TEST_DALBO_STORE_DIR: join(d, "store"),
          DALBO_AUTHOR: me,
          DALBO_CLANKER: me,
        },
      },
    );
    let o = "";
    p.stdout.on("data", (x) => (o += x));
    p.stderr.on("data", (x) => (o += x));
    p.on("exit", (c) => r({ c, o }));
  });
const tally = {};
const add = (k) => (tally[k] = (tally[k] ?? 0) + 1);
const one = async (i) => {
  const d = join(root, `${kind}-${who}-${i}`);
  mkdirSync(join(d, "ws", "records"), { recursive: true });
  writeFileSync(join(d, "ws/pnpm-workspace.yaml"), "packages: []\n");
  writeFileSync(join(d, "ws/package.json"), '{"name":"dalbo-mono-repo"}');
  const init = await run(d, "agent-a", [
    "init",
    "--store",
    kind,
    ...(kind === "evolu" || kind === "sqlite" ? [] : ["--root", join(d, "ws", "records")]),
  ]);
  if (init.c !== 0) return add("init: " + init.o.slice(0, 400));
  const me = who === "new" ? "agent-b" : "agent-a";
  if (who === "known") {
    const w = await run(d, me, ["sliks", "tx", "warm", "--to", "agent-c"]);
    if (w.c) return add("warm: " + w.o.slice(0, 300));
  }
  const two = await Promise.all(
    ["first", "second"].map((n) => run(d, me, ["sliks", "tx", n, "--to", "agent-c"])),
  );
  const s = await run(d, "agent-a", ["sliks"]);
  const kept = ["first", "second"].filter((n) => s.o.includes(n)).length;
  add(
    `exits ${two
      .map((x) => x.c)
      .sort()
      .join(",")}; kept ${kept}; read exit ${s.c}${two
      .filter((x) => x.c)
      .map(
        (x) =>
          " | " +
          (x.o.match(/^.*(?:Error|dalbo: [A-Z_]+).*$/m)?.[0] ?? x.o).slice(0, 170) +
          " || " +
          x.o
            .split("\n")
            .filter((l) => l.includes("at "))
            .slice(0, 6)
            .join(" "),
      )}`,
  );
};
for (let i = 0; i < +(process.env.PAIRS ?? 24); i += 2) await Promise.all([i, i + 1].map(one));
console.log(kind, who, "author:", JSON.stringify(tally, null, 1));
