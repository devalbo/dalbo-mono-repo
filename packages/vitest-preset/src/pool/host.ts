import { availableParallelism } from "node:os";
import type { dirname } from "node:path";
import type { ShownWords } from "dalbo-brands";
import {
  type SharedDalboFolder,
  sharedDalboFolder,
  type SuiteStarting,
  type Workers,
} from "dalbo-shared-dalbo-folder";
import { configDefaults, type ViteUserConfig } from "vitest/config";
import type { PackageRoot } from "#src/preset.ts";
import type { TestReport } from "#src/reports.ts";
import { type Had, RUN_HAS, type StartedAs } from "./loadedFor.ts";

/** Who asks for workers: this process and its computer, and the suite it's to run (slice-031h). */

/** This process, and the computer it's on. */
export interface Host extends StartedAs {
  /** Sets `RUN_HAS` in it, for what this process starts and for its next config. */
  readonly tell: (had: Had) => void;
  readonly cores: Workers;
  readonly shared: () => Pick<
    SharedDalboFolder,
    "suiteStarting" | "progressed" | "waitsForPerson" | "workersInAll"
  >;
  readonly say: (line: ShownWords) => void;
  readonly atExit: (last: () => void) => void;
}

export const THIS_HOST: Host = {
  env: process.env,
  tell: (had) => {
    process.env[RUN_HAS] = had;
  },
  argv: process.argv,
  pid: process.pid,
  cores: availableParallelism(),
  watches: configDefaults.watch,
  shared: sharedDalboFolder,
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
  atExit: (last) => {
    process.once("exit", last);
  },
};

/** What's run: tests of a kind, by a config. */
export interface Suite {
  /** The repo's root, where its settings are. */
  readonly repo: ReturnType<typeof dirname>;
  /** What the record calls it: the package's folder's name. */
  readonly name: SuiteStarting["package"];
  /** The package's folder, or the repo's own for a run of every package. */
  readonly root: PackageRoot;
  readonly kind: TestReport;
  readonly config: ViteUserConfig;
}
