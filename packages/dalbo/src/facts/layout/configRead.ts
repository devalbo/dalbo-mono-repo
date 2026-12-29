import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { type StoreConfig, jsonRootOf, storeConfigSchema } from "./config.ts";
import {
  fileTextSchema,
  JSONL_FS,
  type RepoId,
  STORE_TYPES,
  repoIdSchema,
  type JsonRoot,
} from "dalbo-facts";

/**
 * A config's text read, told apart three ways before the strict parse (implementation, choice 6):
 * another repo's, a newer dalbo's, or a mistake. The strict schema would refuse all three alike.
 * Each read says the repo id it found, if any could be read, since another repo's store is said
 * first, whatever else is wrong with it (cl-rp1's J).
 */
/** One mistake in a config, in dalbo's words: `<field>: <what it should be>`. */
export const configLineSchema = defaultBranded("ConfigLine", z.string().min(1)).schema();
export type ConfigLine = Inferred<typeof configLineSchema>;
/** What's said of a field, before it's a line. */
type ConfigGiven = z.input<typeof configLineSchema>;

/** A store type a newer dalbo wrote: well formed, and not this one's. */
export const newerStoreTypeSchema = defaultBranded(
  "NewerStoreType",
  z.string().regex(/^[a-z][a-z0-9-]*$/u),
).schema();
export type NewerStoreType = Inferred<typeof newerStoreTypeSchema>;

export type ConfigRead =
  | { readonly is: "none" }
  | { readonly is: "read"; readonly config: StoreConfig; readonly repoId: RepoId | null }
  | { readonly is: "newer"; readonly what: Newer; readonly repoId: RepoId | null }
  | {
      readonly is: "invalid";
      readonly lines: readonly ConfigLine[];
      readonly repoId: RepoId | null;
    };

const newerFormatSchema = counted("a config's format, of a newer dalbo", z.number());
/** What a newer dalbo wrote that this one doesn't know. */
export type Newer =
  | { readonly format: Inferred<typeof newerFormatSchema> }
  | { readonly storeType: NewerStoreType };

/** Only what tells the three apart: anything else in the file is the strict parse's. */
const looseSchema = z.looseObject({
  format: z.unknown().optional(),
  repo: z.unknown().optional(),
  stores: z.unknown().optional(),
});
type Loose = Inferred<typeof looseSchema>;
const looseRepoSchema = z.looseObject({ id: repoIdSchema });
const looseTypesSchema = z.array(z.looseObject({ type: z.unknown() }));

/** A `format` or a store `type` that's well formed and unknown: a newer dalbo wrote it. */
const newerIn = (loose: Loose): Newer | null => {
  if (typeof loose.format === "number" && loose.format !== 1) return { format: loose.format };
  const stores = looseTypesSchema.safeParse(loose.stores);
  for (const entry of stores.success ? stores.data : []) {
    const type = newerStoreTypeSchema.safeParse(entry.type);
    if (type.success && !STORE_TYPES.some((known) => known === type.data))
      return { storeType: type.data };
  }
  return null;
};

/**
 * The JSON store's type before slice-022b: refused as a mistake, naming the type it's become, not
 * read as a newer dalbo's (slice-022b, B3). The one place the old name is kept.
 */
const JSON_BEFORE = "json";

/** Each entry still of the JSON store's old type, said as its field and the type it should be. */
const renamedIn = (loose: Loose): readonly ConfigLine[] => {
  const stores = looseTypesSchema.safeParse(loose.stores);
  return (stores.success ? stores.data : []).flatMap((entry, at) =>
    entry.type === JSON_BEFORE
      ? [
          configLineSchema.parse(
            `stores[${at}].type: should be "${JSONL_FS}": "${JSON_BEFORE}" is the JSON store's old name`,
          ),
        ]
      : [],
  );
};

const repoIdIn = (loose: Loose): RepoId | null => {
  const read = looseRepoSchema.safeParse(loose.repo);
  return read.success ? read.data.id : null;
};

/** A path as a person reads it: `stores[0].config.file`; the whole file when there's none. */
const fieldOf = (path: readonly PropertyKey[]): ShownWords =>
  shownWords(
    path.length === 0
      ? "the file"
      : path
          .map((part, at) =>
            typeof part === "number" ? `[${part}]` : `${at === 0 ? "" : "."}${String(part)}`,
          )
          .join(""),
  );

const valueAt = (data: unknown, path: readonly PropertyKey[]): unknown =>
  path.reduce<unknown>(
    (at, part) => (typeof at === "object" && at !== null ? Reflect.get(at, part) : undefined),
    data,
  );

const aOrAn = (kind: z.core.$ZodIssueInvalidType["expected"]): ShownWords =>
  shownWords(`${/^[aeiou]/u.test(kind) ? "an" : "a"} ${kind}`);

/** What a field should be, or what's wrong with it; never zod's own text. `absent`, it isn't there at all. */
const wordsOf = (issue: z.core.$ZodIssue, absent: boolean): ConfigGiven => {
  const missing = absent ? "missing, and " : "";
  if (issue.code === "invalid_type") return `${missing}should be ${aOrAn(issue.expected)}`;
  if (issue.code === "invalid_value") {
    return `${missing}should be ${issue.values.map((value) => JSON.stringify(value)).join(" or ")}`;
  }
  if (issue.code === "unrecognized_keys") return `${issue.keys.join(", ")} isn't a field here`;
  if (issue.code === "invalid_union") return `should be one of ${STORE_TYPES.join(", ")}`;
  // our own words: every pattern and refinement in the schema is given them
  if (issue.code === "invalid_format" || issue.code === "custom") return issue.message;
  return "isn't what a store's config holds";
};

/** One issue as a line, `<field>: <what it should be>`. */
export const lineOf =
  (data: unknown) =>
  (issue: z.core.$ZodIssue): ConfigLine => {
    const absent = valueAt(data, issue.path) === undefined;
    return configLineSchema.parse(`${fieldOf(issue.path)}: ${wordsOf(issue, absent)}`);
  };

const fileLine = (words: ConfigGiven): ConfigRead => ({
  is: "invalid",
  lines: [configLineSchema.parse(`the file: ${words}`)],
  repoId: null,
});

const configTextSchema = fileTextSchema.nullable();

/** Reads a config's text, or its absence (null), into one of the four. */
export const readConfig = (given: unknown): ConfigRead => {
  const text = configTextSchema.parse(given);
  if (text === null) return { is: "none" };
  if (text.trim() === "") return fileLine("empty");
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return fileLine("isn't JSON");
  }
  const loose = looseSchema.safeParse(data);
  if (!loose.success) {
    return fileLine("should be an object");
  }
  const repoId = repoIdIn(loose.data);
  const renamed = renamedIn(loose.data);
  if (renamed.length > 0) return { is: "invalid", lines: renamed, repoId };
  const newer = newerIn(loose.data);
  if (newer !== null) return { is: "newer", what: newer, repoId };
  const strict = storeConfigSchema.safeParse(data);
  return strict.success
    ? { is: "read", config: strict.data, repoId }
    : { is: "invalid", lines: strict.error.issues.map(lineOf(data)), repoId };
};

/** The JSON store's root, as a config read names it; null with none, or with no config read. */
export const jsonRootIn = (config: ConfigRead): JsonRoot | null =>
  config.is === "read" ? jsonRootOf(config.config) : null;
