import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { fileTextSchema, type OldRow } from "dalbo-facts";
import { z } from "zod";
import type { FileOps, JsonPath } from "#src/fileOps.ts";

/**
 * The JSON store's file operations in memory (slice-003a3, Design 11): each operation recorded, in
 * order, and stoppable after any, as a process killed there would be. A store reopened after a stop
 * is opened on `memoryFileOps(stopped.files)`: the same files, nothing stopping.
 */

const countSchema = counted("file operations", z.int().nonnegative());
type Count = Inferred<typeof countSchema>;

/** An operation done, as `<name> <path>`. */
export const operationDoneSchema = defaultBranded("OperationDone", z.string().min(1)).schema();
type Operation = Inferred<typeof operationDoneSchema>;

/** A file's text in memory: a test sets it plain, and it's read as a file's text is. */
type TextHeld = z.input<typeof fileTextSchema>;
type FilesHeld = Map<JsonPath, TextHeld>;

/** The kinds of row whose appends fail. */
type Refusing = ReadonlySet<OldRow["type"]>;

/** What a stop throws: the process is gone from here on. */
export class StoppedError extends Error {
  override readonly name = "StoppedError";
  constructor(at: Count) {
    super(`stopped after operation ${String(at)}`);
  }
}

export interface MemoryFileOps {
  readonly ops: FileOps;
  /** Each file's text, by its path. */
  readonly files: FilesHeld;
  /** Each operation done, in order. */
  readonly done: readonly Operation[];
  /** Every operation after the `count`th from now throws `StoppedError`. */
  readonly stopAfter: (count: Count) => void;
  /** The `count`th operation from now fails, once, and the rest go on: a fault, not a stop. */
  readonly failAt: (count: Count) => void;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** What each operation passes first, which records it or stops. */
type Step = (name: keyof FileOps, path: JsonPath) => void;

/** Those that change nothing. */
const readingOver = (
  files: Pick<FilesHeld, "get" | "keys">,
  step: Step,
): Pick<FileOps, "read" | "list" | "sync"> => ({
  read: (path) => {
    step("read", path);
    const text = files.get(path);
    return Promise.resolve(text === undefined ? null : fileTextSchema.parse(text));
  },
  list: (folder) => {
    step("list", folder);
    const under = [...files.keys()].filter((path) => path.startsWith(`${folder}/`));
    return Promise.resolve(under);
  },
  sync: (path) => {
    step("sync", path);
    return Promise.resolve();
  },
});

/** Those that change a file, an append of a line of a type in `refusing` failing. */
const changingOver = (
  files: FilesHeld,
  step: Step,
  refusing: Refusing,
): Omit<FileOps, "read" | "list" | "sync"> => ({
  append: (path, text) => {
    step("append", path);
    const refused = [...refusing].find((type) => text.includes(`"type":"${type}"`));
    if (refused !== undefined) return Promise.reject(new Error(`${refused} refused by the test`));
    files.set(path, `${files.get(path) ?? ""}${text}`);
    return Promise.resolve();
  },
  writeWhole: (path, text) => {
    step("writeWhole", path);
    files.set(path, text);
    return Promise.resolve();
  },
  cutTo: (path, length) => {
    step("cutTo", path);
    const bytes = encoder.encode(files.get(path) ?? "");
    files.set(path, decoder.decode(bytes.slice(0, length)));
    return Promise.resolve();
  },
  remove: (path) => {
    step("remove", path);
    files.delete(path);
    return Promise.resolve();
  },
});

/**
 * File operations over `files`, the same map a reopened store is given; an append of a line of a
 * type in `refusing` fails, a fault the store meets at its append.
 */
export const memoryFileOps = (
  files: FilesHeld = new Map(),
  refusing: Refusing = new Set(),
): MemoryFileOps => {
  const done: Operation[] = [];
  // How many are done by then, where one's been asked for.
  const asked = new Map<"stop" | "fail", Count>();
  const step: Step = (name, path) => {
    const stopAt = asked.get("stop");
    if (stopAt !== undefined && done.length >= stopAt) throw new StoppedError(stopAt);
    if (asked.get("fail") === done.length) {
      asked.delete("fail");
      throw new Error(`${name} ${path} failed, by the test`);
    }
    done.push(operationDoneSchema.parse(`${name} ${path}`));
  };
  return {
    ops: { ...readingOver(files, step), ...changingOver(files, step, refusing) },
    files,
    done,
    stopAfter: (count) => {
      asked.set("stop", done.length + count);
    },
    failAt: (count) => {
      asked.set("fail", done.length + count - 1);
    },
  };
};
