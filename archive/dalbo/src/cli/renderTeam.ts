import type { Evidence } from "../commands/beliefEvidence.ts";
import type { BeliefWithEvidence } from "../commands/beliefs.ts";
import type { ProfileView } from "../commands/profiles.ts";
import { duration } from "../commands/merge/record.ts";
import type { ReportData } from "../reports/schema.ts";
import { table } from "./renderReport.ts";

const list = (items: readonly string[]): string => (items.length === 0 ? "-" : items.join(" "));

/** The agents report: one row each. */
export const agentsText = (data: ReportData<"agents">): string =>
  data.agents.length === 0
    ? "no agents yet"
    : table([
        [
          "agent",
          "state",
          "for",
          "slice",
          "branch",
          "roles",
          "running",
          "holding",
          "handoffs",
          "unacked",
        ],
        ...data.agents.map((agent) => [
          agent.agent,
          agent.state ?? "-",
          agent.sinceMs === null ? "-" : duration(agent.sinceMs),
          agent.slice ?? "-",
          agent.branch ?? "-",
          list(agent.roles),
          String(agent.running.length),
          list(agent.holding),
          String(agent.handOffsOpen),
          String(agent.unacked),
        ]),
      ]);

/** A belief as `dalbo beliefs` and the beliefs report print it. */
interface ShownBelief {
  readonly key: string;
  readonly statement: string;
  readonly confidence: string;
  readonly at: string;
  readonly ageMs: number;
  readonly checked: string | null;
  readonly seen: string | null;
  readonly depends: readonly string[];
  readonly evidence: Evidence;
}

const plural = (n: number, one: string): string => `${String(n)} ${one}${n === 1 ? "" : "s"}`;

/** What has happened since: what moved first, then the repo's activity, related beliefs, and time. */
const sinceText = (belief: ShownBelief): string => {
  const { evidence } = belief;
  const runs =
    evidence.runs === 0 ? "" : `${plural(evidence.runs, "run")} (last ${String(evidence.lastRun)})`;
  return [
    ...evidence.moved.map((each) => `moved: ${each}`),
    runs,
    evidence.merges === 0 ? "" : plural(evidence.merges, "merge"),
    evidence.handOffs === 0 ? "" : plural(evidence.handOffs, "hand-off"),
    evidence.agentChanges === 0 ? "" : plural(evidence.agentChanges, "agent change"),
    ...evidence.related.map((each) => `related: ${each}`),
    duration(belief.ageMs),
  ]
    .filter((part) => part !== "")
    .join(" · ");
};

/**
 * A belief in Markdown: the statement (confidence, when, by whom) and its key; how it was checked
 * and what was seen; what it rests on; and what has happened since.
 */
const beliefLines = (belief: ShownBelief): string[] => [
  `- ${belief.statement} *(${belief.confidence}, ${belief.at})* \`${belief.key}\``,
  `    checked: ${belief.checked ?? "not said"}${belief.seen === null ? "" : `; seen: ${belief.seen}`}`,
  `    rests on: ${belief.depends.length === 0 ? "nothing named" : belief.depends.join(", ")}`,
  `    since: ${sinceText(belief)}`,
];

/** One clanker's beliefs by section, Markdown; sections with no heading last, as "Other". */
const bySection = (
  beliefs: readonly (ShownBelief & { readonly section: string | null })[],
): string => {
  const sections = new Map<string, ShownBelief[]>();
  for (const belief of beliefs) {
    const title = belief.section ?? "Other";
    sections.set(title, [...(sections.get(title) ?? []), belief]);
  }
  return [...sections]
    .map(([title, held]) =>
      [`## ${title}`, ...held.flatMap((belief) => beliefLines(belief))].join("\n"),
    )
    .join("\n\n");
};

/** A clanker's profile as one line: what it's for, its areas, its roles. */
const profileLine = (profile: {
  readonly purpose: string;
  readonly areas: readonly string[];
  readonly roles: readonly string[];
}): string =>
  [
    profile.purpose,
    profile.areas.length === 0 ? "" : `areas: ${profile.areas.join(", ")}`,
    profile.roles.length === 0 ? "" : `roles: ${profile.roles.join(", ")}`,
  ]
    .filter((part) => part !== "")
    .join(" · ");

/** A clanker's profile, or none, as `profiles` gives them by name. */
type Profiles = ReadonlyMap<string | null, Parameters<typeof profileLine>[0]>;

/**
 * Beliefs by clanker, each clanker's by section, under its name and its profile: a belief is the
 * clanker's that signed it.
 */
const byClanker = (
  beliefs: readonly (ShownBelief & {
    readonly section: string | null;
    readonly author: string | null;
  })[],
  profiles: Profiles,
): string => {
  const clankers = new Map<string | null, (typeof beliefs)[number][]>();
  for (const belief of beliefs) {
    clankers.set(belief.author, [...(clankers.get(belief.author) ?? []), belief]);
  }
  return [...clankers]
    .map(([name, held]) => {
      const profile = profiles.get(name);
      const head = `# ${name ?? "(unsigned)"}${profile === undefined ? "" : `\n${profileLine(profile)}`}`;
      return `${head}\n\n${bySection(held)}`;
    })
    .join("\n\n");
};

/** The beliefs report: the counts, then each clanker's beliefs, by section, with their evidence. */
export const beliefsText = (data: ReportData<"beliefs">): string =>
  data.newest === null
    ? "no beliefs recorded"
    : [
        `newest ${data.newest}; ${data.byConfidence.map((each) => `${each.confidence} ${String(each.count)}`).join(", ")}`,
        "",
        byClanker(
          data.clankers.flatMap(({ clanker, sections }) =>
            sections.flatMap(({ section, beliefs }) =>
              beliefs.map((belief) => ({ ...belief, section, author: clanker })),
            ),
          ),
          new Map(
            data.clankers.flatMap(({ clanker, profile }) =>
              profile === null ? [] : [[clanker, profile] as const],
            ),
          ),
        ),
      ].join("\n");

/** `dalbo beliefs`: each clanker's beliefs, by section, each with what has happened since; a view. */
export const renderBeliefs = (
  beliefs: readonly BeliefWithEvidence[],
  profiles: readonly ProfileView[],
): string =>
  beliefs.length === 0
    ? "no beliefs recorded"
    : byClanker(beliefs, new Map(profiles.map((profile) => [profile.agent, profile] as const)));

/** `dalbo profiles`: each clanker's profile, a heading and a line each. */
export const renderProfiles = (profiles: readonly ProfileView[]): string =>
  profiles.length === 0
    ? 'no profiles yet: a clanker suggests its own (dalbo profile set --purpose "…" --area …)'
    : profiles.map((profile) => `# ${profile.agent}\n${profileLine(profile)}`).join("\n\n");

/** The trace for the terminal: one line per event; `--json` has the facts and the links. */
export const traceText = (data: ReportData<"trace">): string =>
  data.events.length === 0
    ? "no events"
    : [
        table(
          data.events.map((event) => [
            event.at,
            event.kind,
            `${event.agent ?? "-"}${event.to === null ? "" : ` → ${event.to}`}`,
            event.slice ?? "",
          ]),
        ),
        `${String(data.events.length)} events, ${String(data.links.length)} links; --json for each event's fact and the links`,
      ].join("\n");

const msOf = (ms: number | null): string => (ms === null ? "-" : duration(ms));

/** Merge attempts for the terminal: one line each, newest first, with each stage's state. */
export const mergesText = (data: ReportData<"merges">): string =>
  data.attempts.length === 0
    ? "no merge attempts"
    : [
        table(
          data.attempts
            .slice(0, 15)
            .map((each) => [
              each.at,
              each.by ?? "-",
              each.tips.map((tip) => tip.branch).join(" ") || "-",
              each.attempt === null ? "" : `#${String(each.attempt)}`,
              each.landed === null ? each.outcome : "landed",
              msOf(each.ms),
              each.stages.map((stage) => `${stage.stage}:${stage.state}`).join(" "),
            ]),
        ),
        `outcomes: ${data.outcomes.map((each) => `${each.outcome} ${String(each.count)}`).join(", ")}`,
      ].join("\n");

/** The roadmap report: what's next and the counts, then a line per slice. */
export const roadmapText = (data: ReportData<"roadmap">): string =>
  data.slices.length === 0
    ? "nothing on the roadmap"
    : [
        `next: ${data.next ?? "nothing ready"}; ${String(data.counts.ready)} ready, ${String(data.counts.blocked)} blocked`,
        "",
        table(
          data.slices.map((slice) => [
            `${String(slice.position)}.`,
            slice.slice,
            slice.ready ? "ready" : `blocked by ${slice.blockedBy.join(", ")}`,
            slice.owner ?? "unassigned",
            slice.placed ? "" : "inferred",
            slice.name ?? "(not added)",
          ]),
        ),
      ].join("\n");
