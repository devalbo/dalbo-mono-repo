// Trial, not kept: what each store by itself takes to read its kinds together, and to say what's been added since.
import { join } from "node:path";
import {
  agentSchema,
  FACTS,
  realClock,
  storeFolderSchema,
  STORE_FILES,
  TEN_SECONDS,
} from "dalbo-facts";
import { memoryLock, NODE_TIMING, NO_RELAY } from "dalbo-facts/shared-test";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "dalbo-store-sqlite";
import {
  DALBO_EVOLU,
  everyEvoluStore,
  evoluFolderSchema,
  folderLocked,
  openEvoluStore,
  otherAuthorsIn,
} from "dalbo-store-evolu";
import { jsonRootSchema, openJsonStore } from "dalbo-store-json";
import { nodeFileOps } from "#src/adapters/node/fileOps.ts";
const S = process.argv[2] as string,
  me = agentSchema.parse(process.argv[3]),
  only = process.argv[4];
const store = join(S, "store"),
  KINDS = ["slikWritten", "slikAddressedTo", "slikSeen", "slikRelatesTo", "rowLabelled"] as const;
const time = async (what: string, work: () => Promise<any>) => {
  const t = performance.now();
  const r = await work();
  console.log(what, (performance.now() - t).toFixed(1), "ms");
  return r;
};
const run = async (name: string, open: () => Promise<any>) => {
  if (only !== undefined && only !== name) return;
  const s = await time(`${name} open`, open);
  const read = await time(`${name} readTogether, 5 kinds`, () => s.readTogether(KINDS));
  console.log(name, "rows", KINDS.map((k) => read.list(k).length).join(" "));
  for (const again of [1, 2, 3])
    await time(`${name} addedSince, 5 kinds, no hold, ${again}`, async () => {
      for (const k of KINDS) {
        const a = await s.addedSince(k, new Set(read.list(k).map((r: any) => r.id)));
        if (a.is !== "added" || a.rows.length > 0) throw new Error(`${k} ${a.is} ${a.rows.length}`);
      }
    });
  for (const again of [1, 2])
    await time(`${name} addedSince under its lock, 5 kinds, ${again}`, () =>
      s.exclusive(async () => {
        for (const k of KINDS) await s.addedSince(k, new Set(read.list(k).map((r: any) => r.id)));
      }),
    );
  await time(`${name} addedSince, all but 20 known, slikWritten`, async () => {
    const a = await s.addedSince(
      "slikWritten",
      new Set(
        read
          .list("slikWritten")
          .slice(20)
          .map((r: any) => r.id),
      ),
    );
    if (a.rows.length !== 20) throw new Error(String(a.rows.length));
  });
  await s[Symbol.asyncDispose]();
};
await run("sqlite", async () =>
  openSqliteStore(
    DALBO_SQLITE,
    sqliteFileSchema.parse(join(store, "dalbo-db.sqlite")),
    me,
    TEN_SECONDS,
    NODE_TIMING,
  ),
);
await run("json", () =>
  openJsonStore(
    FACTS,
    { root: jsonRootSchema.parse(join(S, "root")), lockFolder: storeFolderSchema.parse(store) },
    {
      ops: nodeFileOps,
      lock: memoryLock().port,
      timing: NODE_TIMING,
      lockWait: TEN_SECONDS,
      said: () => {},
      featureFlags: (() => Promise.resolve({})) as any,
      pages: {} as any,
      stillCurrent: () => Promise.resolve(),
    } as any,
    me,
    null,
  ),
);
await run("evolu", async () => {
  const folder = evoluFolderSchema.parse(join(store, STORE_FILES.evolu));
  const own = await openEvoluStore(DALBO_EVOLU, {
    folder,
    author: me,
    relay: NO_RELAY,
    clock: realClock,
    running: () => Promise.resolve(true),
    syncWaitMs: 200,
  });
  return folderLocked(everyEvoluStore(own, otherAuthorsIn(folder, me)), {
    folder: storeFolderSchema.parse(store),
    held: null,
    lock: memoryLock().port,
    timing: NODE_TIMING,
    lockWait: TEN_SECONDS,
  });
});
process.exit(0);
