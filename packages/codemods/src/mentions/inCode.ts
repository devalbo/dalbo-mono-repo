import type { Inferred } from "dalbo-brands";
import { type SourceFile, SyntaxKind } from "ts-morph";
import type { CodeName } from "#src/codemod.contract.ts";
import type { mentionSchema } from "#src/moving.contract.ts";
import type { Edit } from "#src/sweeps/edits.ts";

/** Where the code says an old name, and isn't changed: a person looks at each (slice-064b, Design 2). */

type Mention = Inferred<typeof mentionSchema>;

/** One of them, before it's told by its file and line. */
export interface Found {
  readonly in: Mention["in"];
  readonly at: Edit["from"];
}

/** A word that's this name, and no longer one: `$` is a letter of a name's too. */
export const wordOf = (name: CodeName): RegExp =>
  new RegExp(`(?<![\\w$])${name.replaceAll("$", String.raw`\$`)}(?![\\w$])`, "gu");

/** Something said in a file, by where it begins. */
type Said = readonly Found["at"][];

const strings = (file: SourceFile, name: CodeName): Said =>
  [
    ...file.getDescendantsOfKind(SyntaxKind.StringLiteral),
    ...file.getDescendantsOfKind(SyntaxKind.NoSubstitutionTemplateLiteral),
  ]
    .filter((node) => node.getLiteralText() === name)
    .map((node) => node.getStart());

/** Keys of an object that's built, by this name. */
const keys = (file: SourceFile, name: CodeName): Said =>
  file
    .getDescendantsOfKind(SyntaxKind.ObjectLiteralExpression)
    .flatMap((object) => object.getProperties())
    .flatMap((each) => each.getChildrenOfKind(SyntaxKind.Identifier).slice(0, 1))
    .filter((key) => key.getText() === name)
    .map((key) => key.getStart());

/** A comment that's a piece of its own: one on a line by itself, or a doc comment. */
const COMMENTS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.SingleLineCommentTrivia,
  SyntaxKind.MultiLineCommentTrivia,
  SyntaxKind.JSDoc,
]);

/** Whether what's here is in a comment: a piece of its own, or before the word of the code that it's told with. */
export const isInComment = (file: SourceFile, at: Found["at"]): boolean => {
  const node = file.getDescendantAtPos(at);
  return (
    node === undefined ||
    node.getStart() > at ||
    node.getFirstAncestorByKind(SyntaxKind.JSDoc) !== undefined ||
    COMMENTS.has(node.getKind())
  );
};

const comments = (file: SourceFile, name: CodeName): Said =>
  [...file.getFullText().matchAll(wordOf(name))]
    .map(({ index }) => index)
    .filter((at) => isInComment(file, at));

const foundAs = (kind: Found["in"], said: Said): readonly Found[] =>
  said.map((at) => ({ in: kind, at }));

/** What's being changed in the file, and whether keys are told of too: they are where what's renamed is an optional member, as an object that's given on by another name loses it. */
interface Changing {
  readonly edits: readonly Pick<Edit, "from" | "to">[];
  readonly keysToo: boolean;
}

/** Every one in a file that no edit is at. */
export const inCode = (
  file: SourceFile,
  name: CodeName,
  { edits, keysToo }: Changing,
): readonly Found[] => {
  if (!file.getFullText().includes(name)) return [];
  const all: readonly Found[] = [
    ...foundAs("string", strings(file, name)),
    ...(keysToo ? foundAs("key", keys(file, name)) : []),
    ...foundAs("comment", comments(file, name)),
  ];
  return all.filter(({ at }) => !edits.some(({ from, to }) => at <= to && at >= from - 1));
};
