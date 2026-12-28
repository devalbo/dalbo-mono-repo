// Trial, not kept: a store of the shared one's shape. node fill.ts <workspace> <rows>
import { factId, withIds } from "dalbo-facts";
import { nodeContext } from "#src/adapters/node.ts";
import { withStore } from "#src/commands/storeAccess.ts";
const [folder, count] = process.argv.slice(2) as [string, string];
const AUTHORS = ["cl-w1", "cl-w2", "cl-w3", "cl-w4", "cl-w5", "cl-w6"];
const R = "000000000000";
const B = "a".repeat(40);
const words = "a message's words, as long as they are, with what was asked and what came of it. ";
const per = Math.floor(Number(count) / AUTHORS.length);
const ctx = nodeContext(process.env) as any;
const START = Date.parse("2026-12-11T00:00:00.000Z");
for (const [ai, me] of AUTHORS.entries()) {
  const facts: any[] = [];
  // One message's rows, 13.6 of them, as the shared store's: measured 4.4, relates 1.9, ran 1.8, addressed 1.5, seen 1.5, labelled .93, highlighted .43.
  for (let n = 1; facts.length < per; n++) {
    const atTime = new Date(START + ((n * 6 + ai) * 15 * 86_400_000) / ((per / 13) * 6)).toISOString();
    const text = { type: "slikWritten", repoId: R, atTime, writtenByAgent: me, slikNumber: n, slikText: `${n} ${words.repeat(20)}` };
    const slikId = await factId(text, me as any);
    facts.push(text);
    const to = AUTHORS[(ai + 1 + (n % 5)) % 6];
    facts.push({ type: "slikAddressedTo", atTime, slikId, toAgent: to });
    if (n % 2) facts.push({ type: "slikAddressedTo", atTime, slikId, toAgent: AUTHORS[(ai + 1 + ((n + 1) % 5)) % 6] });
    facts.push({ type: "slikSeen", atTime, slikId, seenByAgent: me });
    if (n % 2) facts.push({ type: "slikSeen", atTime: new Date(Date.parse(atTime) + 1).toISOString(), slikId, seenByAgent: me });
    for (const relation of n % 9 ? ["re", "after"] : ["re"]) facts.push({ type: "slikRelatesTo", atTime, slikId, toSlikId: slikId, relation });
    if (n % 7 < 3) facts.push({ type: "slikHighlighted", atTime, slikId, highlightedText: null, aboutKind: "sliceAdded", aboutId: slikId });
    if (n % 14) facts.push({ type: "rowLabelled", atTime, aboutKind: "slikWritten", aboutId: slikId, label: "accepted", labelsBlob: B, labelledAtEntry: false, labelledBecause: null });
    for (let c = 0; c < (n % 5 ? 2 : 1); c++) {
      const ran = { type: "commandRan", repoId: R, atTime, commandName: "sliks tx", commandTyped: `dalbo sliks tx --file ${"x".repeat(60)} ${n} ${c}`, resolvedToCommand: `dalbo sliks tx --file ${"x".repeat(60)} ${n}`, catalogBlob: B, inRunId: null, askedByAgent: null, handledBy: "dalbo", commandOutcome: "done", refusalCode: null, durationMs: 100, startedAt: atTime, promptedBySlikId: null, invokedBecause: null, dalboVersion: B, modelName: null, machineName: "unnamed", tokensIn: null, tokensCacheWritten: null, tokensCacheRead: null, tokensOut: null, outputLocation: null, outputBlob: null };
      facts.push(ran);
      const aboutId = await factId(ran, me as any);
      for (const measureName of ["folder-lock-waited", "folder-lock-held", "sqlite-lock-held"].slice(0, c || n % 3 ? 3 : 2)) facts.push({ type: "measured", repoId: R, atTime, aboutKind: "commandRan", aboutId, measureName, measuredValue: n, measureUnit: "ms", measuredBy: "dalbo", fromSlikId: null, fromSlikNamed: null });
    }
  }
  const t = performance.now();
  const did = await withStore(ctx, folder as any, { author: me as any, relay: "ws://localhost:9/" as any }, async (store) => {
    let w = 0;
    for (let at = 0; at < facts.length; at += 2500) w += (await store.keep([...(await withIds(facts.slice(at, at + 2500), me as any))].map(([id, fact]) => ({ id, author: me as any, fact })) as any)).written;
    return { success: true, data: w } as any;
  });
  console.log(me, facts.length, JSON.stringify(did).slice(0, 300), Math.round(performance.now() - t), "ms");
  if (!did.success) process.exit(1);
}
process.exit(0);
