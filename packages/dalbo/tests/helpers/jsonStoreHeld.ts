import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { z } from "zod";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { type FilePath, filePathSchema, JSONL_FS } from "dalbo-facts";
import { KIND_SCHEMAS_FOLDER } from "#src/workspace/shippedFiles.ts";
import { dalbo, freshWorkspace, type RealRun, storeOf } from "./realDalbo.ts";

/**
 * A JSON store on disk, read as a person would, by its files (cl-rv1's verification of slice-003a3,
 * J1 to J8). Nothing of dalbo's that writes or reads the logs is called, so the checks hold however
 * the store is built.
 */

export const AS = { DALBO_AUTHOR: "devalbo" };

/** The JSON store's root under `TEST_DALBO_STORE_DIR`: `records/` beside the store (Design 11). */
export const rootOf = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(workspace, "records"));

/** The folder of the logs (Design 1). */
export const logsOf = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(rootOf(workspace), "store"));

export const journalOf = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(logsOf(workspace), "journal.jsonl"));

const logLineSchema = defaultBranded("LogLine", z.string()).schema();
export type LogLine = Inferred<typeof logLineSchema>;

/** Both streams and the exit of each run: what a failure prints, so it's read from one failure. */
export const saidBy = (...runs: readonly RealRun[]): string =>
  runs
    .map(
      (run, at) =>
        `run ${String(at + 1)}, exit ${String(run.code)}\nstdout: ${run.stdout}\nstderr: ${run.stderr}`,
    )
    .join("\n");

/** A run that has to end well before a check can go on. */
export const passed = (run: RealRun): RealRun => {
  if (run.code !== 0) throw new Error(saidBy(run));
  return run;
};

export const initJson = (workspace: FilePath, store: typeof JSONL_FS | "trio"): Promise<RealRun> =>
  dalbo(workspace, ["init", "--store", store, "--root", rootOf(workspace)], AS);

export const setUpJson = async (store: typeof JSONL_FS | "trio" = JSONL_FS): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  passed(await initJson(workspace, store));
  return workspace;
};

/** Every file under `folder`, by its path from there, to its bytes as text; none, no folder. */
export const filesUnder = async (folder: FilePath): Promise<Readonly<Record<string, string>>> => {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true }).catch(() => []);
  const files = entries.filter((entry) => entry.isFile());
  const all = await Promise.all(
    files.map(async (entry): Promise<readonly [string, string]> => {
      const path = join(entry.parentPath, entry.name);
      return [relative(folder, path), await readFile(path, "utf8")];
    }),
  );
  return Object.fromEntries(all);
};

/** What's in the store's own folder, by name: the JSON store keeps only its config and lock there. */
export const besideConfig = async (workspace: FilePath): Promise<readonly string[]> => {
  const files = await filesUnder(storeOf(workspace));
  return Object.keys(files).filter(
    (name) => name !== "dalbo-store.json" && !name.startsWith("dalbo-store.lock"),
  );
};

const lineSchema = z.looseObject({ type: z.string(), id: z.string(), author: z.string() });

/** A log's line: the log it's in, from `store/`, its text, and its fact. */
export interface Logged {
  readonly log: string;
  readonly line: LogLine;
  readonly fact: z.infer<typeof lineSchema>;
}

/** Every line of every log, each a whole JSON fact, or this throws naming the log and the line. */
export const loggedIn = async (workspace: FilePath): Promise<readonly Logged[]> => {
  const files = await filesUnder(logsOf(workspace));
  return Object.entries(files)
    .filter(([log]) => log.endsWith(".log.jsonl"))
    .flatMap(([log, text]) => {
      if (!text.endsWith("\n")) throw new Error(`${log} doesn't end with a newline: ${text}`);
      return text
        .slice(0, -1)
        .split("\n")
        .map((line, at) => {
          try {
            return {
              log,
              line: logLineSchema.parse(line),
              fact: lineSchema.parse(JSON.parse(line)),
            };
          } catch (error) {
            throw new Error(`${log}, line ${String(at + 1)}, is no fact: ${line}`, {
              cause: error,
            });
          }
        });
    });
};

/** The lines but `commandRan`'s, which every command adds to. */
export const withoutRan = (logged: readonly Logged[]): readonly LogLine[] =>
  logged
    .filter(({ fact }) => fact.type !== "commandRan")
    .map(({ line }) => line)
    .toSorted();

/**
 * What the JSON store's root holds, for "nothing was written" (H1, H3): its lines counted by kind,
 * `jsonl-fs <type>`, but `commandRan`'s, and every other file whole, the pages among them; none, no root.
 */
export const jsonCounts = async (
  workspace: FilePath,
): Promise<Readonly<Record<string, number | string>>> => {
  const counts: Record<string, number | string> = {};
  const logged = await loggedIn(workspace);
  for (const { fact } of logged) {
    if (fact.type === "commandRan") continue;
    counts[`${JSONL_FS} ${fact.type}`] = Number(counts[`${JSONL_FS} ${fact.type}`] ?? 0) + 1;
  }
  const files = await filesUnder(rootOf(workspace));
  for (const [name, text] of Object.entries(files)) {
    if (!name.endsWith(".log.jsonl")) counts[`json file ${name}`] = text;
  }
  return counts;
};

const PACKAGE = join(import.meta.dirname, "..", "..");

/** Why a line isn't valid by its kind's JSON Schema file, or none (slice-003a2a's files). */
export const refusedBySchema = async ({ fact }: Logged): Promise<string | null> => {
  const file = join(PACKAGE, KIND_SCHEMAS_FOLDER, `${fact.type}.schema.json`);
  const schema = z.fromJSONSchema(
    z.looseObject({}).parse(JSON.parse(await readFile(file, "utf8"))),
  );
  const { type, id: _id, author: _author, ...fields } = fact;
  const read = schema.safeParse(fields);
  return read.success ? null : `${type}: ${read.error.message}`;
};
