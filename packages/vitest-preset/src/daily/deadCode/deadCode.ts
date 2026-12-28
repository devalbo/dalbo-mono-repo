import { Buffer } from "node:buffer";
import { freeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type DeadCodeDaily,
  deadCodeDailySchema,
  deadCodeFileSchema,
  type deadCodeFoundSchema,
  type deadCodeKindSchema,
  type deadCodeRunSchema,
} from "./deadCode.contract.ts";

/** knip's two reports, with the tests and without, as the one list a daily keeps (slice-023c). */

type Found = Inferred<typeof deadCodeFoundSchema>;
type Kind = Inferred<typeof deadCodeKindSchema>;
type Run = Inferred<typeof deadCodeRunSchema>;

/** knip's own words for what it finds. */
const knipKindSchema = z.enum([
  "files",
  "exports",
  "types",
  "dependencies",
  "devDependencies",
  "unlisted",
]);
const KINDS: Readonly<Record<Inferred<typeof knipKindSchema>, Kind>> = {
  files: "file",
  exports: "export",
  types: "type",
  dependencies: "dependency",
  devDependencies: "dependency",
  unlisted: "unlisted",
};

/** A report of knip's, or its package.json, as `JSON.parse` gives it: each is read by its schema below. */
export type KnipJson =
  | Exclude<Json, readonly Json[] | Readonly<Record<JsonName, Json>>>
  | readonly KnipJson[]
  | KnipJsonObject;
type Json = z.core.util.JSONType;
type JsonName = z.input<z.ZodString>;
interface KnipJsonObject {
  readonly [name: JsonName]: KnipJson;
}

/** A file with what's found in it: a list for each of knip's kinds, most of them empty. */
const issueSchema = z.object({ file: deadCodeFileSchema }).catchall(z.array(z.json()));
const namedSchema = z.object({ name: freeText("the name nothing uses") });
/** What `knip --reporter json` prints, as far as it's read here. */
const reportSchema = z.object({ issues: z.array(issueSchema) });
const packageSchema = z.object({ version: deadCodeDailySchema.shape.knipVersion });

/** A kind this doesn't know is refused, not passed over: knip.jsonc turns the others off. */
const kindOf = (key: PropertyKey): Kind => {
  const kind = knipKindSchema.safeParse(key).data;
  if (kind === undefined)
    throw new Error(`knip found some of a kind this doesn't read: ${String(key)}`);
  return KINDS[kind];
};

const foundIn = (report: KnipJson, foundBy: Run) =>
  reportSchema.parse(report).issues.flatMap(({ file, ...lists }) =>
    Object.entries(lists).flatMap(([key, items]) =>
      items.map((item) => {
        const kind = kindOf(key);
        return { kind, file, name: kind === "file" ? null : namedSchema.parse(item).name, foundBy };
      }),
    ),
  );

/** By file, then kind, then name. */
const orderOf = ({ file, kind, name }: Pick<Found, "file" | "kind" | "name">) =>
  [file, kind, name ?? ""].join("\0");

interface KnipReports {
  readonly knipPackage: KnipJson;
  readonly everything: KnipJson;
  readonly production: KnipJson;
}
/** One of each: what both runs find is `everything`'s, whose are given first. */
export const deadCodeOf = (reports: KnipReports): DeadCodeDaily => {
  const { found, ...rest } = deadCodeDailySchema.parse({
    knipVersion: packageSchema.parse(reports.knipPackage).version,
    found: [
      ...foundIn(reports.everything, "everything"),
      ...foundIn(reports.production, "production"),
    ],
  });
  const same = Map.groupBy(found, (one) => orderOf(one));
  return {
    ...rest,
    found: [...same.values()]
      .flatMap((these) => these.slice(0, 1))
      .toSorted((one, other) =>
        Buffer.compare(Buffer.from(orderOf(one)), Buffer.from(orderOf(other))),
      ),
  };
};
