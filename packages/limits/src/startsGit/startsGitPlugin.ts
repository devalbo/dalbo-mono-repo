import type { Argv } from "#src/report.ts";
import type { GitUse } from "./startsGit.contract.ts";

/**
 * The rule that finds whatever leads to git (slice-066, Design 8), a plugin for the lint, by oxlint.json beside it and by nothing else. It only
 * finds, a word for each thing; check.ts judges. Its own names for git are patterns, so it finds none in itself. The nodes have the few parts
 * it reads.
 */

/** What the parser calls a node, and what the code has in it. */
type Text = Argv[number];
interface Node {
  readonly type: Text;
}
/** A text, a number or a pattern; a pattern has `regex`. */
interface Literal extends Node {
  readonly value: { readonly toString: () => Text } | null;
  readonly regex?: { readonly pattern: Text };
}
interface Quasi extends Node {
  readonly value: { readonly cooked: Text | null };
}
/** A name, or a text. */
interface Named extends Node {
  readonly name?: Literal["value"];
  readonly value?: Literal["value"];
}
interface Keyed extends Node {
  readonly key?: Named;
  readonly computed?: boolean;
  readonly value?: Named;
}
interface Listed extends Node {
  readonly properties: readonly Keyed[];
}
/** What's taken of a module: `imported` only where it's one name of it, and not all. */
interface Specifier extends Node {
  readonly imported?: Named;
  readonly local: Named;
}
interface Imported extends Node {
  readonly source: Literal;
  readonly specifiers: readonly Specifier[];
}
interface Exported extends Node {
  readonly source: Literal | null;
  readonly specifiers: readonly Specifier[];
}
interface Loaded extends Node {
  readonly source: Named;
}
interface Called extends Node {
  readonly callee: Named;
  readonly arguments: readonly Named[];
}
interface Found {
  readonly node: Node;
  readonly message: GitUse["is"];
}
interface Context {
  readonly report: (found: Found) => void;
}

/** Whole, or the end of a path with no space in it: a sentence with the word isn't one. */
const NAME = /^(?:\S*[/\\])?git(?:\.exe)?$/iu;
const FILES = /(?:^|[/\\])(?:\.git|commondir|packed-refs)(?:$|[/\\])/u;
const SHELL = /^(?:\S*[/\\])?(?:sh|bash|zsh|dash|ksh|fish|pwsh)$/u;
const PACKAGE = /(?:^|[/\\])(?:dalbo-)?version-control-git(?:$|[/\\])/u;
const KEY = /^git$/u;
const LINE_KEY = /^shell$/u;
/** Each takes a line for a shell, which can start anything. */
const TAKES_A_LINE = /^exec(?:Sync)?$/u;
const LINE_TAKER = /^execSync$/u;
const STARTS_PROGRAMS = /^(?:node:)?child_process$/u;

/** What a text is, of the four; none for most. */
const KINDS: readonly (readonly [GitUse["is"], RegExp])[] = [
  ["name", NAME],
  ["files", FILES],
  ["any-program", SHELL],
  ["any-program", LINE_TAKER],
  ["package", PACKAGE],
];

const nameOf = ({ name, value }: Named): Text => String(name ?? value);

/** Every text: a string, and each piece of a template between what's put in it. */
const textsIn = ({ report }: Context) => {
  const looked = (node: Node, text: Text): void => {
    const kind = KINDS.find(([, pattern]) => pattern.test(text));
    if (kind !== undefined) report({ node, message: kind[0] });
  };
  return {
    Literal: (node: Literal) => {
      if (node.regex === undefined) looked(node, String(node.value));
    },
    TemplateElement: (node: Quasi) => {
      looked(node, String(node.value.cooked));
    },
  };
};

/** `git` as a plain key, of a thing or of a type, which a lookup by the system's text would find; one in quotes is a text already. */
const keysIn = ({ report }: Context) => {
  const plain = (node: Keyed): void => {
    if (node.computed !== true && KEY.test(String(node.key?.name)))
      report({ node, message: "key" });
  };
  return {
    TSPropertySignature: plain,
    /** A thing that's made: one taken apart has a key as well, and says nothing. */
    ObjectExpression: ({ properties }: Listed) => {
      for (const node of properties) {
        plain(node);
        if (isLine(node)) report({ node, message: "any-program" });
      }
    },
  };
};

/** Whether it's `shell`, given as anything but `false`. */
const isLine = ({ key, value }: Keyed): boolean =>
  key !== undefined && LINE_KEY.test(nameOf(key)) && String(value?.value) !== "false";

/** All of the module that starts programs, taken whole: what's used of it then can't be told. */
const wholeIn =
  ({ report }: Context) =>
  (node: Named) => {
    if (STARTS_PROGRAMS.test(String(node.value))) report({ node, message: "any-program" });
  };

/** What's loaded, by an import of any kind or a `require`. */
const loadedIn = (context: Context) => {
  const whole = wholeIn(context);
  return {
    taken: ({ source, specifiers }: Imported): void => {
      if (!STARTS_PROGRAMS.test(String(source.value))) return;
      for (const node of specifiers)
        if (node.imported === undefined || TAKES_A_LINE.test(nameOf(node.imported)))
          context.report({ node, message: "any-program" });
    },
    visits: {
      ImportExpression: ({ source }: Loaded) => {
        whole(source);
      },
      CallExpression: ({ callee, arguments: [first] }: Called) => {
        if (callee.name === "require" && first !== undefined) whole(first);
      },
    },
  };
};

/** Git's package given on: exported from it, or had of it and then exported, wherever in the file the import is. */
const givenOnIn = (context: Context) => {
  const whole = wholeIn(context);
  /** What's had of git's package here, by the names it has here. */
  const had = new Set<Text>();
  const named: Specifier[] = [];
  const from = (source: Named | null): void => {
    if (source === null) return;
    whole(source);
    if (PACKAGE.test(String(source.value))) context.report({ node: source, message: "given-on" });
  };
  return {
    had: ({ source, specifiers }: Imported): void => {
      if (PACKAGE.test(String(source.value)))
        for (const { local } of specifiers) had.add(nameOf(local));
    },
    visits: {
      ExportNamedDeclaration: ({ source, specifiers }: Exported) => {
        from(source);
        if (source === null) named.push(...specifiers);
      },
      ExportAllDeclaration: ({ source }: Loaded) => {
        from(source);
      },
      "Program:exit": () => {
        for (const node of named)
          if (had.has(nameOf(node.local))) context.report({ node, message: "given-on" });
      },
    },
  };
};

const startsGit = {
  create: (context: Context) => {
    const loaded = loadedIn(context);
    const givenOn = givenOnIn(context);
    return {
      ...textsIn(context),
      ...keysIn(context),
      ...loaded.visits,
      ...givenOn.visits,
      ImportDeclaration: (node: Imported) => {
        loaded.taken(node);
        givenOn.had(node);
      },
    };
  },
};

const startsGitPlugin = { meta: { name: "versions" }, rules: { "starts-git": startsGit } };

export default startsGitPlugin;
