import { parseArgs } from "node:util";
import {
  type CheckExit,
  defaultBranded,
  type Inferred,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { folderPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { Argv } from "#src/codeSmells/asked.ts";
import { smellSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { DESIGN } from "#src/codeSmells/lintRatchet/measured.ts";
import { type Gathered, gathered, type GatherPorts } from "./gathered.ts";
import { laterLines, laterLinesEach, nameOf } from "./said.ts";

/** `pnpm counts:for-later [--of <rule>]` (slice-023k): what's counted for later, by which rule or smell, in which files, and why. */

export const LATER_USAGE = shownWords(
  "usage: pnpm counts:for-later [--of <rule or smell>] [<root>]",
);

interface LaterAnswer {
  readonly exit: Exclude<CheckExit, 1>;
  readonly lines: readonly ShownWords[];
}
const unable = (...lines: readonly ShownWords[]): LaterAnswer => ({ exit: 2, lines });

const askedForSchema = defaultBranded("AskedForLater", z.string())
  .schema()
  .transform((of) => shownWords(of));
const askedSchema = z
  .object({
    values: z.object({ of: askedForSchema.optional() }),
    positionals: z.array(folderPathSchema).max(1),
  })
  .transform(({ values: { of }, positionals: [root] }) => ({
    of: of ?? null,
    root: root ?? folderPathSchema.parse("."),
  }));

const askedOf = (argv: Argv): Inferred<typeof askedSchema> | null => {
  try {
    return askedSchema.parse(
      parseArgs({ args: [...argv], options: { of: { type: "string" } }, allowPositionals: true }),
    );
  } catch {
    return null;
  }
};

/** Each design rule, and each smell. */
const FOUND_BY: ReadonlySet<ShownWords> = new Set(
  [...DESIGN, ...smellSchema.options].map((name) => shownWords(name)),
);

const saidOf = (
  of: ShownWords | null,
  { later, bucketed }: Extract<Gathered, { readonly is: "gathered" }>,
): LaterAnswer => {
  if (of === null) {
    const total = shownWords(`${String(later.length)} for later, which fail nothing`);
    return { exit: 0, lines: [total, ...laterLines(later, bucketed)] };
  }
  const named = bucketed.filter((one) => nameOf(one) === of);
  if (named.length > 0) return { exit: 0, lines: laterLinesEach(later, named) };
  return FOUND_BY.has(of)
    ? { exit: 0, lines: [shownWords(`${of}: nothing it finds is for later`)] }
    : unable(shownWords(`✗ ${of} is no design rule, and no smell`), LATER_USAGE);
};

export const forLaterRun = async (argv: Argv, ports: GatherPorts): Promise<LaterAnswer> => {
  const asked = askedOf(argv);
  if (asked === null) return unable(LATER_USAGE);
  try {
    const found = await gathered(ports, asked.root);
    return found.is === "gathered"
      ? saidOf(asked.of, found)
      : unable(...found.why.map((why) => shownWords(`✗ couldn't look: ${why}`)));
  } catch (error) {
    return unable(shownWords(`✗ oxlint couldn't run, or be read: ${String(error)}`));
  }
};
