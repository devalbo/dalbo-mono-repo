import type { Inferred } from "dalbo-brands";
import type {
  Agent,
  Answered,
  DalboFacts,
  FactType,
  FileText,
  HandedMade,
  HandedWrite,
  ReferenceFreeText,
  RepoId,
  RowId,
  RowKind,
  RowsRead,
  SlikNumber,
  StoreLockedOf,
  Timestamp,
} from "dalbo-facts";
import type { ShownWords } from "dalbo-brands";
import { z } from "zod";
import type { SlikRows } from "#src/pages/sliks.ts";
import type { MessagePage, slikNamedSchema } from "#src/pages/templates/slikShapes.ts";
import type { LabelAsked, SlikReference } from "#src/sliks/label.ts";
import type { LookedFor, Ran, Told } from "#src/sliks/queries/since.ts";
import type { NewSliks, Owed, Receipts } from "#src/sliks/queries/sliks.ts";
import type { Listed, SliksFilter, Unread } from "#src/sliks/queries/views.contract.ts";
import type { Sent } from "#src/sliks/tx.ts";
import type { TxAsked } from "#src/sliks/txRefusals.ts";
import type { MessagesRefusal } from "#src/messages/refusals.contract.ts";

/**
 * slice-049, messages' seam: what messages does for whoever has it. By cl-albo1, 2026-12-29, the first version. In
 * `packages/dalbo/src/messages/`, till the move. Two entries: this one, shapes alone, for every file at the top; and `made.ts`, which gives
 * `messageReads` and `messagesOf`, and which one file of `dalbo` imports. The shapes it names here are moved into it as it's built.
 */

type Kind = FactType<DalboFacts>;
type SlikNamed = Inferred<typeof slikNamedSchema>;
type OrRefused<T> = Answered<T, MessagesRefusal>;

/** The kinds of row a message is read from. */
export const messageKindSchema = z.enum([
  "slikWritten",
  "slikAddressedTo",
  "slikSeen",
  "slikRelatesTo",
  "rowLabelled",
]);
export type MessageKind = Inferred<typeof messageKindSchema>;

/** A row as a page's maker has it, of any kind: slice-062c's `PageRow`, by its shape, since messages uses no store's package. */
export type AnyRow = Readonly<Record<PropertyKey, z.core.util.JSONType>>;

/** The marks a poll and `sliks rx` make of what they showed: for `poll`, which joins messages with slices and so is the top's. */
export interface Marks {
  /** A mark for each shown that's still there and not marked since: asked under the lock. */
  readonly made: (
    agent: Agent,
    shown: NewSliks,
    by: {
      readonly rows: RowsRead<DalboFacts, "slikWritten" | "slikSeen">;
      readonly at: Timestamp;
    },
  ) => HandedMade<DalboFacts, null>["facts"];
  readonly notMade: (locked: StoreLockedOf, shown: NewSliks) => MessagesRefusal;
}

/** The pages, each its text; null where no row puts it there. */
export interface MessagePages {
  readonly message: (rows: SlikRows, writer: Agent, number: SlikNumber) => FileText | null;
  readonly inbox: (rows: SlikRows, agent: Agent) => FileText | null;
  readonly index: (rows: SlikRows, writer: Agent, to: Agent) => FileText | null;
}

/** What messages says of rows it's given. Nothing is asked of a file, a store, a clock or the environment. */
export interface MessageReads {
  readonly kinds: readonly MessageKind[];
  readonly rowsOf: (rows: readonly AnyRow[]) => SlikRows;
  /** The rows, once every file in a box has its own; `files` listed before the rows are read. */
  readonly held: (
    rows: RowsRead<DalboFacts, MessageKind>,
    files: readonly SlikNamed[],
  ) => OrRefused<SlikRows>;
  readonly referenceOf: (named: ReferenceFreeText) => OrRefused<SlikReference>;
  readonly newTo: (rows: SlikRows, agent: Agent) => NewSliks;
  readonly owedBy: (rows: SlikRows, agent: Agent) => Owed;
  readonly receiptsFor: (rows: SlikRows, agent: Agent, told: Told) => Receipts;
  readonly lastSeenBy: (rows: SlikRows, agent: Agent) => SlikNamed | null;
  /** `others`, agents that count though no message names them: the slices' owners, at the top. */
  readonly unread: (rows: SlikRows, others: readonly Agent[]) => Unread;
  readonly listed: (rows: SlikRows, filter: SliksFilter) => Listed;
  /** When an agent last looked, and what a look tells: `slices --changed` asks both of its own rows. */
  readonly lastLook: (runs: readonly Ran[], agent: Agent, lookedFor: LookedFor) => Timestamp | null;
  readonly tells: (told: Told, at: Timestamp) => boolean;
  /** A message as `sliks rx` shows it, and as its page has it. */
  readonly linesOf: (page: MessagePage) => readonly ShownWords[];
  readonly pages: MessagePages;
  readonly marks: Marks;
}

/** Who runs a command, as far as messages asks. */
export interface WhoRuns {
  readonly me: Agent;
  readonly repoId: RepoId;
}

/** What a message may be about that isn't a message, as the giver reads its name. */
export type AboutRead =
  | { readonly is: "there"; readonly kind: RowKind; readonly id: RowId }
  /** A name of the giver's own form, and nothing by it. */
  | { readonly is: "not-there" }
  /** Not a name of the giver's form: messages then reads it as a message's. */
  | { readonly is: "not-its-form" };

/** What messages is given. `P` is who runs it, with whatever of the giver's own goes along unread; `K`, the kinds `about` reads. */
export interface MessagesGiven<P extends WhoRuns, K extends Kind> {
  /** The messages with a file in any box, listed before a row is read. */
  readonly boxFiles: (who: P) => Promise<readonly SlikNamed[]>;
  readonly about: {
    readonly kinds: readonly K[];
    readonly named: (name: ReferenceFreeText, rows: RowsRead<DalboFacts, K>, who: P) => AboutRead;
  };
}

/** The writes, each handed over. */
export interface Messages<P extends WhoRuns, K extends Kind> {
  /** Each message's number is its writer's last and one more, by the rows under the lock; all of them in one write. */
  readonly send: (asked: TxAsked) => HandedWrite<
    DalboFacts,
    "slikWritten" | K,
    {
      who: P;
      first: readonly SlikNamed[];
      found: null;
      extra: readonly Sent[];
      refusal: MessagesRefusal;
    }
  >;
  readonly label: (
    asked: LabelAsked,
  ) => HandedWrite<
    DalboFacts,
    "slikWritten" | "slikAddressedTo" | "rowLabelled",
    { who: P; first: null; found: null; extra: null; refusal: MessagesRefusal }
  >;
  /** `show` is given what's new before the lock; then a mark for each it was given. */
  readonly take: (
    agent: Agent,
    show: (taken: NewSliks) => void,
  ) => HandedWrite<
    DalboFacts,
    MessageKind,
    {
      who: P;
      first: readonly SlikNamed[];
      found: NewSliks;
      extra: NewSliks;
      refusal: MessagesRefusal;
    }
  >;
}

/** `made.ts`'s one function. */
export type MessagesOf = <P extends WhoRuns, K extends Kind>(
  given: MessagesGiven<P, K>,
) => Messages<P, K>;
