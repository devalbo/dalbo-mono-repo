// node reads-while-sending.mjs <scratch folder> <dalbo's bin> <seconds> (cl-vk7, 2026-12-22): bug 2 with whole commands. On a trio, one
// author sends without pause while three others read (`sliks`, `inbox --unread`), and each read's exit is counted. Chance, not a check that fails every time.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [root, bin, seconds] = process.argv.slice(2);
const d = mkdtempSync(join(root, "reads-"));
const run = (me, args) =>
  new Promise((r) => {
    const env = {
      PATH: process.env.PATH,
      HOME: d,
      TEST_DALBO_STORE_DIR: join(d, "store"),
      DALBO_AUTHOR: me,
      DALBO_CLANKER: me,
    };
    const p = spawn(process.execPath, [bin, ...args], { cwd: join(d, "ws"), env });
    let o = "";
    p.stdout.on("data", (x) => (o += x));
    p.stderr.on("data", (x) => (o += x));
    p.on("exit", (c) => r({ c, o }));
  });
mkdirSync(join(d, "ws", "records"), { recursive: true });
writeFileSync(join(d, "ws/pnpm-workspace.yaml"), "packages: []\n");
writeFileSync(join(d, "ws/package.json"), '{"name":"dalbo-mono-repo"}');
const init = await run("agent-a", ["init", "--store", "trio", "--root", join(d, "ws", "records")]);
if (init.c !== 0) throw new Error(init.o);
for (const me of ["agent-a", "agent-b", "agent-c", "agent-d"])
  await run(me, ["sliks", "tx", "warm", "--to", "agent-a"]);
const until = Date.now() + Number(seconds) * 1000;
const tally = {};
const loop = async (me, args) => {
  for (let i = 0; Date.now() < until; i++) {
    const { c, o } = await run(me, args(i));
    const code = c === 0 ? "" : ` ${/STORE_PARITY|STORE_LOCKED/.exec(o)?.[0] ?? o.slice(0, 200)}`;
    const key = `${args(0)[0]} ${args(0)[1] === "tx" ? "tx" : "read"}: exit ${c}${code}`;
    tally[key] = (tally[key] ?? 0) + 1;
  }
};
await Promise.all([
  loop("agent-a", (i) => ["sliks", "tx", `m${i}`, "--to", "agent-b"]),
  loop("agent-b", () => ["sliks"]),
  loop("agent-c", () => ["inbox", "--unread"]),
  loop("agent-d", () => ["sliks"]),
]);
const last = await run("agent-b", ["sliks"]);
console.log(JSON.stringify(tally, null, 1), "the last read: exit", last.c);
