import type { FilePath } from "../../../src/adapters/ports.ts";
import { lineBreak, message, value } from "@optique/core/message";
import { type CommandResult, failed, succeeded } from "../../../src/commands/result.ts";
import type { Made, Signing, Unmade } from "../../../src/commands/signing.ts";
import type { AgentName, Timestamp } from "../../../src/facts/kinds/brands.ts";
import { factId } from "../../../src/facts/factId.ts";
import {
  type DalboFacts,
  type FactId,
  type FactOf,
  factOfSchema,
  FACTS,
} from "../../../src/facts/schema.ts";
import { type ReportedLine, reportedLineSchema } from "../migrate.contract.ts";
import type { HeaderRead } from "../read/header.ts";
import type { BoxAt } from "./boxes.ts";
import type { InboxLineAt } from "./inbox.ts";
import { keyOf, type MessagesAt, NOBODY } from "./messages.ts";
import { type Lookup, outcomeOf } from "./outcomes.ts";
import { heldApart, messageDiffers } from "./held.ts";
import { differencesOf, type OwnMessage, pageRowsOf, type Unlisted } from "./roundTrip.ts";
import { devalboFated, type InboxFated, inboxFated } from "./seens.ts";

/**
 * A run's rows, made under the store's held write (the contract's answers 2, 4, 10 and 47): the author's messages,
 * then their relations, then its reads, each kind written only where its key isn't there: a message by writer and
 * number, a relation by its message, word and target, a seen by message and reader, never by fact id. A relation or
 * read whose message has no row yet waits, for the author's next run. devalbo's run writes its reads alone. A message
 * the store holds otherwise than its file stops the run first, `MESSAGE_DIFFERS` (answer 65, 5).
 */

const FACT = factOfSchema(FACTS);
type Fact = FactOf<DalboFacts>;

/** What a run read before the store: whose, its box, every message at the commit, its inbox's lines. */
export interface RunRead {
  readonly author: AgentName;
  readonly box: BoxAt | null;
  readonly messages: MessagesAt;
  readonly owners: ReadonlySet<string>;
  readonly agents: ReadonlySet<string>;
  readonly lines: readonly InboxLineAt[];
}

/** A relation a header names, and where its target stands. */
export interface RelationNamed {
  readonly path: FilePath;
  readonly relation: HeaderRead["relations"][number]["relation"];
  readonly header: HeaderRead;
  readonly outcome: ReturnType<typeof outcomeOf>;
  readonly target: HeaderRead["relations"][number]["targets"][number];
}

/** What making the rows worked out, for the report and its counts. */
export interface RunMade {
  /** When it was made: the run's time. */
  readonly at: Timestamp;
  /** The messages, relations and seens written; a message's rows to each it's to aren't counted apart. */
  readonly written: number;
  /** The author's messages with a row, after this run. */
  readonly rows: number;
  readonly relations: readonly RelationNamed[];
  readonly reads: InboxFated;
  /** Each of the author's messages rendered back from the rows, where it differs from its file (part 6). */
  readonly differences: Awaited<ReturnType<typeof differencesOf>>["differences"];
}

/** The author's messages, each with its relations that have a row, as the round trip compares them. */
const ownMessages = (run: RunRead, relations: readonly RelationNamed[]): readonly OwnMessage[] =>
  ownHeaders(run).map(({ path, header }) => {
    const its = relations.filter((named) => named.header === header);
    const rows = its.filter(({ outcome }) => outcome.kind === "row");
    return {
      path,
      header,
      related: new Set(
        rows.map(({ relation, target }) => `${relation} ${target.writer} ${String(target.number)}`),
      ),
      unrelated: rows.length < its.length,
    };
  });

/** The author's messages whose headers were read: each file's own. */
const ownHeaders = (run: RunRead): readonly { path: FilePath; header: HeaderRead }[] =>
  (run.box?.messages ?? []).flatMap((file) => {
    const at = run.messages.get(keyOf(run.author, file.number));
    return at?.file === file && at.header.kind === "read"
      ? [{ path: file.path, header: at.header }]
      : [];
  });

/** A message's rows: written, and to each but nobody; its id, as the store gives it. */
const messageFacts = async (signing: Signing, header: HeaderRead) => {
  const atTime = header.time;
  const written = FACT.parse({
    type: "slikWritten",
    repoId: signing.repoId,
    atTime,
    writtenByAgent: signing.me,
    slikNumber: header.number,
    slikText: header.text.replace(/\n$/u, ""),
  });
  const id = await factId(written, signing.me);
  const to = header.to.filter((name) => name !== NOBODY);
  const addressed = to.map((toAgent) =>
    FACT.parse({ type: "slikAddressedTo", atTime, slikId: id, toAgent }),
  );
  return { id, facts: [written, ...addressed] };
};

/** Every message with a row, by key, and the facts of the author's not there yet. */
const messagesMade = async (signing: Signing, run: RunRead) => {
  const held = new Map<string, FactId>();
  for (const row of await signing.store.list("slikWritten")) {
    held.set(keyOf(row.writtenByAgent, row.slikNumber), row.id);
  }
  const facts: Fact[] = [];
  let written = 0;
  for (const { header } of ownHeaders(run)) {
    const key = keyOf(header.writer, header.number);
    if (held.has(key)) continue;
    const made = await messageFacts(signing, header);
    held.set(key, made.id);
    facts.push(...made.facts);
    written += 1;
  }
  return { held, facts, written };
};

/** The author's relations, each target's outcome, and the facts of those not there yet. */
const relationsMade = async (signing: Signing, run: RunRead, lookup: Lookup) => {
  const there = new Set(
    (await signing.store.list("slikRelatesTo")).map(
      (row) => `${row.slikId} ${row.relation} ${row.toSlikId}`,
    ),
  );
  const relations: RelationNamed[] = [];
  const facts: Fact[] = [];
  for (const { path, header } of ownHeaders(run)) {
    const slikId = lookup.held.get(keyOf(header.writer, header.number));
    for (const { relation, targets } of header.relations) {
      for (const target of targets) {
        const outcome = outcomeOf(lookup, target.writer, target.number);
        relations.push({ path, relation, header, outcome, target });
        const key = `${String(slikId)} ${relation} ${outcome.kind === "row" ? outcome.id : ""}`;
        if (outcome.kind !== "row" || there.has(key)) continue;
        there.add(key);
        facts.push(
          FACT.parse({
            type: "slikRelatesTo",
            atTime: header.time,
            slikId,
            toSlikId: outcome.id,
            relation,
          }),
        );
      }
    }
  }
  return { relations, facts };
};

/** The author's reads, and the facts of those not there yet. */
const readsMade = async (signing: Signing, run: RunRead, lookup: Lookup) => {
  const reads =
    run.author === "devalbo"
      ? devalboFated(lookup, run.author, signing.at)
      : inboxFated(lookup, run.author, run.lines);
  const there = new Set(
    (await signing.store.list("slikSeen")).map((row) => `${row.slikId} ${row.seenByAgent}`),
  );
  const facts = reads.seens
    .filter(({ id }) => !there.has(`${id} ${run.author}`))
    .map(({ id, at }) =>
      FACT.parse({ type: "slikSeen", atTime: at, slikId: id, seenByAgent: run.author }),
    );
  return { reads, facts };
};

/** The rows of a run, made with the store's: messages, then relations, then reads; nothing where all are there. */
/** The run refused: each header no reason explains, as written and as rendered; nothing written (answer 60, Q5). */
const differenceUnlisted = (unlisted: readonly Unlisted[]): CommandResult<never> =>
  failed("DIFFERENCE_UNLISTED", [
    ...message`a header that differs from its page for no reason on the list`,
    ...unlisted.flatMap(
      ({ path, written, rendered }) =>
        message`${lineBreak()}${value(path)}${lineBreak()}  written:  ${written}${lineBreak()}  rendered: ${rendered}`,
    ),
    ...message`${lineBreak()}nothing was written: a reason found is a contract question (answer 18)`,
  ]);

export const runMaking =
  (run: RunRead) =>
  async (signing: Signing): Promise<CommandResult<Made<RunMade> | Unmade<RunMade>>> => {
    const apart = await heldApart(signing.store, ownHeaders(run));
    if (apart.length > 0) return messageDiffers(apart);
    const messages = await messagesMade(signing, run);
    const lookup: Lookup = { ...run, held: messages.held };
    const relations = await relationsMade(signing, run, lookup);
    const reads = await readsMade(signing, run, lookup);
    const rows = ownHeaders(run).length;
    const facts = [...messages.facts, ...relations.facts, ...reads.facts];
    const pageRows = await pageRowsOf(signing, facts);
    const { differences, unlisted } = await differencesOf(
      pageRows,
      ownMessages(run, relations.relations),
    );
    if (unlisted.length > 0) return differenceUnlisted(unlisted);
    const [first, ...rest] = facts;
    const extra: RunMade = {
      at: signing.at,
      written: messages.written + relations.facts.length + reads.facts.length,
      rows,
      relations: relations.relations,
      reads: reads.reads,
      differences,
    };
    return succeeded({ facts: first === undefined ? null : [first, ...rest], extra });
  };

/** A line a report quotes for a relation: the header whole, as written. */
export const relationLine = ({ header }: RelationNamed): ReportedLine =>
  reportedLineSchema.parse(header.whole);
