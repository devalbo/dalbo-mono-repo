// node secret-half-made.mjs <scratch folder, pause-write.mjs copied in as pause.mjs> <dalbo's bin> (cl-rv1, 2026-12-22): a new author's
// second command, run while the first has made its secret's file and not written it. On main it crashes, 3 of 3, with no luck in it.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const [S, bin] = process.argv.slice(2);
const go = async (name, on, me, seed) => {
  const d = join(S, name);
  mkdirSync(join(d, "ws/records"), { recursive: true });
  writeFileSync(join(d, "ws/pnpm-workspace.yaml"), "packages: []\n");
  writeFileSync(join(d, "ws/package.json"), '{"name":"dalbo-mono-repo"}');
  const run = (who, args, more = {}) =>
    new Promise((r) => {
      const p = spawn(process.execPath, [bin, ...args], {
        cwd: join(d, "ws"),
        env: {
          PATH: process.env.PATH,
          HOME: d,
          TEST_DALBO_STORE_DIR: join(d, "store"),
          DALBO_AUTHOR: who,
          DALBO_CLANKER: who,
          ...more,
        },
      });
      let o = "";
      p.stdout.on("data", (x) => (o += x));
      p.stderr.on("data", (x) => (o += x));
      p.on("exit", (c) => r({ c, o }));
    });
  const i = await run("agent-a", ["init", "--store", "trio", "--root", join(d, "ws/records")]);
  if (i.c) return console.log("init", i.o.slice(0, 300));
  const at = join(d, "at"),
    g = join(d, "go");
  const send = ["sliks", "tx", "first", "--to", "agent-c"];
  const one = run(me, send, {
    NODE_OPTIONS: `--import=${join(S, "pause.mjs")}`,
    PAUSED_AT: at,
    PAUSED_GO: g,
    PAUSED_ON: on,
  });
  for (let n = 0; !existsSync(at) && n < 500; n++) await new Promise((r) => setTimeout(r, 10));
  const two = await run(me, ["sliks", "tx", "second", "--to", "agent-c"]);
  writeFileSync(g, "");
  const a = await one;
  const s = await run("agent-a", ["sliks"]);
  console.log(
    `${name}: paused ${existsSync(at)} | second: exit ${two.c} ${two.c ? two.o.match(/^.*Error.*$/m)?.[0]?.slice(0, 160) : ""} | first: exit ${a.c} | kept ${["first", "second"].filter((x) => s.o.includes(x))}`,
  );
};
await Promise.all([1, 2, 3].map((n) => go(`secret-${n}`, "agent-b.secret", "agent-b")));
