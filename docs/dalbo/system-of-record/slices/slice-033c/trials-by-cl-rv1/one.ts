// Trial, not kept: one command as the design has it: reads its kinds with no lock, then holds the store only to write. node one.ts <workspace> <agent> tx|seen
import { factId } from "dalbo-facts";
import { nodeContext } from "#src/adapters/node.ts";
import { withStore } from "#src/commands/storeAccess.ts";
const [folder, me, what] = process.argv.slice(2) as [string, string, string];
const ctx = nodeContext(process.env) as any;
const R = "000000000000", B = "a".repeat(40);
await withStore(ctx, folder as any, { author: me as any, relay: "ws://localhost:9/" as any }, async (store) => {
  const t0 = performance.now();
  for (const kind of ["slikWritten", "slikAddressedTo", "slikSeen", "slikRelatesTo", "rowLabelled"] as const) await store.list(kind);
  const mine = (await store.list("slikWritten")).filter((r: any) => r.writtenByAgent !== me).slice(-3);
  const read = performance.now() - t0;
  const asked = performance.now();
  let had = 0, wrote = 0, marked: any = null;
  await (store as any).exclusive(async () => {
    had = performance.now();
    const atTime = new Date().toISOString();
    const facts: any[] = [];
    if (what === "tx") {
      const text = { type: "slikWritten", repoId: R, atTime, writtenByAgent: me, slikNumber: 90000 + (process.pid % 9999), slikText: "one more ".repeat(200) };
      const slikId = await factId(text, me as any);
      facts.push(text, { type: "slikAddressedTo", atTime, slikId, toAgent: "cl-w6" }, { type: "slikAddressedTo", atTime, slikId, toAgent: "cl-w5" }, { type: "slikRelatesTo", atTime, slikId, toSlikId: slikId, relation: "re" }, { type: "slikHighlighted", atTime, slikId, highlightedText: null, aboutKind: "sliceAdded", aboutId: slikId });
    } else for (const m of mine) facts.push({ type: "slikSeen", atTime, slikId: m.id, seenByAgent: me });
    const ran: any = { type: "commandRan", repoId: R, atTime, commandName: what === "tx" ? "sliks tx" : "poll", commandTyped: "dalbo x", resolvedToCommand: null, catalogBlob: B, inRunId: null, askedByAgent: null, handledBy: "dalbo", commandOutcome: "done", refusalCode: null, durationMs: 100, startedAt: atTime, promptedBySlikId: null, invokedBecause: null, dalboVersion: B, modelName: null, machineName: "unnamed", tokensIn: null, tokensCacheWritten: null, tokensCacheRead: null, tokensOut: null, outputLocation: null, outputBlob: null };
    facts.push(ran);
    const marks: any[] = []; let last = performance.now(); (globalThis as any).__m = (n: string) => { const now = performance.now(); marks.push([n, Math.round(now - last)]); last = now; };
    await store.write(facts);
    (globalThis as any).__m("end"); marked = marks;
    wrote = performance.now();
  });
  const end = performance.now();
  console.log(JSON.stringify({ me, what, read: Math.round(read), waited: Math.round(had - asked), write: Math.round(wrote - had), hold: Math.round(end - had), marked }));
  return { success: true, data: null } as any;
});
process.exit(0);
