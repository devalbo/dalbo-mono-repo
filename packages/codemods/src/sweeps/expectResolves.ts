import { type AwaitExpression, type SourceFile, SyntaxKind, type Type } from "ts-morph";
import { codeLineSchema, type Left } from "#src/codemod.contract.ts";
import { type Edit, edited } from "./edits.ts";
import { pureBy } from "./pure.ts";
import { wouldRunBefore } from "./running.ts";
import type { Sweep, Sweeping, Swept } from "./sweep.ts";
import { type Asked, type Matched, matchedIn } from "./vitestsExpect.ts";

/**
 * expect-resolves: `expect(await x).toBe(1)` becomes `await expect(x).resolves.toBe(1)` (slice-064a, Design 6). After it the matcher's arguments and `expect`'s
 * message are worked out while `x` still runs, so a place is left where either could come out otherwise; and where `x` isn't always a promise, since `.resolves` would fail.
 */

/** A matcher on what an `await` gives. */
interface Found extends Matched {
  readonly awaited: AwaitExpression;
}

const awaitIn = (value: Asked | undefined): AwaitExpression | undefined =>
  value?.asKind(SyntaxKind.AwaitExpression) ??
  value
    ?.asKind(SyntaxKind.ParenthesizedExpression)
    ?.getExpressionIfKind(SyntaxKind.AwaitExpression);

const withAwait = (matched: Matched): readonly Found[] => {
  const awaited = awaitIn(matched.expected.getArguments()[0]);
  const settled = matched.between.some((each) => /^re(?:solves|jects)$/u.test(each.getText()));
  return awaited === undefined || settled ? [] : [{ ...matched, awaited }];
};

/** Whether a value of this type always has a `then`, as `.resolves` asks: each of a union's, and never `any`. */
const isAlwaysPromise = (type: Type): boolean =>
  type.isUnion()
    ? type.getUnionTypes().every((each) => isAlwaysPromise(each))
    : !type.isAny() && type.getProperty("then") !== undefined;

const whyLeft = (
  { awaited, expected, whole }: Found,
  isPure: ReturnType<typeof pureBy>,
): Left["left"] | undefined => {
  if (!isAlwaysPromise(awaited.getExpression().getType())) return { why: "not-always-a-promise" };
  return [...expected.getArguments().slice(1), ...whole.getArguments()]
    .map((each) => wouldRunBefore(each, isPure, null))
    .find((each) => each !== undefined);
};

/** The `await` moved from what `expect` is given to the front, and `.resolves` after it. */
const editsFor = ({ awaited, expected, whole }: Found): readonly Edit[] => [
  ...(whole.getParentIfKind(SyntaxKind.AwaitExpression) === undefined
    ? [{ from: whole.getStart(), to: whole.getStart(), text: "await " }]
    : []),
  { from: awaited.getStart(), to: awaited.getExpression().getStart(), text: "" },
  { from: expected.getEnd(), to: expected.getEnd(), text: ".resolves" },
];

const lineOf = (node: AwaitExpression): Left["line"] =>
  codeLineSchema.parse(node.getStartLineNumber());

interface Edits {
  readonly edits: readonly Edit[];
}

/** What was found in a file, before any file's changed: a changed one has every type worked out again. */
const foundIn = (
  file: SourceFile,
  { pathOf, ...sweeping }: Sweeping,
): Pick<Swept, "left" | "places"> & Edits => {
  const isPure = pureBy({ ...sweeping, pathOf });
  const path = pathOf(file);
  const found = file
    .getDescendantsOfKind(SyntaxKind.CallExpression)
    .flatMap((call) => matchedIn(call))
    .flatMap((matched) => withAwait(matched))
    .map((each) => ({ each, why: whyLeft(each, isPure) }));
  const changing = found.filter(({ why }) => why === undefined).map(({ each }) => each);
  return {
    left: found.flatMap(({ each, why }): readonly Left[] =>
      why === undefined ? [] : [{ file: path, line: lineOf(each.awaited), left: why }],
    ),
    places: changing.map(() => path),
    edits: changing.flatMap((each) => editsFor(each)),
  };
};

export const expectResolves: Sweep = (sweeping) => {
  const found = sweeping.files.map((file) => ({ file, ...foundIn(file, sweeping) }));
  for (const { file, edits } of found) edited(file, edits);
  return {
    places: found.flatMap(({ places }) => places),
    left: found.flatMap(({ left }) => left),
    names: [],
    grown: [],
  };
};
