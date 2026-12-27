// node two-lists-together.mjs <packages/dalbo> <scratch folder>, both absolute (cl-vk7, 2026-12-22)
// Design 5's second look, as a stand-in over main's store, with two lists running together (as rx.ts lists five).
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const [pkg, scratch] = process.argv.slice(2);
const imp = (p) => import(join(pkg, p));
const { nodeContext } = await imp("src/adapters/node.ts");
const { withStore } = await imp("src/commands/storeAccess.ts");
const { parityOver } = await imp("src/adapters/parity.ts");
const home = process.cwd();
for (const how of [
  "a flag, exclusive running",
  "one second look at a time, the caller's own exclusive told apart",
]) {
  process.chdir(home);
  const ws = mkdtempSync(join(scratch, "ws-"));
  writeFileSync(join(ws, "pnpm-workspace.yaml"), "packages: []\n");
  writeFileSync(join(ws, "package.json"), '{"name":"dalbo-mono-repo"}');
  mkdirSync(join(ws, "root"));
  const envOf = (me) => ({
    PATH: process.env.PATH,
    HOME: ws,
    NO_COLOR: "1",
    TEST_DALBO_STORE_DIR: join(ws, "store"),
    DALBO_AUTHOR: me,
    DALBO_CLANKER: me,
  });
  const run = (args, me) => {
    const r = spawnSync(process.execPath, [join(pkg, "bin/dalbo.ts"), ...args], {
      cwd: ws,
      encoding: "utf8",
      env: envOf(me),
    });
    return `exit ${r.status}`;
  };
  run(["init", "--store", "trio", "--root", join(ws, "root"), "--author", "devalbo"], "devalbo");
  for (const a of ["cl-albo1", "cl-ops1"]) run(["sliks", "tx", "first", "--to", "cl-rv1"], a);
  process.chdir(ws);
  const base = nodeContext(envOf("cl-ops1"));
  let armed = false,
    waiting = 0,
    go;
  const both = new Promise((r) => (go = r));
  const facts = parityOver({
    ...base.facts,
    openSqlite: async (...a) => {
      const s = await base.facts.openSqlite(...a);
      return {
        ...s,
        list: async (t) => {
          const rows = await s.list(t);
          if (armed) {
            waiting += 1;
            if (waiting === 2) {
              armed = false;
              console.log(
                "  both SQLite lists read, then cl-albo1 sends:",
                run(["sliks", "tx", "between", "--to", "cl-rv1"], "cl-albo1"),
              );
              go();
            }
            await both;
          }
          return rows;
        },
      };
    },
  });
  await withStore({ ...base, facts }, ws, { author: null }, async (store) => {
    let running = false,
      queue = Promise.resolve();
    const flagged = async (t) => {
      try {
        return await store.list(t);
      } catch (e) {
        if (e.name !== "StoreParityError" && !/differ/.test(e.message)) throw e;
        if (running) throw e;
        return store.exclusive(async () => {
          running = true;
          try {
            return await store.list(t);
          } finally {
            running = false;
          }
        });
      }
    };
    const queued = async (t) => {
      try {
        return await store.list(t);
      } catch (e) {
        if (!/differ/.test(e.message)) throw e;
        const mine = queue.then(() => store.exclusive(() => store.list(t)));
        queue = mine.catch(() => {});
        return mine;
      }
    };
    const list = how.startsWith("a flag") ? flagged : queued;
    armed = true;
    const got = await Promise.allSettled([list("slikWritten"), list("slikAddressedTo")]);
    console.log(
      how,
      "->",
      got
        .map((g) =>
          g.status === "fulfilled"
            ? `${g.value.length} rows, agreed`
            : `${g.reason.name}: ${String(g.reason.message).slice(0, 110)}`,
        )
        .join(" | "),
    );
    return { success: true, data: 0 };
  });
}
process.exit(0);
