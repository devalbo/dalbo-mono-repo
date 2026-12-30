import type { Inferred } from "dalbo-brands";
import type {
  Agent,
  DalboFacts,
  FactType,
  HandedMade,
  HandedMaybe,
  HandedWrite,
  ReferenceFreeText,
  RepoId,
  RowId,
  RowKind,
  RowsRead,
} from "dalbo-facts";
import type { slikNamedSchema } from "#src/pages/templates/slikShapes.ts";
import type { LabelAsked } from "#src/sliks/label.ts";
import type { NewSliks as NewMessages } from "#src/sliks/queries/sliks.ts";
import type { Sent as SentAbout } from "#src/sliks/tx.ts";
import type { TxAsked } from "#src/sliks/txRefusals.ts";
import type { MessageKind } from "#src/sliks/messages/messageReads.contract.ts";
import type { MessagesRefusal } from "#src/sliks/messages/refusals.contract.ts";

/**
 * slice-049, messages' seam: the writes messages does for whoever has it. By cl-albo1, 2026-12-29, the third version. In
 * `packages/dalbo/src/sliks/messages/`, till the move. **This is the messages interface: a command uses it, and so does anything else in dalbo that sends one,**
 * with no command line and nothing printed. Public, with `messageReads.contract.ts` and the schemas the top reads values with, which are `typedTextSchema`,
 * `namedSchema` and `messageNamedSchema`, today's `slikNamedSchema`. `made.ts` gives `messageReads` and `messagesOf`, and one file of `dalbo` imports it.
 */

type Kind = FactType<DalboFacts>;
type MessageNamed = Inferred<typeof slikNamedSchema>;

/** A message as sent. What it's about isn't said again, since nobody reads it there. */
export type Sent = Omit<SentAbout, "about">;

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
      readonly who: P;
      readonly first: readonly MessageNamed[];
      readonly found: null;
      readonly made: HandedMade<DalboFacts, readonly Sent[]>;
      readonly refusal: MessagesRefusal;
    }
  >;
  readonly label: (asked: LabelAsked) => HandedWrite<
    DalboFacts,
    "slikWritten" | "slikAddressedTo" | "rowLabelled",
    {
      readonly who: P;
      readonly first: null;
      readonly found: null;
      readonly made: HandedMade<DalboFacts, null>;
      readonly refusal: MessagesRefusal;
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
      readonly who: P;
      readonly first: readonly MessageNamed[];
      readonly found: NewMessages;
      readonly made: HandedMaybe<DalboFacts, NewMessages>;
      readonly refusal: MessagesRefusal;
    }
  >;
}

/** What `made.ts` has beside `messageReads`. */
export type MessagesOf = <P extends WhoRuns, K extends Kind>(
  given: MessagesGiven<P, K>,
) => Messages<P, K>;
