import type { Inferred } from "dalbo-brands";
import {
  type Identifier,
  type RenameLocation,
  type SourceFile,
  type StringLiteral,
  SyntaxKind,
} from "ts-morph";
import type { renameAskedSchema } from "#src/moving.contract.ts";
import type { Edit } from "#src/sweeps/edits.ts";

/** Every place a name is written, and what each becomes (slice-064b, Design 1). */

export type RenameAsked = Inferred<typeof renameAskedSchema>;

/** A name where it's written: a key's may be in quotes. */
export type Named = Pick<
  Identifier | StringLiteral,
  | "getParentIfKind"
  | "getParentOrThrow"
  | "getProject"
  | "getSourceFile"
  | "getStart"
  | "getStartLineNumber"
  | "getText"
  | "getType"
>;

/** One place that has the name. */
export interface NamedPlace {
  readonly file: SourceFile;
  readonly node: Named;
  readonly edit: Edit;
}

/** `const { opened } = …`: the key and the name in one, in what's taken apart. */
export const isTakenShort = (node: Pick<Named, "getParentIfKind">): boolean => {
  const taken = node.getParentIfKind(SyntaxKind.BindingElement);
  return (
    taken?.getNameNode() === node &&
    taken.getPropertyNameNode() === undefined &&
    taken.getParentIfKind(SyntaxKind.ObjectBindingPattern) !== undefined
  );
};

/**
 * What a place becomes. **Where the key and the name are one, only what's asked for changes:** a name's new value keeps its key, `{ opened: openedFor }`, and a member's new key keeps
 * the name, `{ openedFor: opened }`. A module's name that's taken from an `await import(…)` is changed there with its uses.
 */
const textFor = (node: Named, { of, name, to }: RenameAsked) => {
  const isGivenShort = node.getParentIfKind(SyntaxKind.ShorthandPropertyAssignment) !== undefined;
  if (of === null) return isGivenShort ? `${name}: ${to}` : to;
  return isGivenShort || isTakenShort(node) ? `${to}: ${name}` : to;
};

/**
 * A use of the variable that a member was taken apart into, `author` after `const { author } = row`: it keeps its name, as the variable does. An import of
 * it stands for the same one.
 */
const isVariablesUse = (
  node: Pick<Identifier | StringLiteral, "getParentIfKind" | "getSymbol">,
): boolean => {
  const symbol = node.getSymbol();
  const its = symbol?.getAliasedSymbol() ?? symbol;
  return (
    !isTakenShort(node) &&
    its?.getDeclarations().some((each) => each.isKind(SyntaxKind.BindingElement)) === true
  );
};

/** A place TypeScript gave, or none where it has another name, or is a variable's that a member was taken apart into. */
const placeAt = (
  location: Pick<RenameLocation, "getSourceFile" | "getTextSpan">,
  asked: RenameAsked,
): readonly NamedPlace[] => {
  const file = location.getSourceFile();
  const span = location.getTextSpan();
  const from = span.getStart();
  const to = span.getEnd();
  const piece = file.getDescendantAtPos(from);
  const node = piece?.asKind(SyntaxKind.Identifier) ?? piece?.asKind(SyntaxKind.StringLiteral);
  return node === undefined ||
    file.getFullText().slice(from, to) !== asked.name ||
    (asked.of !== null && isVariablesUse(node))
    ? []
    : [{ file, node, edit: { from, to, text: textFor(node, asked) } }];
};

/**
 * Every place, by TypeScript's own rename, each once, a file at a time. It's asked without prefixes, which follows a re-export outward till none is left. **It gives those too that have another name,** past an `as`: they keep it.
 */
export const placesOf = (
  declared: readonly Identifier[],
  asked: RenameAsked,
): ReadonlyMap<SourceFile, readonly NamedPlace[]> => {
  const places = declared
    .flatMap((node) => node.getSourceFile().getDescendantAtPos(node.getStart()) ?? [])
    .flatMap((node) =>
      node
        .getProject()
        .getLanguageService()
        .findRenameLocations(node, { usePrefixAndSuffixText: false }),
    )
    .flatMap((location) => placeAt(location, asked));
  const byFile = Map.groupBy(places, ({ file }) => file);
  return new Map(
    [...byFile].map(([file, each]) => {
      const once = new Map(each.map((place) => [place.edit.from, place]));
      return [file, [...once.values()].toSorted((one, other) => one.edit.from - other.edit.from)];
    }),
  );
};
