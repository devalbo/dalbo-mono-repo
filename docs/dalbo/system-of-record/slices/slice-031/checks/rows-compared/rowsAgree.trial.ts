import { appendFileSync, existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { openEvoluReader } from "../../src/facts/evoluReader.ts";
import { DALBO_EVOLU, evoluFolderSchema } from "../../src/facts/evoluStore.ts";
import { FACTS } from "../../src/facts/schema.ts";
import { agentSchema } from "../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "../../src/facts/sqliteStore.ts";
import { STORE_FILES, storeFolderSchema } from "../../src/facts/storeWhere.ts";
import { lookAt } from "../../src/facts/layout/look.ts";
import { knownMigrations } from "../../src/facts/layout/migrations.ts";
import { judge } from "../../src/facts/layout/version.ts";
import { TEN_SECONDS } from "../../src/facts/lockWait.ts";
import { NODE_TIMING } from "./locks/timed.ts";
import { loggedIn } from "./jsonStoreHeld.ts";
import { storeOf } from "./realDalbo.ts";
const out =
  "/private/tmp/claude-501/s/360792747782/scratchpad/ac/t31d-out." +
  (process.env["PLANT"] ?? "none") +
  ".jsonl";
const TYPES = Object.keys(FACTS) as any[];
const norm = (r: any, type: string) =>
  JSON.stringify(
    Object.fromEntries(
      Object.entries({ ...r, type })
        .filter(([, v]) => v !== null && v !== undefined)
        .sort(([a], [b]) => (a < b ? -1 : 1)),
    ),
  );
const all = async (s: any, m: Map<string, string>) => {
  for (const t of TYPES) for (const r of await s.list(t)) m.set(r.id, norm(r, t));
  await s[Symbol.asyncDispose]();
};
export const rowsAgree = async (world: any, started: number): Promise<void> => {
  const t0 = performance.now();
  const store: any = storeOf(world.folder);
  let is = "none";
  let bad: string[] = [];
  let n = 0;
  try {
    if (existsSync(store)) {
      const seen: any = await lookAt(storeFolderSchema.parse(store), TEN_SECONDS, NODE_TIMING);
      if (seen.config.is === "read") {
        const e = seen.config.config.stores;
        const ids = e.flatMap((x: any) => (x.type === "parity" ? [] : [x.id]));
        is = judge(seen, knownMigrations(DALBO_SQLITE.migrations), null, ids).is;
        const kinds = e.map((x: any) => x.type);
        if (
          is === "current" &&
          kinds.includes("jsonl-fs") &&
          kinds.includes("sqlite") &&
          kinds.includes("evolu")
        ) {
          const q = new Map<string, string>(),
            v = new Map<string, string>(),
            j = new Map<string, string>();
          await all(
            openSqliteStore(
              DALBO_SQLITE,
              sqliteFileSchema.parse(join(store, STORE_FILES.sqlite)),
              null,
              TEN_SECONDS,
              NODE_TIMING,
            ),
            q,
          );
          const ev = join(store, STORE_FILES.evolu);
          for (const a of (await readdir(join(ev, "authors"))).filter((f) => f.endsWith(".secret")))
            await all(
              await openEvoluReader(DALBO_EVOLU, {
                folder: evoluFolderSchema.parse(ev),
                author: agentSchema.parse(a.replace(/\.secret$/u, "")),
              }),
              v,
            );
          for (const { fact } of await loggedIn(world.folder)) {
            const { type, ...r } = fact as any;
            j.set(r.id, norm(r, type));
          }
          n = q.size;
          for (const id of new Set([...q.keys(), ...v.keys(), ...j.keys()]))
            if (!(q.get(id) === v.get(id) && q.get(id) === j.get(id)))
              bad.push([id, q.get(id), v.get(id), j.get(id)].join(" ## "));
        } else is += " " + kinds.join("+");
      } else is = "config " + seen.config.is;
    }
  } catch (error) {
    is = "THREW " + String(error).slice(0, 300);
  }
  appendFileSync(
    out,
    JSON.stringify({
      s: world.info.scenario,
      tags: world.info.tags,
      is,
      n,
      bad: bad.slice(0, 3),
      nbad: bad.length,
      ms: Math.round(performance.now() - t0),
      whole: Math.round(t0 - started),
    }) + "\n",
  );
};
