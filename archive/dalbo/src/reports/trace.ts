import type { FactType, Stored } from "../facts/schema.ts";
import { inWindow, type ReportFacts } from "./facts.ts";
import { handOffsOf, tipsOf } from "./merges.ts";
import type { ReportData } from "./schema.ts";

type Trace = ReportData<"trace">;
type TraceEvent = Trace["events"][number];
type TraceLink = Trace["links"][number];

/** The facts a trace shows: everything agents and runs do; a task's own runs and counts are left out. */
const TRACED_TYPES = [
  "runStarted",
  "runEnded",
  "slice",
  "sliceUpdate",
  "sliceLink",
  "roadmapPlaced",
  "agentState",
  "role",
  "handOff",
  "verdict",
  "message",
  "ack",
  "belief",
  "resource",
  "claim",
  "waiting",
  "release",
  "renewal",
  "mergeAttempt",
  "mergeStage",
  "mergeEnded",
  "mergeLanded",
] as const satisfies readonly FactType[];
type Traced = (typeof TRACED_TYPES)[number];

/** A traced fact with its type, so a switch on the type knows its fields. */
type TracedFact = { [T in Traced]: Stored<T> & { readonly type: T } }[Traced];

/** Every traced fact, tagged with its type. */
const tagged = (facts: ReportFacts): TracedFact[] => [
  ...facts.runStarted.map((fact) => ({ ...fact, type: "runStarted" as const })),
  ...facts.runEnded.map((fact) => ({ ...fact, type: "runEnded" as const })),
  ...facts.slice.map((fact) => ({ ...fact, type: "slice" as const })),
  ...facts.sliceUpdate.map((fact) => ({ ...fact, type: "sliceUpdate" as const })),
  ...facts.sliceLink.map((fact) => ({ ...fact, type: "sliceLink" as const })),
  ...facts.roadmapPlaced.map((fact) => ({ ...fact, type: "roadmapPlaced" as const })),
  ...facts.agentState.map((fact) => ({ ...fact, type: "agentState" as const })),
  ...facts.role.map((fact) => ({ ...fact, type: "role" as const })),
  ...facts.handOff.map((fact) => ({ ...fact, type: "handOff" as const })),
  ...facts.verdict.map((fact) => ({ ...fact, type: "verdict" as const })),
  ...facts.message.map((fact) => ({ ...fact, type: "message" as const })),
  ...facts.ack.map((fact) => ({ ...fact, type: "ack" as const })),
  ...facts.belief.map((fact) => ({ ...fact, type: "belief" as const })),
  ...facts.resource.map((fact) => ({ ...fact, type: "resource" as const })),
  ...facts.claim.map((fact) => ({ ...fact, type: "claim" as const })),
  ...facts.waiting.map((fact) => ({ ...fact, type: "waiting" as const })),
  ...facts.release.map((fact) => ({ ...fact, type: "release" as const })),
  ...facts.renewal.map((fact) => ({ ...fact, type: "renewal" as const })),
  ...facts.mergeAttempt.map((fact) => ({ ...fact, type: "mergeAttempt" as const })),
  ...facts.mergeStage.map((fact) => ({ ...fact, type: "mergeStage" as const })),
  ...facts.mergeEnded.map((fact) => ({ ...fact, type: "mergeEnded" as const })),
  ...facts.mergeLanded.map((fact) => ({ ...fact, type: "mergeLanded" as const })),
];

/** Who did it, who it was to, and what slice it's about. */
interface Parties {
  readonly agent: string | null;
  readonly to: string | null;
  readonly slice: string | null;
}

const of = (agent: string | null, to: string | null = null, slice: string | null = null) => ({
  agent,
  to,
  slice,
});

/** The actor of the fact `id` names, as the first pass found it. */
const actorOf = (by: ById, id: string): string | null => by.get(id)?.agent ?? null;

/** Each type's parties: the actor is the fact's own agent field, else its author. */
const PARTIES: { readonly [T in Traced]: (fact: Stored<T>, by: ById) => Parties } = {
  runStarted: (fact) => of(fact.owner),
  runEnded: (fact, by) => of(actorOf(by, fact.run) ?? fact.author),
  slice: (fact) => of(fact.author, null, fact.slice),
  sliceUpdate: (fact) => of(fact.author, null, fact.slice),
  sliceLink: (fact) => of(fact.author, null, fact.slice),
  roadmapPlaced: (fact) => of(fact.author, null, fact.slice),
  agentState: (fact) => of(fact.agent, null, fact.slice),
  role: (fact) => of(fact.author, fact.agent),
  handOff: (fact) => of(fact.author, null, fact.slice),
  verdict: (fact, by) => of(fact.author, by.get(fact.handOff)?.author ?? null),
  message: (fact) => of(fact.from, fact.to, fact.slice),
  ack: (fact, by) => of(fact.by, actorOf(by, fact.message)),
  belief: (fact) => of(fact.author),
  resource: (fact) => of(fact.author),
  claim: (fact) => of(fact.holder),
  waiting: (fact) => of(fact.holder),
  release: (fact, by) => of(fact.by, actorOf(by, fact.claim)),
  renewal: (fact, by) => of(fact.by, actorOf(by, fact.claim)),
  mergeAttempt: (fact) => of(fact.author),
  mergeStage: (fact, by) => of(actorOf(by, fact.attempt) ?? fact.author),
  mergeEnded: (fact, by) => of(actorOf(by, fact.attempt) ?? fact.author),
  mergeLanded: (fact) => of(fact.author),
};

const partiesOf = <T extends Traced>(fact: Stored<T> & { readonly type: T }, by: ById): Parties =>
  PARTIES[fact.type](fact, by);

/** Where an event points: what it answers, acks, reviews, ends, renews or was served from. */
const named = (id: string | null, kind: string): [string, string][] =>
  id === null ? [] : [[id, kind]];

const none = (): [string, string][] => [];

/** Each type's links; a merge attempt's are to the hand-offs it merges. */
const LINKS: {
  readonly [T in Traced]: (fact: Stored<T>, facts: ReportFacts) => [string, string][];
} = {
  runStarted: none,
  runEnded: (fact) => named(fact.run, "ends"),
  slice: none,
  sliceUpdate: none,
  sliceLink: none,
  roadmapPlaced: none,
  agentState: none,
  role: none,
  handOff: none,
  verdict: (fact) => named(fact.handOff, "reviews"),
  message: (fact) => named(fact.replyTo, "replies-to"),
  ack: (fact) => named(fact.message, "acks"),
  belief: none,
  resource: none,
  claim: (fact) => named(fact.waited, "served"),
  waiting: none,
  release: (fact) => named(fact.claim, "releases"),
  renewal: (fact) => named(fact.claim, "renews"),
  mergeAttempt: (fact, facts) => handOffsOf(facts, tipsOf(fact.tips)).map((id) => [id, "merges"]),
  mergeStage: (fact) => [...named(fact.attempt, "stage-of"), ...named(fact.run, "ran")],
  mergeEnded: (fact) => named(fact.attempt, "ends"),
  mergeLanded: (fact) => named(fact.attempt, "lands"),
};

const linksOf = <T extends Traced>(
  fact: Stored<T> & { readonly type: T },
  facts: ReportFacts,
): [string, string][] => LINKS[fact.type](fact, facts);

type ById = ReadonlyMap<string, { readonly author: string | null; readonly agent: string | null }>;

/** What `dalbo report trace` is narrowed to: an agent (as actor or recipient), a slice. */
export interface TraceFilter {
  readonly agent: string | undefined;
  readonly slice: string | undefined;
}

/**
 * Every event agents and runs made, oldest first, each with its time, who did it, who it was to,
 * its slice, and the fact itself; and the links between them (a reply to its message, an ack to
 * what it acks, a verdict to its hand-off, a release to its claim). Enough to draw a timeline, a
 * sequence diagram, or a graph.
 */
export const buildTrace = (
  facts: ReportFacts,
  since: number | null,
  filter: TraceFilter,
): Trace => {
  const all = tagged(facts);
  const byId = new Map<string, { author: string | null; agent: string | null }>();
  for (const fact of all) {
    byId.set(fact.id, { author: fact.author, agent: null });
  }
  // Two passes: a fact's actor first, so an ack or a release can name whom it answers.
  for (const fact of all) {
    byId.set(fact.id, { author: fact.author, agent: partiesOf(fact, byId).agent });
  }
  const events: TraceEvent[] = all
    .map((fact) => {
      const { id, author, type, ...fields } = fact;
      return { id, at: fact.at, kind: type, author, ...partiesOf(fact, byId), fact: fields };
    })
    .filter(
      (event) =>
        inWindow(event.at, since) &&
        (filter.agent === undefined || event.agent === filter.agent || event.to === filter.agent) &&
        (filter.slice === undefined || event.slice === filter.slice),
    )
    .toSorted((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  const shown = new Set(events.map((event) => event.id));
  const links: TraceLink[] = all.flatMap((fact) =>
    shown.has(fact.id)
      ? linksOf(fact, facts)
          .filter(([to]) => shown.has(to))
          .map(([to, kind]) => ({ from: fact.id, to, kind }))
      : [],
  );
  const agents = new Set(events.flatMap((event) => [event.agent, event.to]));
  agents.delete(null);
  agents.delete("all");
  return {
    agents: [...agents].filter((agent) => agent !== null).toSorted(),
    events,
    links,
  };
};
