import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { errorCodeSchema } from "#src/commands/result.ts";
import { commandNameSchema } from "dalbo-facts";
import { longestSchema } from "#src/recording/trouble/trouble.contract.ts";
import { SECRET_KINDS } from "#src/secrets/shapes.ts";
import { refineCatalog } from "./refine.ts";

/**
 * The command catalog's shape (slice-016's Designs 1, 2, 6 and 7; slice-016a, Design 1): every
 * command and option dalbo has or will have, as data, `catalog/commands.json` parsed through it.
 * The types in the code are inferred from here; what a shape can't say is in `refine.ts`. Web APIs
 * alone: a browser reads the catalog too.
 */

const WORD = /^[a-z][a-z0-9-]*$/u;

/** A line of the catalog's words: what a command or option does, a note; one line, no breaks. */
export const catalogLineSchema = defaultBranded(
  "CatalogLine",
  z
    .string()
    .min(1)
    .max(400)
    .regex(/^[^\n\r]+$/u, "a line of the catalog is one line"),
).schema();

/** Longer words, a line an entry, since JSON has no text of several lines. */
const linesSchema = z.array(catalogLineSchema);

/** An option's id, never changed: its word without its dashes when it was named (`state`). */
export const optionIdSchema = defaultBranded("OptionId", z.string().regex(WORD)).schema();

/** An option's word, as typed: `--state`. */
export const optionWordSchema = defaultBranded(
  "OptionWord",
  z.string().regex(/^--[a-z][a-z0-9-]*$/u, "an option's word is -- and a lowercase word"),
).schema();

/** A command's or a group's word, as typed: `slices`, `start`. */
export const commandWordSchema = defaultBranded("CommandWord", z.string().regex(WORD)).schema();
export type CommandWord = Inferred<typeof commandWordSchema>;

/** A group's id, never changed: `slice`, `facts`. */
export const groupIdSchema = defaultBranded("GroupId", z.string().regex(WORD)).schema();

/** An argument's id, never changed: `slice`. */
export const argumentIdSchema = defaultBranded("ArgumentId", z.string().regex(WORD)).schema();

/** An argument's word as the usage shows it: `SLICE`. */
export const argumentWordSchema = defaultBranded(
  "ArgumentWord",
  z.string().regex(/^[A-Z][A-Z0-9_]*$/u, "an argument's word is in capitals"),
).schema();

/** A field that's new each time a row is made, by its name in the schema, `atTime`; with its row's kind, `rowLabelled.aboutId`, where another kind's is what was asked for. */
const newFieldSchema = defaultBranded(
  "NewField",
  z.string().regex(/^(?:[a-z][A-Za-z]*\.)?[a-z][A-Za-z]*$/u),
).schema();

/** What a value is, in words; its zod schema stays in the code (slice-016's Design 3): `a slice's id`. */
export const valueKindSchema = defaultBranded(
  "ValueKind",
  z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z][a-z0-9' -]*$/u, "a kind of value is lowercase words"),
).schema();

/** A command's contract, its feature file: `slices.feature`. */
export const contractSchema = defaultBranded(
  "Contract",
  z.string().regex(/^[a-z][a-z0-9-]*\.feature$/u, "a feature file's name"),
).schema();

/**
 * What may be kept of an option or argument's value (slice-013a, Design 3, 10, 25): `safe`, kept as
 * given; `withheld`, its value never kept: the words for its kind of secret in its place (slice-012a,
 * Design 1), `<withheld>` in rows written before. A withheld one names its kind of secret.
 */
export const MARKS = ["safe", "withheld"] as const;
export type Mark = (typeof MARKS)[number];

/** An option, defined once and named by each command that takes it. */
const optionSchema = z.strictObject({
  id: optionIdSchema,
  word: optionWordSchema,
  kind: valueKindSchema,
  line: catalogLineSchema,
  more: linesSchema.default([]),
  mark: z.enum(MARKS),
  secret: z.enum(SECRET_KINDS).optional(),
  /** Given by Optique's runner, not a command's parser: `--help` (slice-016a, Design 7). */
  runner: z.boolean().default(false),
  /** Taken only to refuse it, so on no page and in no usage: `--plan` (Design 6). */
  hidden: z.boolean().default(false),
});

/** An argument a command takes, by its place. */
const argumentSchema = z.strictObject({
  id: argumentIdSchema,
  word: argumentWordSchema,
  kind: valueKindSchema,
  line: catalogLineSchema,
  needed: z.boolean(),
  /** Taken one or more times, the rest of the line: `cmd`'s lines. */
  many: z.boolean().default(false),
  mark: z.enum(MARKS),
});

/**
 * An option a command takes, by its id, and whether it's needed there; with a line of its own where the command takes
 * it otherwise than the option's line says (`sliks`' `--to`, one agent, where `tx`'s takes several).
 */
const optionUseSchema = z.strictObject({
  option: optionIdSchema,
  needed: z.boolean(),
  line: catalogLineSchema.optional(),
});

/** Another word a command answers to, with its note (slice-016's Design 7): `ping`. */
const aliasSchema = z.strictObject({ word: commandWordSchema, note: catalogLineSchema });

/** A group of commands under one word: `slice`, `facts`. */
const groupSchema = z.strictObject({
  id: groupIdSchema,
  word: commandWordSchema,
  line: catalogLineSchema,
  more: linesSchema.default([]),
  /** Its own command, run when none of its commands is named: at the top, typed by the group's word (slice-012e). */
  own: commandNameSchema.optional(),
});

/**
 * A built command, in its group or alone. A command not built isn't here: it's in the guide's tree,
 * free-form, until the slice that builds it moves it across (slice-016a, R11).
 */
const commandSchema = z.strictObject({
  id: commandNameSchema,
  group: groupIdSchema.optional(),
  word: commandWordSchema,
  line: catalogLineSchema,
  more: linesSchema.default([]),
  arguments: z.array(argumentSchema).default([]),
  options: z.array(optionUseSchema).default([]),
  reads: linesSchema.default([]),
  writes: linesSchema.default([]),
  refuses: z.array(errorCodeSchema).default([]),
  /**
   * It makes a new thing each time it's typed, so one typed again after a kill is held to what was kept (slice-062g, Design 8): the fields of its rows
   * that are never the same twice, its time, its number and each id made from those.
   */
  makesANewOne: z.array(newFieldSchema).optional(),
  /** It says how things stand, so also of a stopped write that waits for somebody else (slice-062g, Design 9). */
  tellsWhatWaits: z.boolean().default(false),
  /** How long it may take before dalbo reports it, never left out (slice-033d, Design 9). */
  longest: longestSchema,
  concept: catalogLineSchema,
  contract: contractSchema,
  aliases: z.array(aliasSchema).default([]),
});

/** The catalog's shape, before what `refine.ts` holds. */
const catalogShape = z.strictObject({
  everyCommand: z.array(optionIdSchema),
  options: z.array(optionSchema),
  groups: z.array(groupSchema),
  commands: z.array(commandSchema),
});
export type CatalogShape = z.output<typeof catalogShape>;

/** The whole catalog: the options every command takes, the options, the groups, the commands. */
export const catalogSchema = catalogShape.superRefine(refineCatalog);
export type Catalog = Inferred<typeof catalogSchema>;
export type CatalogInput = z.input<typeof catalogSchema>;
export type CatalogCommand = Catalog["commands"][number];
export type CatalogOption = Catalog["options"][number];
