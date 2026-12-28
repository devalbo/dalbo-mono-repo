import { posix } from "node:path";
import { type CallExpression, type Symbol as Named, SyntaxKind } from "ts-morph";
import type { CodemodsFile } from "#src/codemod.contract.ts";
import type { Text } from "./code.ts";
import type { Sweeping } from "./sweep.ts";
import { isVitests } from "./vitestsExpect.ts";

/**
 * Whether a call only works a value out, so what follows may move before it: one `codemods.json` lists, known by where its function's defined and never by
 * its name alone, since many files have a `said` of their own (slice-064a, Design 5). One that can't be traced to a row isn't pure.
 */

type PureRow = CodemodsFile["pure"][number];
type DefinedIn = PureRow["definedIn"];
export type IsPure = (call: CallExpression) => boolean;

/** The package a file's in, where it's installed: the folder after its last `node_modules/`. */
const INSTALLED = /^.*\/node_modules\/(?<name>(?:@[^/]+\/)?[^/]+)\//u;
/** The package a module's name begins with; none for a path. */
const FROM_PACKAGE = /^(?<name>(?:@[^/]+\/)?[^./#@][^/]*)/u;

const nameIn = (pattern: RegExp, text: Text) => {
  const { name } = pattern.exec(text)?.groups ?? {};
  return name;
};

/** The packages a name was imported from, as it's written where it's used. */
const importedFrom = (symbol: Named) =>
  symbol
    .getDeclarations()
    .map((each) => each.getFirstAncestorByKind(SyntaxKind.ImportDeclaration))
    .filter((each) => each !== undefined)
    .map((each) => nameIn(FROM_PACKAGE, each.getModuleSpecifierValue()));

/** What's called, by its own name: for `a.b(…)`, `b`. */
const calledBy = (call: CallExpression) => {
  const called = call.getExpression();
  return called.asKind(SyntaxKind.PropertyAccessExpression)?.getNameNode() ?? called;
};

/** What a call calls: as it's named where it's written, and where it's defined. */
interface Called {
  readonly written: Named;
  readonly own: Named;
}

/** Whether one of a function's own declarations is where a row says. */
const isDefined = (
  { written, own }: Called,
  definedIn: DefinedIn,
  pathOf: Sweeping["pathOf"],
): boolean => {
  const files = own.getDeclarations().map((each) => each.getSourceFile());
  return definedIn.is === "file"
    ? files.some((file) => posix.normalize(definedIn.file) === pathOf(file))
    : [
        ...importedFrom(written),
        ...files.map((file) => nameIn(INSTALLED, file.getFilePath())),
      ].some((name) => name === definedIn.package);
};

/** `expect(…)`, and `expect.any(…)` and its like, which hold a value for a matcher. */
const isExpects: IsPure = (call) => {
  const called = call.getExpression();
  const access = called.asKind(SyntaxKind.PropertyAccessExpression);
  return isVitests(access?.getExpression() ?? called);
};

/** What a name stands for, where it's defined: itself, where it's from a package that can't be read. */
const ownOf = (written: Named): Named => {
  const aliased = written.getAliasedSymbol();
  return aliased === undefined || aliased.getDeclarations().length === 0 ? written : aliased;
};

export const pureBy = ({ kept, pathOf }: Pick<Sweeping, "kept" | "pathOf">): IsPure => {
  const isListed: IsPure = (call) => {
    const written = calledBy(call).getSymbol();
    if (written === undefined) return false;
    const own = ownOf(written);
    return kept.pure.some(
      ({ called, definedIn }) =>
        called === own.getName() && isDefined({ written, own }, definedIn, pathOf),
    );
  };
  return (call) => isExpects(call) || isListed(call);
};
