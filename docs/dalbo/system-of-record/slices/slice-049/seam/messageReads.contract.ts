import type { Inferred, ShownWords } from "dalbo-brands";
import type {
  Agent,
  AnsweredOrRefused,
  DalboFacts,
  FieldValue,
  FileText,
  HandedMaybe,
  ReferenceFreeText,
  RowsRead,
  SlikNumber,
  StoreLockedOf,
  Timestamp,
} from "dalbo-facts";
import { z } from "zod";
import type { SlikRows as MessageRows } from "#src/pages/sliks.ts";
import type { MessagePage, slikNamedSchema } from "#src/pages/templates/slikShapes.ts";
import type { SlikReference as MessageReference } from "#src/sliks/label.ts";
import type { Told } from "#src/sliks/queries/since.ts";
import type { NewSliks as NewMessages, Owed, Receipts } from "#src/sliks/queries/sliks.ts";
import type {
  Listed,
  SliksFilter as MessagesFilter,
  Unread,
} from "#src/sliks/queries/views.contract.ts";
import type { MessagesRefusal } from "#src/sliks/messages/refusals.contract.ts";

/**
 * slice-049, messages' seam: what messages says of rows it's given. By cl-albo1, 2026-12-29, out of `messages.contract.ts`, whose second version had both. In
 * `packages/dalbo/src/sliks/messages/`, till the move, and public, as that is. The shapes it names come into its folder as it's built, by the
 * names they have here; `Told` goes to `facts`.
 */

export type MessageNamed = Inferred<typeof slikNamedSchema>;
type OrRefused<T> = AnsweredOrRefused<T, MessagesRefusal>;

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
