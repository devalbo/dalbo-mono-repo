import {
  type Agent,
  type DalboFacts,
  rowIdSchema,
  type StoredOf,
  type Timestamp,
} from "dalbo-facts";
import { type SliceFacts, stateOf } from "#src/commands/sliceView.ts";
import type { SlikRows } from "#src/pages/sliks.ts";
import { POLL_CHECKS, POLL_LOOKS } from "#src/poll/pollWords.ts";
import { type Ran, sinceOf } from "#src/sliks/queries/since.ts";
import { newSliks } from "#src/sliks/queries/sliks.ts";
import {
  type ClankerRow,
  clankerRowSchema,
  type ClankersInOrder,
  type LastAbout,
} from "./clankers.contract.ts";

/** Every clanker and whom to poll (slice-046c), from the rows: who's shown, each one's row, and their order. Pure. */

/** What the rows are made from. */
export interface ClankerFacts {
  /** Each run of the repo's, those still waiting for the store among them (Design 2). */
  readonly runs: readonly Ran[];
  readonly sliks: SlikRows;
  readonly highlights: readonly StoredOf<DalboFacts, "slikHighlighted">[];
  readonly slices: SliceFacts;
}

/** The runs that are something `agent` did: all of its own but a `poll --check`, which a hook runs (Design 3). */
const didBy = ({ runs }: ClankerFacts, agent: Agent) =>
  runs.filter((run) => run.author === agent && POLL_CHECKS(run) === null);

/** The slice `agent`'s last message is about, and where that stands; null where it names none. */
const lastAboutOf = (facts: ClankerFacts, agent: Agent): LastAbout | null => {
  const last = facts.sliks.sliks
    .filter(({ writer }) => writer === agent)
    .toSorted((one, other) => other.number - one.number)
    .at(0);
  const about = facts.highlights.find(({ slikId }) => String(slikId) === last?.id);
  const added = facts.slices.sliceAdded.find(({ id }) => rowIdSchema.parse(id) === about?.aboutId);
  if (added === undefined) return null;
  return { slice: added.sliceId, state: stateOf(facts.slices, added.sliceId) };
};

/** One agent's row, whoever it is: `status --agent` shows any (Design 7). */
export const clankerRowOf = (facts: ClankerFacts, agent: Agent): ClankerRow =>
  clankerRowSchema.parse({
    agent,
    polledAt: sinceOf(facts.runs, agent, POLL_LOOKS),
    unread: newSliks(facts.sliks, agent).length,
    didAt:
      didBy(facts, agent)
        .map(({ ran }) => ran.startedAt)
        .toSorted()
        .at(-1) ?? null,
    lastAbout: lastAboutOf(facts, agent),
  });

/** Whether an agent is a clanker, by its name, as every one's begins (Design 4). */
const isClanker = (agent: Agent) => agent.startsWith("cl-");

/** Each clanker that ran a command since `from`, or has a message unread that was sent since it (Design 4). */
export const clankersSince = (facts: ClankerFacts, from: Timestamp): readonly ClankerRow[] => {
  const authors = facts.runs.flatMap(({ author }) => (author === null ? [] : [author]));
  const named = new Set([...authors, ...[...facts.sliks.to.values()].flat()]);
  return [...named]
    .filter((agent) => isClanker(agent))
    .map((agent) => clankerRowOf(facts, agent))
    .filter(
      ({ agent, didAt }) =>
        (didAt !== null && didAt >= from) ||
        newSliks(facts.sliks, agent).some(({ page }) => page.at >= from),
    );
};

/** Those with any unread before those with none. */
const unreadFirst = ({ unread }: ClankerRow) => (unread > 0 ? 0 : 1);

/** Its last poll, to sort by: never polled is before any time, as nothing is before any word. */
const polledFirst = ({ polledAt }: ClankerRow) => polledAt ?? "";

export const clankersInOrder: ClankersInOrder = (rows) =>
  rows.toSorted(
    (one, other) =>
      unreadFirst(one) - unreadFirst(other) ||
      polledFirst(one).localeCompare(polledFirst(other)) ||
      one.agent.localeCompare(other.agent, "en"),
  );
