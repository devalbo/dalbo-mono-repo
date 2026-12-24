import { Buffer } from "node:buffer";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type DeadCodeDaily,
  deadCodeDailySchema,
  type deadCodeFoundSchema,
  type deadCodeKindSchema,
  type deadCodeRunSchema,
} from "./deadCode.contract.ts";

/** knip's two reports, with the tests and without, as the one list a daily keeps (slice-023c). */

type Found = Inferred<typeof deadCodeFoundSchema>;
type Kind = Inferred<typeof deadCodeKindSchema>;
type Run = Inferred<typeof deadCodeRunSchema>;

const KINDS: ReadonlyMap<unknown, Kind> = new Map([
  ["files", "file"],
  ["exports", "export"],
  ["types", "type"],
  ["dependencies", "dependency"],
  ["devDependencies", "dependency"],
  ["unlisted", "unlisted"],
]);

const textSchema = z.string();
/** A file with what's found in it: a list for each of knip's kinds, most of them empty. */
const issueSchema = z.object({ file: textSchema }).catchall(z.array(z.unknown()));
const namedSchema = z.object({ name: textSchema });
/** What `knip --reporter json` prints, as far as it's read here. */
const reportSchema = z.object({ issues: z.array(issueSchema) });
const packageSchema = z.object({ version: textSchema });

/** A kind this doesn't know is refused, not passed over: knip.jsonc turns the others off. */
const kindOf = (key: unknown): Kind => {
  const kind = KINDS.get(key);
  if (kind === undefined)
    throw new Error(`knip found some of a kind this doesn't read: ${String(key)}`);
  return kind;
};

const foundIn = (report: unknown, foundBy: Run) =>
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

/** One of each: what both runs find is `everything`'s, whose are given first. */
export const deadCodeOf = (reports: {
  readonly knipPackage: unknown;
  readonly everything: unknown;
  readonly production: unknown;
}): DeadCodeDaily => {
  const { found, ...rest } = deadCodeDailySchema.parse({
    knipVersion: packageSchema.parse(reports.knipPackage).version,
    found: [
      ...foundIn(reports.everything, "everything"),
      ...foundIn(reports.production, "production"),
    ],
  });
  const once = new Map<unknown, Found>();
  for (const one of found) if (!once.has(orderOf(one))) once.set(orderOf(one), one);
  return {
    ...rest,
    found: [...once.values()].toSorted((one, other) =>
      Buffer.compare(Buffer.from(orderOf(one)), Buffer.from(orderOf(other))),
    ),
  };
};
