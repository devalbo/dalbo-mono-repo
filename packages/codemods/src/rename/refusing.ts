import type { RepoPath } from "dalbo-limits";
import type { SourceFile } from "ts-morph";
import { codeLineSchema } from "#src/codemod.contract.ts";
import type { MovingRefused } from "#src/moving.contract.ts";
import { askedWrongly } from "#src/run/askedWrongly.ts";
import { type Declared, isLanguages } from "./declared.ts";
import type { Named, NamedPlace, RenameAsked } from "./places.ts";
import { isSchemasKey } from "./schemaKeys.ts";
import { type InTheWay, takenMember, takenName } from "./taken.ts";

/** Why a name can't be changed, with everything that's in the way (slice-064b, Design 3). */

/** What a rename has found, before it changes anything. */
export interface Looked {
  readonly asked: RenameAsked;
  readonly declared: Declared;
  readonly places: ReadonlyMap<SourceFile, readonly NamedPlace[]>;
  /** A file's path from the root. */
  readonly pathOf: (file: SourceFile) => RepoPath;
}

type Places = Extract<MovingRefused, { readonly refused: "a-schemas-key" }>["places"];

/** Where each is, a line once. */
export const linesOf = (nodes: readonly InTheWay[], pathOf: Looked["pathOf"]): Places => {
  const lines = nodes.map((node) => ({
    file: pathOf(node.getSourceFile()),
    line: codeLineSchema.parse(node.getStartLineNumber()),
  }));
  return [...new Map(lines.map((place) => [`${place.file}:${place.line}`, place])).values()];
};

export const schemaKeysIn = ({ asked, places }: Looked): readonly Named[] =>
  [...places.values()]
    .flat()
    .filter((place) => asked.of !== null && isSchemasKey(place))
    .map(({ node }) => node);

/** What isn't ours to change: a package's, or the language's own. */
const isOthers = (file: SourceFile) => file.isInNodeModules() || file.isFromExternalLibrary();

const wrongly = ({ asked, places }: Looked): MovingRefused | null => {
  const { of, name, to } = asked;
  if (of === null && isLanguages(to)) return askedWrongly(`${to} is a word of the language's own`);
  return [...places.keys()].some((file) => isOthers(file))
    ? askedWrongly(`${name} is a package's name for it too, and that isn't ours to change`)
    : null;
};

const taken = (looked: Looked): MovingRefused | null => {
  const { asked, declared, places, pathOf } = looked;
  const inTheWay =
    asked.of === null
      ? takenName(declared.nodes, places, asked)
      : takenMember(declared.nodes, asked);
  return inTheWay.length === 0
    ? null
    : { refused: "name-taken", places: linesOf(inTheWay, pathOf) };
};

const schemas = (looked: Looked): MovingRefused | null => {
  const keys = looked.asked.withSchemaKeys ? [] : schemaKeysIn(looked);
  return keys.length === 0
    ? null
    : { refused: "a-schemas-key", places: linesOf(keys, looked.pathOf) };
};

/** Null: it can be changed. */
export const refusalOf = (looked: Looked): MovingRefused | null =>
  looked.declared.nodes.length === 0
    ? { refused: "no-such-name", file: looked.asked.file }
    : (wrongly(looked) ?? taken(looked) ?? schemas(looked));
