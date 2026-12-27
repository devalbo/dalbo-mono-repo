import { fileTextSchema } from "dalbo-facts";
import type { FileOps, JsonPath } from "#src/fileOps.ts";

/**
 * The JSON store's file operations in memory (slice-003a3, Design 11): each operation recorded, in
 * order, and stoppable after any, as a process killed there would be. A store reopened after a stop
 * is opened on `memoryFileOps(stopped.files)`: the same files, nothing stopping.
 */

/** What a stop throws: the process is gone from here on. */
export class Stopped extends Error {
  constructor(at: number) {
    super(`stopped after operation ${String(at)}`);
  }
}

export interface MemoryFileOps {
  readonly ops: FileOps;
  /** Each file's text, by its path. */
  readonly files: Map<JsonPath, string>;
  /** Each operation done, in order, as `<name> <path>`. */
  readonly done: readonly string[];
  /** Every operation after the `count`th from now throws `Stopped`. */
  readonly stopAfter: (count: number) => void;
  /** The `count`th operation from now fails, once, and the rest go on: a fault, not a stop. */
  readonly failAt: (count: number) => void;
  /** `run` is begun once, as the `count`th operation from now is done, and not waited for. */
  readonly meetAt: (count: number, run: () => void) => void;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** The operations over `files`, each first passing `step`, which records it or stops. */
const opsOver = (
  files: Map<JsonPath, string>,
  step: (name: string, path: JsonPath) => void,
  refusing: ReadonlySet<string>,
): FileOps => ({
  read: (path) => {
    step("read", path);
    const text = files.get(path);
    return Promise.resolve(text === undefined ? null : fileTextSchema.parse(text));
  },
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
    files.set(path, decoder.decode(encoder.encode(files.get(path) ?? "").slice(0, length)));
    return Promise.resolve();
  },
  remove: (path) => {
    step("remove", path);
    files.delete(path);
    return Promise.resolve();
  },
  list: (folder) => {
    step("list", folder);
    return Promise.resolve([...files.keys()].filter((path) => path.startsWith(`${folder}/`)));
  },
  sync: (path) => {
    step("sync", path);
    return Promise.resolve();
  },
});

type Stops = Pick<MemoryFileOps, "done" | "stopAfter" | "failAt" | "meetAt">;
interface Stepping extends Stops {
  readonly step: (name: string, path: JsonPath) => void;
}

/** Each operation recorded, stopped, failed or met, as a test has said. */
const stepping = (): Stepping => {
  const done: string[] = [];
  const meets = new Map<number, () => void>();
  let stopAt: number | null = null;
  let failAt: number | null = null;
  return {
    done,
    step: (name, path) => {
      if (stopAt !== null && done.length >= stopAt) throw new Stopped(stopAt);
      if (failAt === done.length) {
        failAt = null;
        throw new Error(`${name} ${path} failed, by the test`);
      }
      done.push(`${name} ${path}`);
      meets.get(done.length)?.();
    },
    stopAfter: (count) => {
      stopAt = done.length + count;
    },
    failAt: (count) => {
      failAt = done.length + count - 1;
    },
    meetAt: (count, run) => {
      meets.set(done.length + count, run);
    },
  };
};

/**
 * File operations over `files`, the same map a reopened store is given; an append of a line of a
 * type in `refusing` fails, a fault the store meets at its append.
 */
export const memoryFileOps = (
  files = new Map<JsonPath, string>(),
  refusing: ReadonlySet<string> = new Set(),
): MemoryFileOps => {
  const { step, ...stops } = stepping();
  return { ops: opsOver(files, step, refusing), files, ...stops };
};
