/** devalbo's rule for a slice with parts (contract.md, "A slice with parts"), tried over every mix of up to four. */
type Stands = "landed" | "dropped" | "parked" | "under-way" | "waiting";
const ALL: readonly Stands[] = ["landed", "dropped", "parked", "under-way", "waiting"];
const fromParts = (parts: readonly Stands[]) => {
  if (parts.includes("under-way")) return "building";
  const ended = parts.every((one) => one === "landed" || one === "dropped");
  if (ended && parts.includes("landed")) return "parts-landed";
  return parts.includes("waiting") ? null : "backlog";
};
const mixes = (n: number): Stands[][] =>
  n === 0 ? [[]] : mixes(n - 1).flatMap((rest) => ALL.map((one) => [...rest, one]));
const seen = new Map<string, Set<string>>();
for (const n of [1, 2, 3, 4])
  for (const mix of mixes(n)) {
    const gives = String(fromParts(mix));
    seen.set(gives, (seen.get(gives) ?? new Set()).add([...new Set(mix)].toSorted().join(" + ")));
  }
for (const [gives, kinds] of seen)
  console.log(`${gives}:\n  ${[...kinds].toSorted().join("\n  ")}`);
