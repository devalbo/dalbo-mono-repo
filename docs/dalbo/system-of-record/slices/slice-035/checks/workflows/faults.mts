// What a workflows file has to hold, tried on the default and on it broken one way at a time. Run as places.mts is.
import { readFileSync } from "node:fs";
import { type WorkflowsFile, workflowsFileSchema } from "./workspace/workflows.contract.ts";

const text = readFileSync(new URL("../defaults/workflows.json", import.meta.url), "utf8");
const faults = (file: WorkflowsFile): string[] => {
  const found: string[] = [];
  const names = Object.keys(file.workflows);
  if (!names.includes(file.untilStarted))
    found.push(`untilStarted, ${file.untilStarted}: no such workflow`);
  for (const [name, w] of Object.entries(file.workflows)) {
    if (w === undefined) continue;
    const say = (where: string, what: string) => found.push(`${name}, ${where}: ${what}`);
    const of = (p: string) =>
      (w.parts as Record<string, NonNullable<(typeof w.parts)[keyof typeof w.parts]>>)[p];
    const used = [
      ...w.before.flatMap((s, i) =>
        [...s.parts, ...s.ifThere].map((p) => ({ p, where: `before ${i + 1}` })),
      ),
      ...w.work.lines.flatMap((l) =>
        [...(l.plan === null ? [] : [l.plan]), ...(l.work === null ? [] : [l.work])].map((p) => ({
          p,
          where: "work",
        })),
      ),
      ...w.after.flatMap((s, i) => s.parts.map((p) => ({ p, where: `after ${i + 1}` }))),
    ];
    for (const { p, where } of used) if (of(p) === undefined) say(where, `${p} is no part of it`);
    for (const p of new Set(used.map((u) => u.p)))
      if (used.filter((u) => u.p === p).length > 1) say(`parts, ${p}`, "in two places");
    for (const [p, part] of Object.entries(w.parts)) {
      if (part === undefined) continue;
      if (!used.some((u) => u.p === p) !== part.beside)
        say(`parts, ${p}`, part.beside ? "beside, and in a stage" : "in no stage");
      if (part.is === "text" && part.fromBranch !== null) say(`parts, ${p}`, "a branch is work's");
      if (part.is === "work" && (part.hasARecord || part.opensWith.length > 0))
        say(`parts, ${p}`, "a record and opening sections are a text's");
      if (part.is === "text" && part.needsFullCheck) say(`parts, ${p}`, "the full check is work's");
      const handed = part.acts.includes("handed-off");
      if (!handed && part.answers === null)
        say(`parts, ${p}`, "never handed off, and answers none");
      if (
        part.answers !== null &&
        (handed || of(part.answers)?.acts.includes("handed-off") !== true)
      )
        say(`parts, ${p}`, "answers a part that's handed off, having no hand-off itself");
    }
    const takes = (p: string, act: "handed-off" | "signed-off" | "approved") =>
      of(p)?.acts.includes(act) === true;
    w.before.forEach((s, i) => {
      for (const p of [...s.parts, ...s.ifThere])
        if (!takes(p, "handed-off") || !takes(p, "approved"))
          say(`before ${i + 1}, ${p}`, "has to be handed off and approved");
    });
    const { lines, places } = w.work;
    for (const l of lines) {
      if (l.work !== null && (of(l.work)?.is !== "work" || !takes(l.work, "handed-off")))
        say(`work, ${l.work}`, "has to be work that's handed off");
      if (l.plan !== null && !(takes(l.plan, "handed-off") && takes(l.plan, "approved")))
        say(`work, ${l.plan}`, "has to be handed off and approved");
    }
    if ((places.planning === null) !== lines.every((l) => l.plan === null))
      say("work, places", "planning, where a line has a plan, and only there");
    if (lines.length > 1 && new Set(lines.map((l) => l.line)).size < lines.length)
      say("work, lines", "each needs a name of its own");
    if (
      lines.some((l) => l.work === null) &&
      (lines.length > 1 || w.after[0]?.places["handed-off"] === undefined)
    )
      say(
        "work",
        "a line with no part for its work is the only one, and the next stage's part is handed off",
      );
    if ((places["handed-off"] === null) !== lines.every((l) => l.work === null))
      say("work, places", "handed-off, where a line has a part for its work, and only there");
    if (lines.length > 1 && lines.some((l) => l.line === null))
      say("work, lines", "each needs a name of its own");
    w.after.forEach((s, i) => {
      for (const act of ["handed-off", "signed-off", "approved"] as const) {
        if (s.parts.some((p) => takes(p, act)) !== (s.places[act] !== undefined))
          say(`after ${i + 1}, places`, `${act}, where a part has it, and only there`);
      }
    });
    if (
      w.after.at(-1)?.places["signed-off"] === undefined &&
      w.after.at(-1)?.places.approved === undefined
    )
      say("after", "the last stage has no end: signed off, or approved");
  }
  return found;
};
type Any = any;
const BREAKS: Record<string, (f: Any) => void> = {
  "a stage naming no such part": (f) => {
    f.workflows.small.after[0].parts = ["joind"];
  },
  "a part in no stage": (f) => {
    f.workflows.small.after.shift();
  },
  "a part in two": (f) => {
    f.workflows.small.after[1].parts.push("joined");
  },
  "no such workflow until started": (f) => {
    f.untilStarted = "large";
  },
  "no workflow at all": (f) => {
    f.workflows = {};
  },
  "a landing that answers none": (f) => {
    delete f.workflows.small.parts.landing.answers;
  },
  "one that answers itself": (f) => {
    f.workflows.small.parts.landing.answers = "landing";
  },
  "a design never approved": (f) => {
    f.workflows.small.parts.design.acts = ["handed-off"];
  },
  "a full check of a text": (f) => {
    f.workflows.small.parts.design.needsFullCheck = true;
  },
  "opening sections of work": (f) => {
    f.workflows.small.parts.joined.opensWith = ["Why"];
  },
  "planning with no plan": (f) => {
    f.workflows.small.work.places.planning = "planning";
  },
  "two halves of one name": (f) => {
    f.workflows["three-part"].work.lines[1].line = "implementation";
  },
  "an act with no place": (f) => {
    delete f.workflows.small.after[1].places.approved;
  },
  "no end": (f) => {
    const w = f.workflows.small;
    w.after.pop();
    delete w.parts.landing;
    w.parts.joined.acts = ["handed-off"];
    delete w.after[0].places["signed-off"];
  },
  "an unknown act": (f) => {
    f.workflows.small.parts.joined.acts = ["merged"];
  },
  "an unknown reason": (f) => {
    f.workflows.small.parts.joined.takenDownBy = ["mood"];
  },
  "a part named as a slice": (f) => {
    f.workflows.small.parts["slice-040"] = f.workflows.small.parts.joined;
  },
  "beside, and in a stage": (f) => {
    f.workflows.small.parts.joined.beside = true;
  },
  "work handed off by nothing": (f) => {
    f.workflows["three-part"].work.lines[0].work = null;
  },
  "a branch for a text": (f) => {
    f.workflows.small.parts.design.fromBranch = "design";
  },
  "a word too many": (f) => {
    f.workflows.small.guards = [];
  },
};
const good = faults(workflowsFileSchema.parse(JSON.parse(text)));
console.log(`the default: ${good.length} faults ${good.join("; ")}`);
for (const [what, breaks] of Object.entries(BREAKS)) {
  const f = JSON.parse(text);
  breaks(f);
  const read = workflowsFileSchema.safeParse(f);
  const found = read.success
    ? faults(read.data)
    : [`(its form) ${read.error.issues[0]?.path.join(", ")}: ${read.error.issues[0]?.message}`];
  console.log(`${found.length > 0 ? "refused" : "TAKEN  "} ${what}: ${found[0] ?? ""}`);
}
// A third workflow, of a repo's own: written up, reviewed, built, tested by a person, landed.
const own = JSON.parse(text);
const w = structuredClone(own.workflows.small);
w.about = "a person tries it";
w.parts["user-test"] = { is: "work", acts: ["handed-off", "approved"], takenDownBy: [] };
w.after.splice(1, 0, {
  stage: "user test",
  parts: ["user-test"],
  places: { "handed-off": "with its user", approved: "tried" },
});
own.workflows["tried-by-a-person"] = w;
const read = workflowsFileSchema.safeParse(own);
console.log(
  `one of a repo's own: ${read.success ? faults(read.data).length : "not of the form"} faults`,
);
