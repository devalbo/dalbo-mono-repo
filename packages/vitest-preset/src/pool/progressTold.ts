import {
  type SharedDalboFolder,
  type SuiteProgress,
  takenWorkerSchema,
  type Workers,
} from "dalbo-shared-dalbo-folder";
import type { Plugin } from "vitest/config";
import type { Reporter, TestModule, Vitest } from "vitest/node";
import { LONGEST_LIMIT_MS } from "#src/inTests/programLimit.ts";

/**
 * How far a suite has got, told as Vitest tells it (slice-031h2, Design 12). A part is a file's tests found, a test ended, a
 * counted piece of a long test, by Vitest's own `annotate`, or the coverage gathered. How many there are goes up as files are read.
 */

export interface Told extends Pick<SharedDalboFolder, "progressed" | "waitsForPerson"> {
  /** How many workers it was given. */
  readonly workers: Workers;
  /** Open till a person closes it: between rounds it waits for them. */
  readonly watching: boolean;
  /** Stepped through: at any moment it may be standing at a breakpoint. */
  readonly stepped: boolean;
}

type Counted = keyof Omit<SuiteProgress, "files">;
const doingSchema = takenWorkerSchema.shape.doing.unwrap();

export const progressReporter = ({
  progressed,
  waitsForPerson,
  stepped,
  watching,
}: Omit<Told, "workers">): Reporter => {
  const parts = new Map<Counted, SuiteProgress["done"]>();
  const files = new Map<TestModule["id"], SuiteProgress["files"][number]>();
  const part = (which: Counted) => parts.get(which) ?? 0;
  const more = (done: SuiteProgress["done"], of: SuiteProgress["of"]) => {
    parts.set("done", part("done") + done).set("of", part("of") + of);
    progressed({ done: part("done"), of: part("of"), files: [...files.values()] });
    if (stepped) waitsForPerson();
  };
  return {
    onTestRunStart: (specifications) => {
      parts.clear();
      files.clear();
      more(0, specifications.length);
    },
    onTestModuleQueued: ({ id, relativeModuleId }) => {
      files.set(id, doingSchema.parse(relativeModuleId));
      more(0, 0);
    },
    onTestModuleCollected: ({ children }) => {
      more(1, [...children.allTests()].length);
    },
    onTestCaseResult: () => {
      more(1, 0);
    },
    onTestCaseAnnotate: () => {
      more(1, 1);
    },
    onTestModuleEnd: ({ id }) => {
      files.delete(id);
      more(0, 0);
    },
    onCoverage: () => {
      more(1, 1);
    },
    onTestRunEnd: () => {
      files.clear();
      more(0, 0);
      if (watching) waitsForPerson();
    },
  };
};

declare global {
  /** Each Vitest whose progress is told already: on the process, since a config's modules are loaded afresh for each project. */
  var dalboProgressTold: WeakSet<Vitest> | undefined;
}

/** Tells a run's progress, and stops one that Vitest let have more workers than it was given, whichever way it was told to. */
export const progressTold = (told: Told): Plugin => ({
  name: "dalbo:progress",
  configureVitest: ({ vitest, project }) => {
    const { hookTimeout } = project.config;
    if (hookTimeout > LONGEST_LIMIT_MS) {
      throw new Error(
        `vitest-preset: a hook is let have ${hookTimeout} ms, and the most is ${LONGEST_LIMIT_MS} (slice-031h2)`,
      );
    }
    const { maxWorkers, reporters } = vitest.config;
    if (maxWorkers > told.workers) {
      throw new Error(
        `vitest-preset: this run was given ${told.workers} workers, and Vitest settled on ${maxWorkers}: say how many by --maxWorkers`,
      );
    }
    globalThis.dalboProgressTold ??= new WeakSet();
    if (globalThis.dalboProgressTold.has(vitest)) return;
    globalThis.dalboProgressTold.add(vitest);
    reporters.push(progressReporter(told));
  },
});
