import { shownWords } from "dalbo-brands";
import type { CheckReport, PortsAt } from "dalbo-limits";
import {
  type ImportSpecifier,
  type MemberExpression,
  type Program,
  type PropertyKey,
  type Span,
  Visitor,
} from "oxc-parser";
import { type Argv, type Fault, type SyntaxCheck, syntaxCheckRun } from "./syntaxCheck.ts";

/**
 * one-way-to-home, `node packages/lint/bin/homeFolder.ts [<root>]` (slice-031h2, Design 7): dalbo's folder in the home folder is
 * reached by dalbo-shared-dalbo-folder alone, so nothing else can keep another account of who has which workers. Refused outside
 * it: the home folder asked of Node, and a path with that folder in it, tests' and configs' too.
 */

const CODE = /^(?:[^/]+|packages\/.+)(?<!\.d)\.[cm]?[jt]sx?$/u;
const ITS_OWN = "packages/shared-dalbo-folder/";
/** A part of a path by itself: not `package.dalbo`, nor `.dalbo-relay`. */
const IN_IT = /(?:^|[/\\~])\.dalbo(?:[/\\]|$)/u;
const ASKS = "homedir";

/** Whether a member, a key or an import is named so, in quotes or not. */
const isAsks = (
  name: ImportSpecifier["imported"] | MemberExpression["property"] | PropertyKey,
): ReturnType<typeof IN_IT.test> =>
  (name.type === "Identifier" && name.name === ASKS) ||
  (name.type === "Literal" && name.value === ASKS);

interface Found {
  readonly at: Span["start"];
  readonly fault: Fault;
}
const inOrder = (found: readonly Found[]): readonly Fault[] =>
  found.toSorted((a, b) => a.at - b.at).map(({ fault }) => fault);

const ASKS_FOR_HOME: Fault = {
  of: "asks-for-home",
  said: shownWords("asks Node for the home folder"),
};

const foundIn = (program: Program): readonly Found[] => {
  const found: Found[] = [];
  const asks = ({ start }: Span) => {
    found.push({ at: start, fault: ASKS_FOR_HOME });
  };
  const names = ({ start }: Span, words: Parameters<typeof IN_IT.test>[0]) => {
    const said = shownWords(`names dalbo's folder there: "${words}"`);
    if (IN_IT.test(words)) found.push({ at: start, fault: { of: "names-the-folder", said } });
  };
  new Visitor({
    ImportSpecifier: (node) => {
      if (isAsks(node.imported)) asks(node);
    },
    MemberExpression: (node) => {
      if (isAsks(node.property)) asks(node);
    },
    Property: (node) => {
      // `const { homedir: home } = await import("node:os")`
      if (isAsks(node.key)) asks(node);
    },
    Literal: (node) => {
      if (typeof node.value === "string") names(node, node.value);
    },
    TemplateElement: (node) => {
      names(node, node.value.raw);
    },
  }).visit(program);
  return found;
};

const CHECK: SyntaxCheck = {
  name: shownWords("one-way-to-home"),
  usage: shownWords("usage: node packages/lint/bin/homeFolder.ts [<root>] [--json]"),
  reads: (path) => CODE.test(path) && !path.startsWith(ITS_OWN),
  faultsIn: (program) => inOrder(foundIn(program)),
  toDo: shownWords("go through dalbo-shared-dalbo-folder, the one way there"),
};

export const homeFolderRun = (argv: Argv, portsAt: PortsAt): Promise<CheckReport> =>
  syntaxCheckRun(CHECK, argv, portsAt);
