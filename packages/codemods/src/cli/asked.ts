import { parseArgs } from "node:util";
import { nonEmptyFreeText } from "dalbo-brands";
import {
  type CodemodAsked,
  codemodAskedSchema,
  codemodNameSchema,
  type CodemodRefused,
  type Saving,
} from "#src/codemod.contract.ts";

/** What's typed after `pnpm codemod`, read (slice-064a): a name, `--under` a folder, once for each, `--write`, and `await-alone`'s two lengths. */

/** The most lines, and from how many it's told of: `50,49`. */
const LENGTHS = /^(?<most>\d+),(?<tellFrom>\d+)$/u;

const becauseSchema = nonEmptyFreeText("what couldn't be read");

const lengthOf = (typed: unknown) => {
  const { most, tellFrom } = LENGTHS.exec(String(typed))?.groups ?? {};
  return { most: Number(most), tellFrom: Number(tellFrom) };
};

const LENGTH_WANTED =
  "for await-alone, and for no other: the most lines and from how many it's told of, as two numbers with a comma";

/** What to type, by the field that isn't as it should be. */
const WANTED = new Map<unknown, unknown>([
  ["codemod", `name one codemod: ${codemodNameSchema.options.join(", ")}`],
  ["under", "--under is a folder, its path from the root, given once for each and at least once"],
  ["longestFunction", `--longest-function is ${LENGTH_WANTED}`],
  ["longestFile", `--longest-file is ${LENGTH_WANTED}`],
]);

const refusedFor = (because: unknown): CodemodRefused => ({
  refused: "asked-wrongly",
  because: becauseSchema.parse(because),
});

/** What was typed, by option. */
interface Typed {
  readonly names: readonly unknown[];
  readonly under: unknown;
  readonly writes: boolean;
  readonly longestFunction: unknown;
  readonly longestFile: unknown;
}

const typedIn = (argv: readonly unknown[]): Typed => {
  const { values, positionals } = parseArgs({
    args: argv.map(String),
    allowPositionals: true,
    options: {
      under: { type: "string", multiple: true },
      write: { type: "boolean" },
      "longest-function": { type: "string" },
      "longest-file": { type: "string" },
    },
  });
  return {
    names: positionals,
    under: values.under,
    writes: values.write === true,
    longestFunction: values["longest-function"],
    longestFile: values["longest-file"],
  };
};

/** What a run's asked, and whether it saves. */
export interface Read {
  readonly asked: CodemodAsked;
  readonly saving: Saving;
}

const readFrom = (typed: Typed): Read | CodemodRefused => {
  const { names, under, writes, longestFunction, longestFile } = typed;
  const [codemod, ...more] = names;
  if (more.length > 0) {
    return refusedFor(`one codemod at a time, and no other word: ${more.join(" ")}`);
  }
  const read = codemodAskedSchema.safeParse({
    codemod,
    under,
    ...(longestFunction === undefined ? {} : { longestFunction: lengthOf(longestFunction) }),
    ...(longestFile === undefined ? {} : { longestFile: lengthOf(longestFile) }),
  });
  if (read.success) return { asked: read.data, saving: writes ? "writes" : "only-says" };
  const fields = read.error.issues.flatMap((issue) =>
    issue.code === "unrecognized_keys" ? issue.keys : issue.path.slice(0, 1),
  );
  return refusedFor([...new Set(fields)].map((field) => WANTED.get(field)).join("; "));
};

export const askedBy = (argv: readonly unknown[]): Read | CodemodRefused => {
  try {
    return readFrom(typedIn(argv));
  } catch (error) {
    return refusedFor(String(error).replace(/^\w+(?: \[\w+\])?: /u, ""));
  }
};
