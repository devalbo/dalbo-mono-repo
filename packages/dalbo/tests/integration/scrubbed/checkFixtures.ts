import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "vitest";
import type { z } from "zod";
import {
  type FactId,
  factIdSchema,
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
} from "dalbo-facts";
import { filesOf, type ZipName, zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import { rowsOfCsv } from "#tests/helpers/commandsRun.ts";
import { pendingTextOf } from "#tests/helpers/locks/pending/pendingFiles.ts";
import { dalbo, freshFolder, setUpWorkspace } from "#tests/helpers/realDalbo.ts";

/**
 * The files slice-012a's V8 gives `bin/scrubCheck.ts`, in dalbo's own row forms: an export's zip and
 * a pending file written by the real binary, each with a placeholder where a secret is then put by
 * hand, as a dalbo without the scrubber would have kept it.
 */

const AS = { DALBO_AUTHOR: "devalbo" } as const;

/** Where a secret goes: words dalbo keeps as typed, and nothing else holds. */
export const IN_EXPORT = "placeholderInExport";
export const IN_PENDING = "placeholderInPending";

export interface Written {
  readonly folder: FilePath;
  /** The export, clean: its `commandRan` rows hold `IN_EXPORT`. */
  readonly zip: Uint8Array;
  /** The pending file's text, clean: its row holds `IN_PENDING`. */
  readonly pending: FileText;
  /** The id of the export's row that holds `IN_EXPORT`. */
  readonly rowId: FactId;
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
  const ran = await dalbo(workspace, ["facts", "export", zipPath], AS);
  expect(ran.code).toBe(0);
  const slices = await dalbo(workspace, ["slices", "--because", IN_PENDING], AS);
  expect(slices.code).toBe(0);
  const contents = await readFile(zipPath);
  const zip = new Uint8Array(contents);
  const pendingText = await pendingTextOf(workspace);
  const pending = fileTextSchema.parse(pendingText);
  expect(pending).toContain(IN_PENDING);
  const read = filesOf(zip);
  if (read.is === "refused") throw new Error(read.why);
  const csv = read.files.find(({ name }) => name === "commandRan.csv");
  const row = rowsOfCsv(new TextDecoder().decode(csv?.bytes)).find((each) =>
    (each["invokedBecause"] ?? "").includes(IN_EXPORT),
  );
  return { folder, zip, pending, rowId: factIdSchema.parse(row?.["id"]) };
};

/** A file's text, or words in it, as a test writes them, before they're read. */
type Text = z.input<typeof fileTextSchema>;

/** The zip with `placeholder` replaced by `secret` in every file; with `only`, just those files. */
export const zipWith = (
  zip: Uint8Array,
  placeholder: Text,
  secret: Text,
  only: ((name: ZipName) => boolean) | null,
): Uint8Array => {
  const read = filesOf(zip);
  if (read.is === "refused") throw new Error(read.why);
  const [from, to] = [fileTextSchema.parse(placeholder), fileTextSchema.parse(secret)];
  const files = read.files.flatMap(({ name, bytes }) => {
    if (only !== null && !only(name)) return [];
    const text = new TextDecoder().decode(bytes).replaceAll(from, to);
    return [{ name: zipNameSchema.parse(name), bytes: new TextEncoder().encode(text) }];
  });
  return zipOf(files);
};

/** A file in `folder` holding `content`, its path. */
export const fileIn = async (
  folder: FilePath,
  name: z.input<typeof filePathSchema>,
  content: Text | Uint8Array,
): Promise<FilePath> => {
  const path = filePathSchema.parse(join(folder, name));
  await writeFile(path, typeof content === "string" ? fileTextSchema.parse(content) : content);
  return path;
};
