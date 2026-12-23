// The one rule by a workflow's stages, against the table it replaces, in every state a slice's parts can be in.
// Copied into packages/dalbo/src/ on slice-031b's packages, beside the contract, and run there with node.
import { readFileSync } from "node:fs";
import { workflowsFileSchema } from "./workspace/workflows.contract.ts";

const FILE = process.argv[2] ?? "../defaults/workflows.json";
const file = workflowsFileSchema.parse(
  JSON.parse(readFileSync(new URL(FILE, import.meta.url), "utf8")),
);
type Seen = "never" | "up" | "up-signed" | "up-approved" | "down";
type At = Record<string, Seen>;
const up = (at: At, p: string) => (at[p] ?? "never").startsWith("up");
const approved = (at: At, p: string) => at[p] === "up-approved";
const signed = (at: At, p: string) => at[p] === "up-signed";
const down = (at: At, p: string) => at[p] === "down";

/** The table in contract.md as it was, 2026-12-23, by hand. */
const table = (at: At, started: boolean, halves: boolean): string[] => {
  const none = !Object.values(at).includes("down");
  if (approved(at, "landing") && none) return ["approved for main"];
  if ((signed(at, "landing") || signed(at, "joined")) && none) return ["signed off"];
  if (up(at, "joined") && none) return ["joined"];
  if (started && !down(at, "design") && !down(at, "contract")) {
    if (!halves) return [up(at, "build") ? "handed off" : "building"];
    return [
      ["implementation", "build"],
      ["verification", "checks"],
    ].map(([plan, work]) => {
      if (up(at, work!) && !down(at, plan!)) return "handed off";
      if (approved(at, plan!) || (down(at, work!) && !down(at, plan!))) return "building";
      return "planning";
    });
  }
  if (approved(at, "design") && (at["contract"] === "never" || approved(at, "contract")))
    return ["design approved"];
  if (up(at, "design")) return ["design handed off"];
  return Object.values(at).some((seen) => seen !== "never") ? ["designing"] : [];
};

/** The rule in contract.md now, by the workflow alone. */
const byStages = (
  at: At,
  started: boolean,
  w: (typeof file.workflows)[keyof typeof file.workflows] & {},
): string[] => {
  const parts = Object.keys(w.parts);
  const none = !parts.some((p) => down(at, p));
  if (none) {
    for (const stage of w.after.toReversed()) {
      const { approved: a, "signed-off": s, "handed-off": h } = stage.places;
      if (a !== undefined && stage.parts.some((p) => approved(at, p))) return [a];
      if (s !== undefined && stage.parts.some((p) => signed(at, p))) return [s];
      if (h !== undefined && stage.parts.some((p) => up(at, p))) return [h];
    }
  }
  const early = w.before.flatMap((s) => [...s.parts, ...s.ifThere]);
  if (started && !early.some((p) => down(at, p))) {
    const { planning, building, "handed-off": h } = w.work.places;
    return w.work.lines.map(({ plan, work }) => {
      const planDown = plan !== null && down(at, plan);
      if (work !== null && h !== null && up(at, work) && !planDown) return h;
      if (plan === null || approved(at, plan) || (work !== null && down(at, work) && !planDown))
        return building;
      return planning ?? building;
    });
  }
  for (const s of w.before.toReversed()) {
    const there = [...s.parts, ...s.ifThere.filter((p) => at[p] !== "never")];
    if (there.every((p) => approved(at, p))) return [s.places.approved];
    if (s.parts.every((p) => up(at, p))) return [s.places["handed-off"]];
  }
  return parts.some((p) => at[p] !== "never") ? [w.before[0]!.places.begun] : [];
};

const CAN: Record<string, readonly Seen[]> = {
  "handed-off": ["never", "up", "down"],
  "signed-off": ["up-signed"],
  approved: ["up-approved"],
};
for (const [name, w] of Object.entries(file.workflows)) {
  if (w === undefined) continue;
  const parts = Object.entries(w.parts).map(
    ([p, of]) =>
      [p, [...new Set<Seen>(["never", "down", ...of!.acts.flatMap((a) => CAN[a]!)])]] as const,
  );
  let tried = 0;
  const wrong: string[] = [];
  const places = new Set<string>();
  const go = (i: number, at: At): void => {
    if (i < parts.length) {
      const [p, seens] = parts[i]!;
      for (const seen of seens) go(i + 1, { ...at, [p]: seen });
      return;
    }
    for (const started of [true, false]) {
      tried += 1;
      const [a, b] = [table(at, started, name === "three-part"), byStages(at, started, w)];
      for (const p of b) places.add(p);
      if (a.join() !== b.join())
        wrong.push(`${JSON.stringify(at)} started ${started}: ${a.join()} / ${b.join()}`);
    }
  };
  go(0, {});
  console.log(
    `${name}: ${tried} tried, ${wrong.length} differ; ${places.size} places: ${[...places].join(", ")}`,
  );
  for (const line of wrong.slice(0, 5)) console.log(`  ${line}`);
}
