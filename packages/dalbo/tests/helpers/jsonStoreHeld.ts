import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { z } from "zod";
import { defaultBranded, freeText, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  JSONL_FS,
} from "dalbo-facts";
import { KIND_SCHEMAS_FOLDER } from "#src/workspace/shippedFiles.ts";
import { dalbo, freshWorkspace, type RealRun, storeOf } from "./realDalbo.ts";
import type { Counts } from "./storeCounts.ts";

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
export const saidBy = (...runs: readonly RealRun[]): ShownWords => {
  const said = runs.map(
    (run, at) =>
      `run ${String(at + 1)}, exit ${String(run.code)}\nstdout: ${run.stdout}\nstderr: ${run.stderr}`,
  );
  return shownWords(said.join("\n"));
};

/** A run that has to end well before a check can go on. */
export const passed = (run: RealRun): RealRun => {
  if (run.code !== 0) throw new Error(saidBy(run));
  return run;
};

export const initJson = (workspace: FilePath, store: typeof JSONL_FS | "trio"): Promise<RealRun> =>
  dalbo(workspace, ["init", "--store", store, "--root", rootOf(workspace)], AS);

export const setUpJson = async (store: typeof JSONL_FS | "trio"): Promise<FilePath> => {
  const workspace = await freshWorkspace();
  const made = await initJson(workspace, store);
  passed(made);
  return workspace;
};

type Texts = Readonly<Record<z.input<typeof filePathSchema>, FileText>>;

/** Every file under `folder`, by its path from there, to its bytes as text; none, no folder. */
export const filesUnder = async (folder: FilePath): Promise<Texts> => {
  const entries = await readdir(folder, { withFileTypes: true, recursive: true }).catch(() => []);
  const files = entries.filter((entry) => entry.isFile());
  const all = await Promise.all(
    files.map(async (entry): Promise<readonly [path: FilePath, text: FileText]> => {
      const path = join(entry.parentPath, entry.name);
      const contents = await readFile(path, "utf8");
      return [filePathSchema.parse(relative(folder, path)), fileTextSchema.parse(contents)];
    }),
  );
  return Object.fromEntries(all);
};

/** What's in the store's own folder, by name: the JSON store keeps only its config and lock there. */
export const besideConfig = async (workspace: FilePath): Promise<readonly FilePath[]> => {
  const files = await filesUnder(storeOf(workspace));
  return Object.keys(files)
    .filter((name) => name !== "dalbo-store.json" && !name.startsWith("dalbo-store.lock"))
    .map((name) => filePathSchema.parse(name));
};

const lineSchema = z
  .object({
    type: defaultBranded("LoggedKind", z.string()).schema(),
    id: defaultBranded("LoggedId", z.string()).schema(),
    author: defaultBranded("LoggedAuthor", z.string()).schema(),
    atTime: freeText("when a logged fact was so"),
    commandName: freeText("a logged command's name").optional(),
    commandOutcome: freeText("how a logged command went").optional(),
  })
  .catchall(z.json());

/** A log's line: the log it's in, from `store/`, its text, and its fact. */
export interface Logged {
  readonly log: FilePath;
  readonly line: LogLine;
  readonly fact: ReturnType<typeof lineSchema.parse>;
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
              log: filePathSchema.parse(log),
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
export const jsonCounts = async (workspace: FilePath): Promise<Counts> => {
  const logged = await loggedIn(workspace);
  const kinds = logged.map(({ fact }) => fact.type).filter((kind) => kind !== "commandRan");
  const byKind = Map.groupBy(kinds, (kind) => `${JSONL_FS} ${kind}`);
  const files = await filesUnder(rootOf(workspace));
  const others = Object.entries(files).filter(([name]) => !name.endsWith(".log.jsonl"));
  return {
    ...Object.fromEntries([...byKind].map(([name, all]) => [name, all.length])),
    ...Object.fromEntries(others.map(([name, text]) => [`json file ${name}`, text])),
  };
};

const PACKAGE = join(import.meta.dirname, "..", "..");

/** Why a line isn't valid by its kind's JSON Schema file, or none (slice-003a2a's files). */
export const refusedBySchema = async ({ fact }: Logged): Promise<ShownWords | null> => {
  const file = join(PACKAGE, KIND_SCHEMAS_FOLDER, `${fact.type}.schema.json`);
  const contents = await readFile(file, "utf8");
  const schema = z.fromJSONSchema(z.looseObject({}).parse(JSON.parse(contents)));
  const { type, id: _id, author: _author, ...fields } = fact;
  const read = schema.safeParse(fields);
  return read.success ? null : shownWords(`${type}: ${read.error.message}`);
};
