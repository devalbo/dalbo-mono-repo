// Trial, not kept: one command as Designs 2 to 13a have it. node one2.ts <workspace> <agent> tx|seen
import { factId } from "dalbo-facts";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { nodeContext } from "#src/adapters/node.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { PAGES } from "#src/pages/pagesMade.ts";
const [folder, me, what] = process.argv.slice(2) as [string, string, string];
const began = performance.now();
const ctx = nodeContext(process.env) as any;
const R = "000000000000", B = "a".repeat(40);
const KINDS = { slikWritten: "slik_written", slikAddressedTo: "slik_addressed_to", slikSeen: "slik_seen", slikRelatesTo: "slik_relates_to", rowLabelled: "row_labelled" } as const;
const holds: Record<string, number> = {}, waits: Record<string, number> = {};
await withStore(ctx, folder as any, { author: me as any, relay: "ws://localhost:9/" as any }, async (store) => {
  /** A hold of the store's lock, timed from had to let go. */
  const hold = async (name: string, body: () => Promise<void>) => {
    const asked = performance.now(); let had = 0;
    await (store as any).exclusive(async () => { had = performance.now(); await body(); });
    holds[name] = Math.round(performance.now() - had); waits[name] = Math.round(had - asked);
  };
  if (what === "seen") await hold("look", async () => {});
  const known = new Map<string, Set<string>>(); let rows: any[] = [];
  for (const kind of Object.keys(KINDS) as (keyof typeof KINDS)[]) { const got: any = await store.list(kind); known.set(kind, new Set(got.map((r: any) => r.id))); if (kind === "slikWritten") rows = got; }
  const mine = rows.filter((r) => r.writtenByAgent !== me).slice(-3);
  const db = new DatabaseSync(join(folder, "store", "dalbo-db.sqlite"), { readOnly: true });
  let added = 0, asked = 0;
  await hold("write", async () => {
    const t = performance.now();
    for (const [kind, table] of Object.entries(KINDS)) {
      const fresh = (db.prepare(`select id from ${table}`).all() as any[]).filter(({ id }) => !known.get(kind)!.has(id));
      for (const { id } of fresh) added += db.prepare(`select * from ${table} where id = ?`).all(id).length;
    }
    asked = Math.round(performance.now() - t);
    const atTime = new Date().toISOString(); const facts: any[] = [];
    if (what === "tx") {
      const text = { type: "slikWritten", repoId: R, atTime, writtenByAgent: me, slikNumber: 90000 + (process.pid % 9999), slikText: "one more ".repeat(200) };
      const slikId = await factId(text, me as any);
      facts.push(text, { type: "slikAddressedTo", atTime, slikId, toAgent: "cl-w6" }, { type: "slikAddressedTo", atTime, slikId, toAgent: "cl-w5" }, { type: "slikRelatesTo", atTime, slikId, toSlikId: slikId, relation: "re" }, { type: "slikHighlighted", atTime, slikId, highlightedText: null, aboutKind: "sliceAdded", aboutId: slikId });
    } else for (const m of mine) facts.push({ type: "slikSeen", atTime, slikId: m.id, seenByAgent: me });
    facts.push({ type: "commandRan", repoId: R, atTime, commandName: what === "tx" ? "sliks tx" : "poll", commandTyped: "dalbo x", resolvedToCommand: null, catalogBlob: B, inRunId: null, askedByAgent: null, handledBy: "dalbo", commandOutcome: "done", refusalCode: null, durationMs: 100, startedAt: atTime, promptedBySlikId: null, invokedBecause: null, dalboVersion: B, modelName: null, machineName: "unnamed", tokensIn: null, tokensCacheWritten: null, tokensCacheRead: null, tokensOut: null, outputLocation: null, outputBlob: null });
    await store.write(facts);
  });
  // The pages, under a lock of their own: SQLite's, as the store's folder has.
  const own = (globalThis as any).__left as string, root = join(folder, "root"), at = join(root, "store"), leftIn = join(at, "pages-to-write");
  const asks = performance.now(); let did = "seen-to-by-another", pagesHeld = 0, pages = 0;
  const lock = new DatabaseSync(join(folder, "store", "dalbo-pages.lock"), { timeout: 0 });
  const take = () => { try { lock.exec("begin exclusive"); return true; } catch { return false; } };
  while (existsSync(own)) {
    if (!take()) { if (performance.now() - asks > 10_000) { did = "left-for-the-next"; break; } await new Promise((r) => setTimeout(r, 20)); continue; }
    const had = performance.now();
    if (existsSync(own)) {
      let texts: string[] = [], left: [string, any][] = [];
      await hold("reading for the pages", async () => {
        texts = (readdirSync(at, { recursive: true }) as string[]).filter((f) => f.endsWith(".log.jsonl")).map((f) => readFileSync(join(at, f), "utf8"));
        left = readdirSync(leftIn).filter((f) => f.endsWith(".json")).map((f) => [f, JSON.parse(readFileSync(join(leftIn, f), "utf8"))]);
      });
      const all: any[] = texts.flatMap((t) => t.split("\n").filter(Boolean).map((l) => JSON.parse(l)));
      const ids = new Set(left.flatMap(([, { rows }]) => rows));
      const touched = PAGES.touched(all.filter(({ id }) => ids.has(id)), all), read = PAGES.of(all);
      for (const page of touched) { const text = read.textOf(page); if (text !== null) { writeFileSync(join(root, page), text); pages++; } }
      for (const [f] of left) rmSync(join(leftIn, f));
      did = `written, for ${left.length}`;
    }
    pagesHeld = Math.round(performance.now() - had); lock.exec("commit");
    break;
  }
  console.log(JSON.stringify({ me, what, holds, waits, asked, added, did, pages, pagesHeld, pagesPart: Math.round(performance.now() - asks), whole: Math.round(performance.now() - began) }));
  return { success: true, data: null } as any;
});
process.exit(0);
