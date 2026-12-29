import type {
  Context,
  Keyed,
  Member,
  Named,
  Node,
  Quasi,
  Text,
  Value,
  Written,
} from "#src/partRules/nodes.ts";
import { type StoreNaming, storeWordSchema } from "#src/partRules/storeNamed.contract.ts";

/**
 * The rule that finds each place a store is named (slice-062e, Design 6), in partRulesPlugin.ts beside the other. It says every one, as
 * `<what it is>: <the word>`; found.ts reads them, and report.ts judges by the table. What each kind is, is in the contract.
 */

type Is = StoreNaming["is"];

/** Every word that asks for a store, though it's no store's own name, wherever it's a name in the code. */
const ASKING: ReadonlyMap<Text, Is> = new Map<Text, Is>([
  ["JSONL_FS", "value"],
  ["openJson", "opens"],
  ["openSqlite", "opens"],
  ["openEvolu", "opens"],
  ["jsonRootOf", "json-root"],
  ["jsonRootIn", "json-root"],
  ["jsonRoot", "json-root"],
]);
const STORES: ReadonlySet<Text> = new Set<Text>(storeWordSchema.options);

/** A name, where it starts: `{ JSONL_FS }` is two nodes at one place, and one naming. */
interface Placed extends Node {
  readonly name: Text;
  readonly start: Value;
}
/** A key, which is a name or a text. */
type Key = Named & Pick<Written, "quasis">;
interface MaybeWorkedOut {
  readonly computed?: Value;
}
/** One name of an import or an export, which may be written as a text. */
interface Taken extends Node {
  readonly imported?: Named;
  readonly local: Named;
}
interface Quoted extends Node {
  readonly quasis: readonly Quasi[];
}

/** What a text comes to, with nothing put in it; null for one that has. */
const wholeOf = (quasis: readonly Quasi[]): Text | null => {
  const [only, ...more] = quasis;
  return only === undefined || more.length > 0 ? null : String(only.value.cooked);
};

/** A key that's written as a text, as `seen["sqlite"]` is; null for a name. */
const quotedKey = ({ type, value, quasis }: Key): Text | null =>
  type === "Literal" ? String(value) : wholeOf(quasis ?? []);

/** Where what's found is said, and the texts that are keys, each met before the text itself is. */
interface Saying {
  readonly say: (node: Node, is: Is, word: Text) => void;
  readonly keys: { readonly add: (node: Node) => void; readonly has: (node: Node) => boolean };
}

/** Each key, whether it's written or read. */
const keysIn = ({ say, keys }: Saying) => {
  const keyed = (node: Key, { computed }: MaybeWorkedOut): void => {
    const quoted = quotedKey(node);
    if (quoted !== null) keys.add(node);
    const name = quoted ?? String(node.name);
    const workedOut = quoted === null && String(computed) === "true";
    if (STORES.has(name) && !workedOut) say(node, "key", name);
    // One that isn't quoted is said where each name is.
    const is = ASKING.get(quoted ?? "");
    if (is !== undefined) say(node, is, name);
  };
  const byKey = (node: Keyed & MaybeWorkedOut): void => {
    keyed(node.key, node);
  };
  return {
    Property: byKey,
    PropertyDefinition: byKey,
    MethodDefinition: byKey,
    TSPropertySignature: byKey,
    TSMethodSignature: byKey,
    MemberExpression: (node: Member & MaybeWorkedOut) => {
      keyed(node.property, node);
    },
    ImportSpecifier: ({ imported }: Taken) => {
      if (imported?.type === "Literal") keyed(imported, {});
    },
    ExportSpecifier: ({ local }: Taken) => {
      if (local.type === "Literal") keyed(local, {});
    },
  };
};

/** Each text that's a store's name and no key. */
const textsIn = ({ say, keys }: Saying) => {
  const said = (node: Node, text: Text | null): void => {
    if (text !== null && STORES.has(text) && !keys.has(node)) say(node, "value", text);
  };
  const whole = (node: Quoted): void => {
    said(node, wholeOf(node.quasis));
  };
  return {
    Literal: (node: Written) => {
      said(node, String(node.value));
    },
    TemplateLiteral: whole,
    TSTemplateLiteralType: whole,
  };
};

/** Each name that asks for a store. */
const namesIn = ({ say }: Pick<Saying, "say">) => {
  const places = new Set<Text>();
  return {
    Identifier: (node: Placed) => {
      const is = ASKING.get(node.name);
      const place = String(node.start);
      if (is === undefined || places.has(place)) return;
      places.add(place);
      say(node, is, node.name);
    },
  };
};

type Listening = ReturnType<typeof keysIn> &
  ReturnType<typeof textsIn> &
  ReturnType<typeof namesIn>;

export const storeNamed = {
  create: ({ report }: Context): Listening => {
    const say: Saying["say"] = (node, is, word) => {
      report({ node, message: `${is}: ${word}` });
    };
    const saying = { say, keys: new Set<Node>() };
    return { ...keysIn(saying), ...textsIn(saying), ...namesIn(saying) };
  },
};
