import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { delimiter, join } from "node:path";
import { expect } from "vitest";
import { type FilePath, filePathSchema, toolArgSchema } from "../../../src/adapters/ports.ts";
import { filesOf, zipNameSchema, zipOf } from "../../../src/facts/export/zip.ts";
import { rowsOfCsv } from "../../helpers/commandsRun.ts";
import { dalbo, freshFolder, setUpWorkspace, storeOf } from "../../helpers/realDalbo.ts";

/**
 * The files slice-012a's V8 gives `bin/scrubCheck.ts`, in dalbo's own row forms: an export's zip and
 * a pending file written by the real binary, each with a placeholder where a secret is then put by
 * hand, as a dalbo without the scrubber would have kept it; and the run of the check itself.
 */

export const CHECK = join(import.meta.dirname, "..", "..", "..", "bin", "scrubCheck.ts");

const AS = { DALBO_AUTHOR: "devalbo" } as const;

/** Where a secret goes: words dalbo keeps as typed, and nothing else holds. */
export const IN_EXPORT = "placeholderInExport";
export const IN_PENDING = "placeholderInPending";

export interface Written {
  readonly folder: FilePath;
  /** The export, clean: its `commandRan` rows hold `IN_EXPORT`. */
  readonly zip: Uint8Array;
  /** The pending file's text, clean: its row holds `IN_PENDING`. */
  readonly pending: string;
  /** The id of the export's row that holds `IN_EXPORT`. */
  readonly rowId: string;
}

/** A write's row in the export, a read's in the pending file, by the real binary. */
export const written = async (): Promise<Written> => {
  const workspace = await setUpWorkspace("sqlite");
  const added = await dalbo(
    workspace,
    ["slice", "add", "--name", "one", "--because", IN_EXPORT],
    AS,
  );
  expect(added.code, added.stderr).toBe(0);
  const folder = await freshFolder();
  const zipPath = join(folder, "facts.zip");
  expect((await dalbo(workspace, ["facts", "export", zipPath], AS)).code).toBe(0);
  expect((await dalbo(workspace, ["slices", "--because", IN_PENDING], AS)).code).toBe(0);
  const zip = new Uint8Array(await readFile(zipPath));
  const pending = await readFile(`${storeOf(workspace)}.pending.jsonl`, "utf8");
  expect(pending).toContain(IN_PENDING);
  const read = filesOf(zip);
  if (read.is === "refused") throw new Error(read.why);
  const csv = read.files.find(({ name }) => name === "commandRan.csv");
  const row = rowsOfCsv(new TextDecoder().decode(csv?.bytes)).find((each) =>
    (each["invokedBecause"] ?? "").includes(IN_EXPORT),
  );
  return { folder, zip, pending, rowId: row?.["id"] ?? "" };
};

/** The zip with `placeholder` replaced by `secret` in every file; with `only`, just those files. */
export const zipWith = (
  zip: Uint8Array,
  placeholder: string,
  secret: string,
  only: ((name: string) => boolean) | null = null,
): Uint8Array => {
  const read = filesOf(zip);
  if (read.is === "refused") throw new Error(read.why);
  const files = read.files.flatMap(({ name, bytes }) => {
    if (only !== null && !only(name)) return [];
    const text = new TextDecoder().decode(bytes).replaceAll(placeholder, secret);
    return [{ name: zipNameSchema.parse(name), bytes: new TextEncoder().encode(text) }];
  });
  return zipOf(files);
};

/** A file in `folder` holding `content`, its path. */
export const fileIn = async (
  folder: FilePath,
  name: string,
  content: string | Uint8Array,
): Promise<string> => {
  const path = filePathSchema.parse(join(folder, name));
  await writeFile(path, content);
  return path;
};

export interface Checked {
  readonly code: number | null;
  readonly said: string;
}

/** Where a run is, and which `git` it finds first on its `PATH` (slice-024): this process's, unless said. */
export interface RunIn {
  readonly folder: FilePath;
  readonly gitIn: FilePath;
}

/** `node bin/scrubCheck.ts <args>`: how it exited, and everything it printed. */
export const scrubCheck = async (
  args: readonly string[],
  runIn: RunIn | null = null,
): Promise<Checked> => {
  const path = runIn === null ? "" : `${runIn.gitIn}${delimiter}`;
  const child = spawn(process.execPath, [CHECK, ...args.map((arg) => toolArgSchema.parse(arg))], {
    ...(runIn === null ? {} : { cwd: runIn.folder }),
    env: { ...process.env, NO_COLOR: "1", PATH: `${path}${process.env["PATH"] ?? ""}` },
  });
  let said = "";
  child.stdout.on("data", (chunk: Buffer) => {
    said += chunk.toString();
  });
  child.stderr.on("data", (chunk: Buffer) => {
    said += chunk.toString();
  });
  const code = await new Promise<number | null>((resolve) => {
    child.on("close", resolve);
  });
  return { code, said };
};
