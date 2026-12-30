import type { Context, Keyed, Member, Named, Node, Quasi, Text, Written } from "./nodes.ts";
import { PART_TABLE } from "./parts.contract.ts";
import { storeNamed } from "#src/partRules/storeNamed/rule.ts";

/**
 * The rule that finds what each file uses (slice-063, Design 3), a plugin for the lint, by oxlint.json beside it and by nothing else. It
 * says each import as it's written, and each string that names a package kept from some parts; found.ts tells whose it is, and check.ts
 * judges. Beside it in the plugin is `store-named` (slice-062e), in storeNamed/.
 */

interface Sourced extends Node {
  readonly source: Written;
}
/** An export, which has a source only where it's from another module. */
interface Exported extends Node {
  readonly source: Written | null;
  readonly specifiers: readonly Specifier[];
}
interface Called extends Node {
  readonly callee: Written;
  readonly arguments: readonly Written[];
}
interface Required extends Node {
  readonly expression: Written;
}
/** One name of an import; `imported` is only where it's one the module exports by that name, and not all of it. */
interface Specifier extends Node {
  readonly imported?: Named;
  /** What it's called here. */
  readonly local: Named;
}
interface Imported extends Sourced {
  readonly specifiers: readonly Specifier[];
}
/** A comment, `value` being what's after its `//`. */
interface Comment extends Node {
  readonly value: Text;
}
interface Whole extends Node {
  readonly comments: readonly Comment[];
}

/** Where what's found is said, and the sources already said, each seen before the text within it is. */
interface Saying {
  readonly report: Context["report"];
  readonly said: {
    readonly has: (node: Node) => boolean;
    readonly add: (node: Node) => void;
  };
}

/** Each gives a way to load by a name nobody can follow, so having one at all is an import that can't be told. */
const LOADER = /^(?:createRequire|getBuiltinModule)$/u;
/** Node's own module of loaders, and what may be had of it, which loads nothing. */
const LOADERS_MODULE = /^(?:node:)?module$/u;
const LOADS_NOTHING = /^(?:enableCompileCache|getCompileCacheDir)$/u;
const KEPT = PART_TABLE.kept.flatMap(({ packages }) => packages);

/** A source's text as it's written; null where it's worked out. */
const textOf = ({ type, value, quasis }: Written): Text | null => {
  if (type === "Literal") return String(value);
  const [only, ...more] = quasis ?? [];
  return only === undefined || more.length > 0 ? null : String(only.value.cooked);
};

const saySource = ({ report, said }: Saying, node: Written, is: "used" | "passed-on"): void => {
  const text = textOf(node);
  if (text === null || LOADERS_MODULE.test(text)) {
    report({ node, message: "worked-out" });
    return;
  }
  for (const seen of [node, ...(node.quasis ?? [])]) said.add(seen);
  report({ node, message: `${is}: ${text}` });
};

const loadsNothing = ({ imported }: Specifier): boolean =>
  LOADS_NOTHING.test(String(imported?.name));

/** Each import, a type's too, and `require`'s. */
const importsIn = (saying: Saying) => {
  const used = ({ source }: Sourced): void => {
    saySource(saying, source, "used");
  };
  return {
    ImportDeclaration: ({ source, specifiers }: Imported) => {
      if (!LOADERS_MODULE.test(String(source.value))) saySource(saying, source, "used");
      else if (!specifiers.every((each) => loadsNothing(each)))
        saying.report({ node: source, message: "worked-out" });
    },
    ImportExpression: used,
    TSImportType: used,
    TSExternalModuleReference: ({ expression }: Required) => {
      saySource(saying, expression, "used");
    },
    CallExpression: ({ callee, arguments: [first] }: Called) => {
      if (callee.name === "require" && first !== undefined) saySource(saying, first, "used");
    },
  };
};

/** What's given on: exported from its module, or had of it by an import, wherever in the file that is, and then exported by the name it has here (slice-049c). */
const exportsIn = (saying: Saying) => {
  const had = new Map<Text, Written>();
  const named: Specifier[] = [];
  return {
    had: ({ source, specifiers }: Imported): void => {
      for (const { local } of specifiers) had.set(String(local.name), source);
    },
    visits: {
      ExportNamedDeclaration: ({ source, specifiers }: Exported) => {
        if (source === null) named.push(...specifiers);
        else saySource(saying, source, "passed-on");
      },
      ExportAllDeclaration: ({ source }: Sourced) => {
        saySource(saying, source, "passed-on");
      },
      "Program:exit": () => {
        for (const node of named) {
          const source = had.get(String(node.local.name));
          if (source !== undefined)
            saying.report({ node, message: `passed-on: ${String(source.value)}` });
        }
      },
    },
  };
};

/** Each string with a name in it of a package that's kept: the whole of it, or a folder of a path. */
const stringsIn = ({ report, said }: Saying) => {
  const named = (node: Node, text: Text): void => {
    if (said.has(node)) return;
    const parts = new Set(text.split(/[/\\]/u));
    for (const name of KEPT) if (parts.has(name)) report({ node, message: `named: ${name}` });
  };
  return {
    Literal: (node: Written) => {
      named(node, String(node.value));
    },
    TemplateElement: (node: Quasi) => {
      named(node, String(node.value.cooked));
    },
  };
};

/** `/// <reference types="…" />`, and by a path: a type's use of a package that's written as a comment. */
const REFERENCE = /^\/\s*<reference\s[^>]*?\b(?:types|path)\s*=\s*["'](?<text>[^"']*)["']/u;

const referencesIn = ({ report }: Saying) => ({
  Program: ({ comments }: Whole) => {
    for (const node of comments) {
      const text = REFERENCE.exec(node.value)?.groups?.text;
      if (text !== undefined) report({ node, message: `used: ${text}` });
    }
  },
});

const loadersIn = ({ report }: Saying) => {
  const loader = (node: Node, { name, value }: Named): void => {
    if (LOADER.test(String(name ?? value))) report({ node, message: "worked-out" });
  };
  return {
    Property: (node: Keyed) => {
      loader(node, node.key);
    },
    MemberExpression: (node: Member) => {
      loader(node, node.property);
    },
  };
};

const whatItUses = {
  create: ({ report }: Context) => {
    const saying = { report, said: new Set<Node>() };
    const { ImportDeclaration: imported, ...imports } = importsIn(saying);
    const exported = exportsIn(saying);
    return {
      ...imports,
      ImportDeclaration: (node: Imported) => {
        imported(node);
        exported.had(node);
      },
      ...exported.visits,
      ...stringsIn(saying),
      ...loadersIn(saying),
      ...referencesIn(saying),
    };
  },
};

const partRulesPlugin = {
  meta: { name: "parts" },
  rules: { "what-it-uses": whatItUses, "store-named": storeNamed },
};

export default partRulesPlugin;
