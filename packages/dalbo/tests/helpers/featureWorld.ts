import { chmod, copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { QuickPickleWorld } from "quickpickle";
import { expect } from "vitest";
import { existsSync } from "node:fs";
import { type FilePath, filePathSchema } from "../../src/adapters/ports.ts";
import { type Built, builtKindSchema } from "../../src/facts/layout/setUp.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";
import type { RelayAddress } from "../../src/facts/relayAddress.ts";
import { commandSchema, readCommand } from "./featureWords.ts";
import {
  dalbo,
  freshFolder,
  freshWorkspace,
  type RealRun,
  relayForTests,
  storeOf,
} from "./realDalbo.ts";
import { jsonCounts } from "./jsonStoreHeld.ts";
import { type Counts, storeCounts } from "./storeCounts.ts";

/**
 * The features' world (docs/dalbo/features/): a scenario's workspace and store, the commands it
 * runs on the real binary, and its stores counted. The steps (tests/integration/steps.ts) act on it.
 */

export const PLANS = join("docs", "dalbo", "plans");
const TEMPLATE = join(import.meta.dirname, "..", "..", "..", "..", PLANS, "TEMPLATE.md");
/** Who the set-up's writes are signed by. */
export const MAINTAINER = "devalbo";
/** The step a scenario names to have its stores counted before its command. */
export const NOTHING_WRITTEN = "nothing was written";

const viaRelay = relayForTests();

/**
 * The set's store: its project's `DALBO_FEATURE_STORE` (vitest.config.ts; slice-003a1, Design 1),
 * which every scenario's commands are run with; a project without one is refused, never defaulted.
 */
export const setStore = (): Built => {
  const raw = process.env["DALBO_FEATURE_STORE"];
  if (raw === undefined) {
    throw new Error("the features run in a set: DALBO_FEATURE_STORE names its store");
  }
  return builtKindSchema.parse(raw);
};

/** The set's words for where a write went: `{{store}}` within a doc string's line. */
export const storeWords = (): string =>
  ({ sqlite: "sqlite", evolu: "evolu", parity: "sqlite and evolu" })[setStore()];

/** A scenario: its folder, what's read-only in it, what its last command did, and the stores before it. */
export class Scenario extends QuickPickleWorld {
  private at: FilePath | null = null;
  private readonly locked: FilePath[] = [];
  private last: RealRun | null = null;
  private before: Counts | null = null;
  /** `Given DALBO_STORE is unset`: dalbo's own default, not the set's (G3). */
  private storeUnset = false;

  override async init(): Promise<void> {
    await super.init();
    this.at = await freshWorkspace();
    await mkdir(join(this.at, PLANS), { recursive: true });
    await copyFile(TEMPLATE, join(this.at, PLANS, "TEMPLATE.md"));
  }

  get folder(): FilePath {
    if (this.at === null) {
      throw new Error("the scenario has no folder yet");
    }
    return this.at;
  }

  /** What the scenario's command did. */
  get ran(): RealRun {
    if (this.last === null) {
      throw new Error("the scenario has run no command yet");
    }
    return this.last;
  }

  get hasRun(): boolean {
    return this.last !== null;
  }

  /** What the stores held just before the scenario's command. */
  get counted(): Counts {
    if (this.before === null) {
      throw new Error(`the stores weren't counted: the scenario has no "${NOTHING_WRITTEN}"`);
    }
    return this.before;
  }

  async leaveTheRepo(): Promise<void> {
    await this.remove();
    this.at = await freshFolder();
  }

  path(within: string): FilePath {
    return filePathSchema.parse(join(this.folder, within));
  }

  /** The tests' relay, for a step that opens Evolu itself. */
  get relay(): RelayAddress {
    return viaRelay()[1];
  }

  /** The scenario's commands run with `DALBO_STORE` empty, which dalbo reads as unset. */
  unsetStore(): void {
    this.storeUnset = true;
  }

  /**
   * Runs a command with the set's store, unless the scenario unset it or the command names its
   * own; a slice command meets Evolu at the tests' relay.
   */
  run(command: string): Promise<RealRun> {
    const { vars, args } = readCommand(commandSchema.parse(command));
    const relay = args[0] === "slice" || args[0] === "slices" ? viaRelay() : [];
    const store = this.storeUnset ? "" : setStore();
    return dalbo(this.folder, [...args, ...relay], { DALBO_STORE: store, ...vars });
  }

  /**
   * The store folder holds only the set's stores (cl-rp1's 5a): no Evolu folder in the SQLite set,
   * no SQLite file in the Evolu set; so a set whose store didn't reach dalbo fails.
   */
  expectSetStores(): void {
    const store = storeOf(this.folder);
    const kind = setStore();
    expect(
      {
        sqlite: existsSync(join(store, STORE_FILES.sqlite)),
        evolu: existsSync(join(store, STORE_FILES.evolu)),
      },
      `the ${kind} set opened another store`,
    ).toMatchObject(
      kind === "sqlite" ? { evolu: false } : kind === "evolu" ? { sqlite: false } : {},
    );
  }

  /** Runs set-up that has to do what it says: it exits 0, or the scenario fails there. */
  async setUp(command: string): Promise<RealRun> {
    const run = await this.run(command);
    expect({ code: run.code, stdout: run.stdout, stderr: run.stderr }, command).toMatchObject({
      code: 0,
    });
    return run;
  }

  /** Runs the scenario's command, the stores counted first when it says nothing's written. */
  async runAsAsked(command: string): Promise<void> {
    if (this.info.steps.includes(NOTHING_WRITTEN)) {
      this.before = await this.storeCounts();
    }
    this.last = await this.run(command);
  }

  /** Every fact type's count in each store, as `storeCounts` reads them, and the JSON store's root. */
  async storeCounts(): Promise<Counts> {
    return {
      ...(await storeCounts(storeOf(this.folder))),
      ...(await jsonCounts(this.folder)),
    };
  }

  /** Makes a folder and all in it read-only, until the scenario ends. */
  async lock(folder: FilePath): Promise<void> {
    await mkdir(folder, { recursive: true });
    const files = await readdir(folder, { recursive: true });
    for (const file of [...files.map((each) => join(folder, each)), folder]) {
      const path = filePathSchema.parse(file);
      await chmod(path, 0o555);
      this.locked.unshift(path);
    }
  }

  async remove(): Promise<void> {
    for (const path of this.locked) {
      await chmod(path, 0o755);
    }
    await rm(this.folder, { recursive: true, force: true });
  }
}
