import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { errorCodeSchema } from "../commands/result.ts";
import { commandNameSchema } from "../facts/kinds/brands.ts";
import { SECRET_KINDS } from "../secrets/shapes.ts";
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
export type CatalogLine = Inferred<typeof catalogLineSchema>;

/** Longer words, a line an entry, since JSON has no text of several lines. */
const linesSchema = z.array(catalogLineSchema);

/** An option's id, never changed: its word without its dashes when it was named (`state`). */
export const optionIdSchema = defaultBranded("OptionId", z.string().regex(WORD)).schema();
export type OptionId = Inferred<typeof optionIdSchema>;

/** An option's word, as typed: `--state`. */
export const optionWordSchema = defaultBranded(
  "OptionWord",
  z.string().regex(/^--[a-z][a-z0-9-]*$/u, "an option's word is -- and a lowercase word"),
).schema();
export type OptionWord = Inferred<typeof optionWordSchema>;

/** A command's or a group's word, as typed: `slices`, `start`. */
export const commandWordSchema = defaultBranded("CommandWord", z.string().regex(WORD)).schema();
export type CommandWord = Inferred<typeof commandWordSchema>;

/** A group's id, never changed: `slice`, `facts`. */
export const groupIdSchema = defaultBranded("GroupId", z.string().regex(WORD)).schema();
export type GroupId = Inferred<typeof groupIdSchema>;

/** An argument's id, never changed: `slice`. */
export const argumentIdSchema = defaultBranded("ArgumentId", z.string().regex(WORD)).schema();

/** What a value is, in words; its zod schema stays in the code (slice-016's Design 3): `a slice's id`. */
export const valueKindSchema = defaultBranded(
  "ValueKind",
  z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z][a-z0-9' -]*$/u, "a kind of value is lowercase words"),
).schema();

/** The slice or backlog item that brings what isn't built: `slice-012`, `item 59`. */
export const bringsSchema = defaultBranded(
  "Brings",
  z.string().regex(/^(?:slice-\d{3}[a-z0-9]*|item \d+)$/u, "a slice's id, or item and a number"),
).schema();

/** A command's contract, its feature file: `slices.feature`. */
export const contractSchema = defaultBranded(
  "Contract",
  z.string().regex(/^[a-z][a-z0-9-]*\.feature$/u, "a feature file's name"),
).schema();

/** Where a command stands (slice-016's Design 1): `archive`, the archive's dalbo has it. */
export const STATUSES = ["built", "designed", "named", "archive"] as const;
export type Status = (typeof STATUSES)[number];

/** Whether a value may be kept (slice-013a's marks): a withheld one names its kind of secret. */
export const MARKS = ["safe", "withheld"] as const;

/** An option, defined once and named by each command that takes it. */
const optionSchema = z.strictObject({
  id: optionIdSchema,
  word: optionWordSchema,
  kind: valueKindSchema,
  line: catalogLineSchema,
  more: linesSchema.default([]),
  mark: z.enum(MARKS),
  secret: z.enum(SECRET_KINDS).optional(),
});

/** An argument a command takes, by its place. */
const argumentSchema = z.strictObject({
  id: argumentIdSchema,
  kind: valueKindSchema,
  line: catalogLineSchema,
  needed: z.boolean(),
  /** Taken one or more times, the rest of the line: `cmd`'s lines. */
  many: z.boolean().default(false),
  mark: z.enum(MARKS),
});

/** An option a command takes, by its id, and whether it's needed there. */
const optionUseSchema = z.strictObject({ option: optionIdSchema, needed: z.boolean() });

/** Another word a command answers to, with its note (slice-016's Design 7): `ping`. */
const aliasSchema = z.strictObject({ word: commandWordSchema, note: catalogLineSchema });

/** A group of commands under one word: `slice`, `facts`. */
const groupSchema = z.strictObject({
  id: groupIdSchema,
  word: commandWordSchema,
  line: catalogLineSchema,
  more: linesSchema.default([]),
});

/** A command, in its group or alone. */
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
  concept: catalogLineSchema.optional(),
  contract: contractSchema.optional(),
  status: z.enum(STATUSES),
  brings: bringsSchema.optional(),
  differs: linesSchema.default([]),
  byHand: linesSchema.default([]),
  aliases: z.array(aliasSchema).default([]),
});

/** The catalog's shape, before what `refine.ts` holds. */
const catalogShape = z.strictObject({
  /** Where an editor finds the JSON Schema, from the catalog's folder. */
  $schema: defaultBranded("SchemaPath", z.string().min(1)).schema().optional(),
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

/** Where the catalog's JSON Schema is written, from the package's folder. */
export const CATALOG_JSON_SCHEMA = "schemas/commands.schema.json";

/** The catalog's JSON Schema, for an editor: made from the zod schema, never written by hand. */
export const catalogJsonSchema = (): unknown =>
  z.toJSONSchema(catalogSchema, { io: "input", unrepresentable: "any" });
