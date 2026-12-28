// Reads old hand-written entries, one a line on stdin, by the contract's forms, and counts what each gives.
// Run from packages/dalbo/src, with the contract's files in place: node old-forms.mts < heads.txt
import { readFileSync } from "node:fs";
import { ENTRY_HEADS } from "./sliks/entries/entries.contract.ts";
import { OLD_ANSWERS, OLD_CHECKS, OLD_HEADS } from "./sliks/entries/oldEntries.contract.ts";
type S = { read: (w: string) => unknown };
const flat = (o: object): S[] =>
  Object.values(o).flatMap((v) => (v.pattern === undefined ? flat(v) : [v]));
const reads = (s: S, w: string): boolean => {
  try {
    s.read(w);
    return true;
  } catch {
    return false;
  }
};
const now = flat(ENTRY_HEADS);
const counts = new Map<string, number>();
const left: string[] = [];
for (const line of readFileSync(0, "utf8").split("\n").filter(Boolean)) {
  const head = line.split(":")[0]!.split(" ").slice(0, 2).join(" ");
  const answer = Object.entries(OLD_ANSWERS).find(([, { said }]) => reads(said, line));
  const how = now.some((s) => reads(s, line))
    ? "new form"
    : answer !== undefined
      ? `old, ${answer[1].gives}`
      : Object.values(OLD_CHECKS).some((s) => reads(s, line))
        ? "old check"
        : Object.values(OLD_HEADS).some((s) => reads(s, line))
          ? "old subject, in words"
          : "left out";
  if (how === "left out") left.push(line);
  const key = `${head.padEnd(14)} ${how}`;
  counts.set(key, (counts.get(key) ?? 0) + 1);
}
for (const [key, n] of [...counts].sort()) console.log(String(n).padStart(4), key);
console.log("left out:");
for (const line of left) console.log("  ", line.slice(0, 150));
