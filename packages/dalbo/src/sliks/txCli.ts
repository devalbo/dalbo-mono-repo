import { map, merge, multiple, object, optional, or } from "@optique/core";
import { defaultBranded, shownWords } from "dalbo-brands";
import { z } from "zod";
import { message, value } from "@optique/core/message";
import { type Context } from "../adapters/ports.ts";
import { type FilePath, filePathSchema } from "../facts/basics/paths.ts";
import { type CommandResult, failed, succeeded } from "../commands/result.ts";
import { argumentOf, flagOf, nameOf, optionOf, valuedOf } from "../catalog/parsers.ts";
import { PASSED, refuse, settle } from "../cli/args.ts";
import { author, relay, writeOf } from "../cli/sliceCli.ts";
import { labelSchema, referenceFreeTextSchema } from "../facts/kinds/brands.ts";
import { JSONL_FS } from "../facts/storeWhere.ts";
import { messagePageOf } from "../pages/paths.ts";
import { timeSaid } from "../pages/templates/sliks.ts";
import { recorded } from "../recording/recorded.ts";
import { WHY } from "../recording/why.ts";
import { namedSchema } from "./queries/views.ts";
import { sendSliks, type Sent } from "./tx.ts";

/**
 * `dalbo sliks tx` on the command line (slice-012d, Design 1): its words, read as the catalog's
 * entry says, and what it prints, a message at a time (contract, "What each command prints").
 */

/** A message's text as typed: any length, so `tx` refuses one too long by its own words. */
const typedTextSchema = defaultBranded("TypedText", z.string()).schema();

/** `--to`: agents, comma-separated, or nobody alone, read as the agents it's to (nobody in a list refused, item 189). */
const toSchema = z.union([
  z.literal("nobody").transform(() => []),
  z
    .string()
    .transform((given) => given.split(","))
    .pipe(z.array(namedSchema).min(1)),
]);

const REFERENCE = referenceFreeTextSchema.parse("cl-vk7/181");

/** The text, or the file it's in: one of the two, or neither (`TEXT_REQUIRED`). */
const textWords = optional(
  or(
    map(argumentOf("sliks tx", "text", typedTextSchema, typedTextSchema.parse("-")), (text) => ({
      text,
    })),
    map(optionOf("file", filePathSchema, "FILE", filePathSchema.parse("-")), (file) => ({ file })),
  ),
);

/** `--asks` or `--for-the-record`, never both: a usage error, exit 2 (Design 1). */
const askingWords = optional(
  or(object({ asks: flagOf("asks") }), object({ forTheRecord: flagOf("for-the-record") })),
);

const txWords = object({
  given: textWords,
  to: optionOf("to", toSchema, "AGENTS", []),
  re: multiple(optionOf("re", referenceFreeTextSchema, "SLIK", REFERENCE)),
  supersedes: valuedOf("supersedes", referenceFreeTextSchema, "SLIK", REFERENCE),
  about: valuedOf("about", referenceFreeTextSchema, "REFERENCE", REFERENCE),
  label: valuedOf("label", labelSchema, "LABEL", labelSchema.parse("nit")),
  asking: askingWords,
  author,
  relay,
});

/** A message's header line (contract): writer, whom it's to, when, its number, the others asked, its relations. */
const headerOf = ({ writer, to, at, number, also, relations, firstLine }: Sent): string => {
  const tags = [
    `msg ${String(number)}`,
    ...(also.length === 0 ? [] : [`also asked of ${also.join(", ")}`]),
    ...relations.map(
      ({ relation, of }) => `${relation} ${of.writtenByAgent} msg ${String(of.slikNumber)}`,
    ),
  ];
  const whom = to.length === 0 ? "nobody" : to.join(", ");
  return `${writer} → ${whom} @ ${timeSaid(at)} UTC [${tags.join(", ")}]: ${firstLine}`;
};

/** A message's lines: its header, its page's path where there's a JSON store, a `poll` for each it's to. */
const linesOf = (sent: Sent, paged: boolean): readonly string[] => [
  headerOf(sent),
  ...(paged ? [`  ${messagePageOf(sent.writer, sent.number)} on records`] : []),
  ...sent.to.map((agent) => `  poll ${agent}`),
];

/** The text as typed, or the file's, read from where `tx` runs; a file not there is no text. */
const textOf = async (
  ctx: Context,
  cwd: FilePath,
  given: { readonly text: string } | { readonly file: FilePath } | undefined,
): Promise<CommandResult<string | null>> => {
  if (given === undefined) return succeeded(null);
  if ("text" in given) return succeeded(given.text);
  const file = filePathSchema.parse(
    given.file.startsWith("/") ? given.file : `${cwd}/${given.file}`,
  );
  return (await ctx.files.exists(file))
    ? succeeded(String(await ctx.files.readText(file)))
    : failed("TEXT_REQUIRED", message`no text: no file at ${value(file)}`);
};

/**
 * `dalbo sliks tx (TEXT | --file FILE) --to AGENTS …` (slice-012d, Design 1): the text read, the
 * messages sent, each printed as written.
 */
export const TX = recorded(nameOf("sliks tx"), merge(txWords, WHY), async (ctx, asked, cwd) => {
  const read = await textOf(ctx, cwd, asked.given);
  if (!read.success) return refuse(ctx, read.error);
  const text = read.data;
  const result = await sendSliks(ctx, cwd, writeOf(asked), {
    text,
    to: asked.to,
    re: asked.re,
    supersedes: asked.supersedes ?? null,
    about: asked.about ?? null,
    label: asked.label ?? null,
    asks: asked.asking !== undefined && "asks" in asked.asking && asked.asking.asks,
    forTheRecord:
      asked.asking !== undefined && "forTheRecord" in asked.asking && asked.asking.forTheRecord,
  });
  if (!result.success) return refuse(ctx, result.error);
  return settle(ctx, result, ({ signed, extra }) => {
    const paged = signed[0].into.includes(JSONL_FS);
    ctx.print(shownWords(extra.flatMap((sent) => linesOf(sent, paged)).join("\n")));
    return PASSED;
  });
});
