import { evidenceOf } from "../commands/beliefEvidence.ts";
import { viewBeliefs } from "../commands/beliefs.ts";
import { type ProfileView, viewProfiles } from "../commands/profiles.ts";
import { inboxOf, viewMessages } from "../commands/comms.ts";
import { summarizeRuns } from "../commands/runs.ts";
import { viewResources } from "../commands/slotView.ts";
import { viewHandOffs } from "../commands/handOffs.ts";
import { viewAgents } from "../commands/team.ts";
import { between, type ReportFacts, type ReportHere } from "./facts.ts";
import type { ReportData } from "./schema.ts";

/** Counts by a name, sorted by it. */
const tally = (names: readonly string[]): { readonly name: string; readonly count: number }[] => {
  const counts = new Map<string, number>();
  for (const name of names) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([name, count]) => ({ name, count }));
};

/** Each agent now: its state and roles, the runs it has going, its slots, hand-offs and inbox. */
export const buildAgents = (facts: ReportFacts, here: ReportHere): ReportData<"agents"> => {
  const running = summarizeRuns(
    { started: facts.runStarted, ended: facts.runEnded, tasks: facts.taskRun },
    here,
  ).filter((run) => run.state === "running");
  const held = viewResources(facts, { ...here, now: new Date(here.now).toISOString() }).flatMap(
    (view) => view.held,
  );
  const open = viewHandOffs(facts, true);
  const messages = viewMessages(facts);
  const agents = viewAgents(facts).map((view) => ({
    ...view,
    roles: [...view.roles],
    sinceMs: view.at === null ? null : between(view.at, here.now),
    running: running.filter((run) => run.owner === view.agent).map((run) => run.id),
    holding: held.filter((claim) => claim.holder === view.agent).map((claim) => claim.resource),
    handOffsOpen: open.filter((handOff) => handOff.by === view.agent).length,
    unacked: inboxOf(messages, view.agent).length,
  }));
  return {
    agents,
    byState: tally(agents.map((agent) => agent.state ?? "unset")).map(({ name, count }) => ({
      state: name,
      count,
    })),
  };
};

/** The beliefs held, each with what has happened since it was stated. */
const withEvidence = (facts: ReportFacts, here: ReportHere) =>
  viewBeliefs(facts.belief).map((belief) => ({
    ...belief,
    evidence: evidenceOf({ ...belief, depends: belief.depends.join(" ") }, facts, here.git),
  }));

/** Each clanker's beliefs held now, by section, each with its observation and what has happened since. */
/** A clanker's profile, as the beliefs report gives it; null for one with none. */
const profileOf = (
  profiles: readonly ProfileView[],
  clanker: string | null,
): ReportData<"beliefs">["clankers"][number]["profile"] => {
  const found = profiles.find((profile) => profile.agent === clanker);
  return found === undefined
    ? null
    : { purpose: found.purpose, areas: [...found.areas], roles: [...found.roles] };
};

export const buildBeliefs = (facts: ReportFacts, here: ReportHere): ReportData<"beliefs"> => {
  const beliefs = withEvidence(facts, here);
  const profiles = viewProfiles(facts);
  type Clanker = ReportData<"beliefs">["clankers"][number];
  type Shown = Clanker["sections"][number]["beliefs"][number];
  const clankers = new Map<string | null, Map<string | null, Shown[]>>();
  for (const belief of beliefs) {
    const sections = clankers.get(belief.author) ?? new Map<string | null, Shown[]>();
    sections.set(belief.section, [
      ...(sections.get(belief.section) ?? []),
      {
        key: belief.key,
        statement: belief.statement,
        confidence: belief.confidence,
        at: belief.at,
        ageMs: between(belief.at, here.now),
        checked: belief.checked,
        seen: belief.seen,
        depends: [...belief.depends],
        evidence: {
          ...belief.evidence,
          moved: [...belief.evidence.moved],
          related: [...belief.evidence.related],
        },
      },
    ]);
    clankers.set(belief.author, sections);
  }
  return {
    newest:
      beliefs
        .map((belief) => belief.at)
        .toSorted()
        .at(-1) ?? null,
    byConfidence: tally(beliefs.map((belief) => belief.confidence)).map(({ name, count }) => ({
      confidence: name,
      count,
    })),
    clankers: [...clankers].map(([clanker, sections]) => ({
      clanker,
      profile: profileOf(profiles, clanker),
      sections: [...sections].map(([section, list]) => ({ section, beliefs: list })),
    })),
  };
};

/**
 * The status report's line on beliefs: how many, how many assumed, and how many have a dependency
 * that moved since they were stated, which is the warning.
 */
export const beliefsSection = (
  facts: ReportFacts,
  here: ReportHere,
): ReportData<"status">["beliefs"] => {
  const beliefs = withEvidence(facts, here);
  const moved = beliefs.filter((belief) => belief.evidence.moved.length > 0).length;
  return {
    level: beliefs.length === 0 ? "idle" : moved > 0 ? "warn" : "ok",
    count: beliefs.length,
    unsure: beliefs.filter((belief) => belief.confidence === "assumed").length,
    moved,
  };
};
