import { chmod, copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { QuickPickleWorld } from "quickpickle";
import { expect } from "vitest";
import { type FilePath, filePathSchema } from "../../src/adapters/ports.ts";
import type { RelayAddress } from "../../src/facts/relay.ts";
import { commandSchema, readCommand } from "./featureWords.ts";
import {
  dalbo,
  freshFolder,
  freshWorkspace,
  type RealRun,
  relayForTests,
  storeOf,
} from "./realDalbo.ts";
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

/** A scenario: its folder, what's read-only in it, what its last command did, and the stores before it. */
export class Scenario extends QuickPickleWorld {
  private at: FilePath | null = null;
  private readonly locked: FilePath[] = [];
  private last: RealRun | null = null;
  private before: Counts | null = null;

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

  /** Runs a command; a slice command meets Evolu at the tests' relay. */
  run(command: string): Promise<RealRun> {
    const { vars, args } = readCommand(commandSchema.parse(command));
    const relay = args[0] === "slice" || args[0] === "slices" ? viaRelay() : [];
    return dalbo(this.folder, [...args, ...relay], vars);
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

  /** Every fact type's count in both stores, as `storeCounts` reads them. */
  storeCounts(): Promise<Counts> {
    return storeCounts(storeOf(this.folder));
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
