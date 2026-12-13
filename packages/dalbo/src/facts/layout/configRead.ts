import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { RepoId } from "../storeWhere.ts";
import { repoIdSchema } from "../storeWhere.ts";
import type { StoreConfig } from "./config.ts";
import { storeConfigSchema, STORE_TYPES } from "./config.ts";

/**
 * A config's text read, told apart three ways before the strict parse (implementation, choice 6):
 * another repo's, a newer dalbo's, or a mistake. The strict schema would refuse all three alike.
 * Each read says the repo id it found, if any could be read, since another repo's store is said
 * first, whatever else is wrong with it (cl-rp1's J).
 */
export type ConfigRead =
  | { readonly is: "none" }
  | { readonly is: "read"; readonly config: StoreConfig; readonly repoId: RepoId | null }
  | { readonly is: "newer"; readonly what: Newer; readonly repoId: RepoId | null }
  | { readonly is: "invalid"; readonly lines: readonly string[]; readonly repoId: RepoId | null };

/** What a newer dalbo wrote that this one doesn't know. */
export type Newer = { readonly format: number } | { readonly storeType: string };

/** Only what tells the three apart: anything else in the file is the strict parse's. */
const looseSchema = z.looseObject({
  format: z.unknown().optional(),
  repo: z.unknown().optional(),
  stores: z.unknown().optional(),
});
type Loose = Inferred<typeof looseSchema>;
const looseRepoSchema = z.looseObject({ id: repoIdSchema });
const looseTypesSchema = z.array(z.looseObject({ type: z.unknown() }));

const wordLike = /^[a-z][a-z0-9-]*$/u;

/** A `format` or a store `type` that's well formed and unknown: a newer dalbo wrote it. */
const newerIn = (loose: Loose): Newer | null => {
  if (typeof loose.format === "number" && loose.format !== 1) return { format: loose.format };
  const known: readonly unknown[] = STORE_TYPES;
  const stores = looseTypesSchema.safeParse(loose.stores);
  const unknownType = (stores.success ? stores.data : [])
    .map((entry) => entry.type)
    .find((type) => typeof type === "string" && wordLike.test(type) && !known.includes(type));
  return typeof unknownType === "string" ? { storeType: unknownType } : null;
};

const repoIdIn = (loose: Loose): RepoId | null => {
  const read = looseRepoSchema.safeParse(loose.repo);
  return read.success ? read.data.id : null;
};

/** A path as a person reads it: `stores[0].config.file`; the whole file when there's none. */
const fieldOf = (path: readonly PropertyKey[]): string =>
  path.length === 0
    ? "the file"
    : path
        .map((part, at) =>
          typeof part === "number" ? `[${part}]` : `${at === 0 ? "" : "."}${String(part)}`,
        )
        .join("");

const valueAt = (data: unknown, path: readonly PropertyKey[]): unknown =>
  path.reduce<unknown>(
    (at, part) => (typeof at === "object" && at !== null ? Reflect.get(at, part) : undefined),
    data,
  );

const aOrAn = (kind: string): string => `${/^[aeiou]/u.test(kind) ? "an" : "a"} ${kind}`;

/** One issue in dalbo's words, `<field>: <what it should be>`; never zod's own text. */
export const lineOf =
  (data: unknown) =>
  (issue: z.core.$ZodIssue): string => {
    const field = fieldOf(issue.path);
    const absent = valueAt(data, issue.path) === undefined;
    if (issue.code === "invalid_type") {
      const kind = aOrAn(issue.expected);
      return absent ? `${field}: missing, and should be ${kind}` : `${field}: should be ${kind}`;
    }
    if (issue.code === "invalid_value") {
      const wanted = issue.values.map((value) => JSON.stringify(value)).join(" or ");
      return absent
        ? `${field}: missing, and should be ${wanted}`
        : `${field}: should be ${wanted}`;
    }
    if (issue.code === "unrecognized_keys") {
      return `${field}: ${issue.keys.join(", ")} isn't a field here`;
    }
    if (issue.code === "invalid_union") {
      return `${field}: should be one of ${STORE_TYPES.join(", ")}`;
    }
    // our own words: every pattern and refinement in the schema is given them
    if (issue.code === "invalid_format" || issue.code === "custom") {
      return `${field}: ${issue.message}`;
    }
    return `${field}: isn't what a store's config holds`;
  };

/** Reads a config's text, or its absence (null), into one of the four. */
export const readConfig = (text: string | null): ConfigRead => {
  if (text === null) return { is: "none" };
  if (text.trim() === "") return { is: "invalid", lines: ["the file: empty"], repoId: null };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { is: "invalid", lines: ["the file: isn't JSON"], repoId: null };
  }
  const loose = looseSchema.safeParse(data);
  if (!loose.success) {
    return { is: "invalid", lines: ["the file: should be an object"], repoId: null };
  }
  const repoId = repoIdIn(loose.data);
  const newer = newerIn(loose.data);
  if (newer !== null) return { is: "newer", what: newer, repoId };
  const strict = storeConfigSchema.safeParse(data);
  return strict.success
    ? { is: "read", config: strict.data, repoId }
    : { is: "invalid", lines: strict.error.issues.map(lineOf(data)), repoId };
};
