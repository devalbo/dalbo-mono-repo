import type { Inferred } from "dalbo-brands";
import type {
  Agent,
  Answered,
  DalboFacts,
  FactType,
  FieldValue,
  FileText,
  HandedMade,
  HandedMaybe,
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
import type { SlikRows as MessageRows } from "#src/pages/sliks.ts";
import type { MessagePage, slikNamedSchema } from "#src/pages/templates/slikShapes.ts";
import type { LabelAsked, SlikReference as MessageReference } from "#src/sliks/label.ts";
import type { Told } from "#src/sliks/queries/since.ts";
import type { NewSliks as NewMessages, Owed, Receipts } from "#src/sliks/queries/sliks.ts";
import type {
  Listed,
  SliksFilter as MessagesFilter,
  Unread,
} from "#src/sliks/queries/views.contract.ts";
import type { Sent as SentAbout } from "#src/sliks/tx.ts";
import type { TxAsked } from "#src/sliks/txRefusals.ts";
import type { MessagesRefusal } from "#src/sliks/messages/refusals.contract.ts";

/**
 * slice-049, messages' seam: what messages does for whoever has it. By cl-albo1, 2026-12-29, the second version. In
 * `packages/dalbo/src/sliks/messages/`, till the move. This file is what's public: shapes, and the schemas the top reads values with, which are
 * `typedTextSchema`, `namedSchema` and `messageNamedSchema`, today's `slikNamedSchema`. `made.ts` gives `messageReads` and `messagesOf`, and one
 * file of `dalbo` imports it. The shapes it names here come into its folder as it's built, by the names they have here; `Told` goes to `facts`.
 */

type Kind = FactType<DalboFacts>;
type MessageNamed = Inferred<typeof slikNamedSchema>;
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
export type AnyRow = Readonly<Record<PropertyKey, FieldValue>>;

/** A message as sent. What it's about isn't said again, since nobody reads it there. */
export type Sent = Omit<SentAbout, "about">;

/** The seen marks a poll and `sliks rx` make of what they showed: for `poll`, which joins messages with slices and so is the top's. */
export interface SeenMarks {
  /** A mark for each shown that's still there and not marked since: asked under the lock. */
  readonly made: (
    agent: Agent,
    shown: NewMessages,
    by: {
      readonly rows: RowsRead<DalboFacts, "slikWritten" | "slikSeen">;
      readonly at: Timestamp;
    },
  ) => HandedMaybe<DalboFacts, null>["facts"];
  readonly notMade: (locked: StoreLockedOf, shown: NewMessages) => MessagesRefusal;
}

/** The pages, each its text; null where no row puts it there. */
export interface MessagePages {
  readonly message: (rows: MessageRows, writer: Agent, number: SlikNumber) => FileText | null;
  readonly inbox: (rows: MessageRows, agent: Agent) => FileText | null;
  readonly index: (rows: MessageRows, writer: Agent, to: Agent) => FileText | null;
}

/** What messages says of rows it's given. Nothing is asked of a file, a store, a clock or the environment. */
export interface MessageReads {
  readonly kinds: readonly MessageKind[];
  readonly rowsOf: (rows: readonly AnyRow[]) => MessageRows;
  /** The rows, once every file in a box has its own; `files` listed before the rows are read. */
  readonly rowsIfBoxesRead: (
    rows: RowsRead<DalboFacts, MessageKind>,
    files: readonly MessageNamed[],
  ) => OrRefused<MessageRows>;
  readonly referenceOf: (named: ReferenceFreeText) => OrRefused<MessageReference>;
  readonly newTo: (rows: MessageRows, agent: Agent) => NewMessages;
  readonly owedBy: (rows: MessageRows, agent: Agent) => Owed;
  readonly receiptsFor: (rows: MessageRows, agent: Agent, told: Told) => Receipts;
  readonly lastSeenBy: (rows: MessageRows, agent: Agent) => MessageNamed | null;
  /** `others`, agents that count though no message names them: the slices' owners, at the top. */
  readonly unread: (rows: MessageRows, others: readonly Agent[]) => Unread;
  readonly listed: (rows: MessageRows, filter: MessagesFilter) => Listed;
  /** A message as `sliks rx` shows it, and as its page has it. */
  readonly linesOf: (page: MessagePage) => readonly ShownWords[];
  readonly pages: MessagePages;
  readonly marks: SeenMarks;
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
  readonly boxFiles: (who: P) => Promise<readonly MessageNamed[]>;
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
      first: readonly MessageNamed[];
      found: null;
      made: HandedMade<DalboFacts, readonly Sent[]>;
      refusal: MessagesRefusal;
    }
  >;
  readonly label: (asked: LabelAsked) => HandedWrite<
    DalboFacts,
    "slikWritten" | "slikAddressedTo" | "rowLabelled",
    {
      who: P;
      first: null;
      found: null;
      made: HandedMade<DalboFacts, null>;
      refusal: MessagesRefusal;
    }
  >;
  /** `show` is given what's new before the lock; then a mark for each it was given. */
  readonly take: (
    agent: Agent,
    show: (taken: NewMessages) => void,
  ) => HandedWrite<
    DalboFacts,
    MessageKind,
    {
      who: P;
      first: readonly MessageNamed[];
      found: NewMessages;
      made: HandedMaybe<DalboFacts, NewMessages>;
      refusal: MessagesRefusal;
    }
  >;
}

/** `made.ts`'s one function. */
export type MessagesOf = <P extends WhoRuns, K extends Kind>(
  given: MessagesGiven<P, K>,
) => Messages<P, K>;
