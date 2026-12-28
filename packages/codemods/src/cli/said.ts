import { shownWords, type ShownWords } from "dalbo-brands";
import {
  type CodemodAsked,
  codemodNameSchema,
  type CodemodRefused,
  type CodemodReport,
  type Left,
  type Saving,
} from "#src/codemod.contract.ts";
import type { Text } from "#src/sweeps/code.ts";

/** A run's report, or its refusal, in words (slice-064a). Its first line is a command that makes the run again. */

type Length = Extract<CodemodAsked, { readonly codemod: "await-alone" }>["longestFile"];

const lengthTyped = ({ most, tellFrom }: Length) => `${most},${tellFrom}`;

const commandFor = (asked: CodemodAsked, saving: Saving): ShownWords =>
  shownWords(
    [
      `pnpm codemod ${asked.codemod}`,
      ...asked.under.map((folder) => `--under ${folder}`),
      ...(asked.codemod === "await-alone"
        ? [
            `--longest-function ${lengthTyped(asked.longestFunction)}`,
            `--longest-file ${lengthTyped(asked.longestFile)}`,
          ]
        : []),
      ...(saving === "writes" ? ["--write"] : []),
    ].join(" "),
  );

type Count = CodemodReport["left"]["length"];

/** `1 place`, `2 places`, `0 places`. */
const timesOf = (times: Count, what: Text) => `${times} ${what}${times === 1 ? "" : "s"}`;

const whySaid = (left: Left["left"]) => {
  switch (left.why) {
    case "order":
      return `it would run before ${left.before}`;
    case "no-name":
      return left.called === null ? "no name for it" : `no name for what ${left.called} gives`;
    case "not-always-a-promise":
      return "what's awaited isn't always a promise";
    case "negated":
      return "after .not, where strict is easier to pass";
    case "not-every-call":
      return left.because;
    case "call-outside":
      return `a call that needs it is in ${left.file}, which --under hasn't`;
  }
};

/** How many were left for want of a name, by function, the most first: the next names to give. */
const unnamed = (left: CodemodReport["left"]): readonly ShownWords[] => {
  const called = left.flatMap((each) =>
    each.left.why === "no-name" && each.left.called !== null ? [each.left.called] : [],
  );
  const counted = [...Map.groupBy(called, (name) => name)].toSorted(
    ([, one], [, other]) => other.length - one.length,
  );
  return counted.map(([name, each]) => shownWords(`  ${name}: ${each.length}`));
};

/** A heading and what's under it; nothing where that's nothing. */
const under = (heading: Text, lines: readonly ShownWords[]): readonly ShownWords[] =>
  lines.length === 0 ? [] : [shownWords(`${heading}:`), ...lines];

const namesSaid = (names: CodemodReport["names"]): readonly ShownWords[] =>
  under(
    "names given, by function",
    names.map(({ called, given, times }) =>
      shownWords(`  ${called ?? "(no function)"} gives ${given}: ${times}`),
    ),
  );

const grownSaid = (grown: CodemodReport["grown"]): readonly ShownWords[] =>
  under(
    "as long as they may be, or near it: split these first",
    grown.map(({ file, functionAt, lines }) =>
      shownWords(
        functionAt === null
          ? `  ${file}: ${lines} lines`
          : `  ${file}:${functionAt}: a function of ${lines} lines`,
      ),
    ),
  );

export const reportSaid = (report: CodemodReport): readonly ShownWords[] => {
  const { asked, saving, changed, left, names, grown } = report;
  const places = changed.reduce((sum, { places: each }) => sum + each, 0);
  const did = `${saving === "writes" ? "changed" : "would change"} ${timesOf(places, "place")}`;
  return [
    commandFor(asked, saving),
    shownWords(`${did} in ${timesOf(changed.length, "file")}, and left ${left.length}`),
    ...changed.map(({ file, places: each }) => shownWords(`  ${file}: ${each}`)),
    ...under(
      "left for a person",
      left.map(({ file, line, left: why }) => shownWords(`  ${file}:${line}: ${whySaid(why)}`)),
    ),
    ...namesSaid(names),
    ...under("left for want of a name, by function", unnamed(left)),
    ...grownSaid(grown),
  ];
};

const USAGE = shownWords(
  `usage: pnpm codemod ${codemodNameSchema.options.join("|")} --under <folder from the root>, once for each [--write]; for await-alone, --longest-function <most>,<told from> --longest-file <most>,<told from> too`,
);

export const refusalSaid = (refusal: CodemodRefused): readonly ShownWords[] => {
  switch (refusal.refused) {
    case "asked-wrongly":
      return [shownWords(`codemod: ${refusal.because}`), USAGE];
    case "no-source":
      return [shownWords(`codemod: no source file under ${refusal.under}`)];
    case "not-committed":
      return under(
        "codemod: nothing's changed, since these have changes not committed, or git doesn't know them",
        refusal.files.map((file) => shownWords(`  ${file}`)),
      );
    case "unreadable":
      return under(
        "codemod: nothing's changed, since these can't be read as TypeScript",
        refusal.files.map((file) => shownWords(`  ${file}`)),
      );
  }
};
