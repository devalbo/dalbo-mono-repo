import { chmod, copyFile, mkdir, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { QuickPickleWorld } from "quickpickle";
import { expect } from "vitest";
import { existsSync } from "node:fs";
import {
  type FilePath,
  filePathSchema,
  JSONL_FS,
  STORE_FILES,
  type RelayAddress,
} from "dalbo-facts";
import { commandSchema, readCommand } from "./featureWords.ts";
import {
  dalbo,
  freshFolder,
  freshWorkspace,
  type RealRun,
  scrubCheckIn,
  storeOf,
} from "./realDalbo.ts";
import { jsonCounts, logsOf, rootOf } from "./jsonStoreHeld.ts";
import { type Counts, storeCounts } from "./storeCounts.ts";
import { EndsApart } from "#tests/helpers/sets/endsApart.ts";
import type { RowCount, StoreSet } from "#tests/helpers/sets/sets.contract.ts";
import { setStore, setStoreId } from "#tests/helpers/sets/setStore.ts";
import { NO_RELAY, RELAY_WITH_LOGIN } from "dalbo-facts/shared-test";
import { relayForTests } from "#tests/helpers/across/relay/relayForTests.ts";

/**
 * The features' world (docs/dalbo/features/): a scenario's workspace and store, the commands it
 * runs on the real binary, and its stores counted. The steps (tests/integration/steps/) act on it.
 */

export const PLANS = join("docs", "dalbo", "plans");
const TEMPLATE = join(import.meta.dirname, "..", "..", "..", "..", PLANS, "TEMPLATE.md");
/** Who the set-up's writes are signed by. */
export const MAINTAINER = "devalbo";
/** The step a scenario names to have its stores counted before its command. */
export const NOTHING_WRITTEN = "nothing was written";

const viaRelay = relayForTests();

/** What a step file reads just before each command a scenario runs, `I run` or an agent's (slice-012d). */
type BeforeCommand = (world: Scenario) => Promise<void>;
const beforeCommands: BeforeCommand[] = [];

/** Has `read` run just before each scenario's command, as `nothing was written` has the stores counted. */
export const beforeEachCommand = (read: BeforeCommand): void => {
  beforeCommands.push(read);
};

/** A scenario: its folder, what's read-only in it, what its last command did, and the stores before it. */
export class Scenario extends QuickPickleWorld {
  private at: FilePath | null = null;
  private locked: { readonly path: FilePath; readonly mode: number }[] = [];
  private last: RealRun | null = null;
  private before: Counts | null = null;
  /** `Given DALBO_STORE is unset`: dalbo's own default, not the set's (G3). */
  private storeUnset = false;
  /** `Given no relay runs`: slice commands given an address nothing listens on, as on a machine with no relay (slice-030). */
  private relayless = false;
  /**
   * A scenario about the pair (`@store-setup:sqlite-and-evolu`, storeSteps.ts) or a store version 1 made, which was
   * SQLite and Evolu alone: in the all-together set, set up as the pair, not the trio (slice-003a3).
   */
  private pairOnly = false;
  /** What a scenario sets for every command after it (slice-033: the wait for a lock). */
  private readonly setFor: Record<string, string> = {};
  /** How its stores are meant to end apart, if they are (slice-031d). */
  readonly apart = new EndsApart();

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

  /** The scenario is about the pair, or, set up as the trio by its own step, not: see `pairOnly`. */
  aboutThePair(pair = true): void {
    this.pairOnly = pair;
  }

  /** Rows were written to `store` alone, by hand: how many it alone holds as the scenario ends. */
  rowsPutIn(store: Exclude<StoreSet, "all-together">, left: RowCount): void {
    this.apart.putIn = { store, left };
  }

  /** A store was broken by hand: its rows aren't looked at. */
  brokenByHand(): void {
    this.apart.broken = true;
  }

  /** Whether the scenario's stores include `store`: the set's, the pair's or the trio's. */
  holds(store: "sqlite" | "evolu" | typeof JSONL_FS): boolean {
    const set = setStore();
    if (set !== "all-together") return set === store;
    return store !== JSONL_FS || !this.pairOnly;
  }

  /**
   * What `init` is told to make the set's store: the JSON store and the trio at the scenario's root
   * (slice-003a3, Design 6), which the steps find there, never from the config (Design 11); the
   * pair, in the all-together set, for a scenario about it.
   */
  initStore(): string {
    const { store, root } = this.setsUp();
    return root === null ? `--store ${store}` : `--store ${store} --root ${root}`;
  }

  /**
   * `facts import` of `zip` into the set's store, as `init` makes it: `DALBO_STORE` as its type, and
   * the JSON store's root where it has one (slice-012c, item 166; cl-rv1's sentence, msg 501).
   */
  importing(zip: string): string {
    const { store, root } = this.setsUp();
    const at = root === null ? "" : ` --root ${root}`;
    return `DALBO_STORE=${store} pnpm dalbo facts import ${zip}${at} --author ${MAINTAINER}`;
  }

  /** The store the set sets up, by `init`'s name for it, and the JSON store's root with it. */
  private setsUp(): { readonly store: string; readonly root: FilePath | null } {
    const store = setStore();
    if (store === "sqlite" || store === "evolu") return { store, root: null };
    if (store === "all-together" && this.pairOnly) return { store: "parity", root: null };
    return { store: store === JSONL_FS ? "jsonl-fs" : "trio", root: rootOf(this.folder) };
  }

  /** The scenario's commands run with `DALBO_STORE` empty, which dalbo reads as unset. */
  unsetStore(): void {
    this.storeUnset = true;
  }

  /** A slice command's relay: the tests' own, or, with no relay running, an address nothing serves. */
  private sliceRelay(): readonly string[] {
    return this.relayless ? ["--relay", NO_RELAY] : viaRelay();
  }

  /** Every command after this runs with `name` set to `value`. */
  setForCommands(name: string, value: string): void {
    this.setFor[name] = value;
  }

  /** The scenario's slice commands run with no relay reached, each author's Evolu its own alone. */
  withoutRelay(): void {
    this.relayless = true;
  }

  /**
   * Runs a command with the set's store, unless the scenario unset it or the command names its
   * own; a slice command meets Evolu at the tests' relay.
   */
  run(command: string): Promise<RealRun> {
    // A secret-shaped value named, never written whole in a feature (slice-022c, Design 2).
    const filled = command.replaceAll("{{a relay address with a login}}", RELAY_WITH_LOGIN);
    const { vars, args } = readCommand(commandSchema.parse(filled));
    const sliceCommand = args[0] === "slice" || args[0] === "slices";
    const relay = sliceCommand ? this.sliceRelay() : [];
    const store = this.storeUnset ? "" : setStoreId();
    return dalbo(this.folder, [...args, ...relay], { DALBO_STORE: store, ...this.setFor, ...vars });
  }

  /**
   * The scenario holds only the set's stores (cl-rp1's 5a; slice-003a3's H2): none the set hasn't,
   * the JSON store's logs at the root among them; so a set whose store didn't reach dalbo fails. Not
   * that each is there: a scenario may set up none.
   */
  expectSetStores(): void {
    const store = storeOf(this.folder);
    const kind = setStore();
    const has = (each: "sqlite" | "evolu" | typeof JSONL_FS): boolean =>
      kind === each || kind === "all-together";
    expect(
      {
        sqlite: existsSync(join(store, STORE_FILES.sqlite)),
        evolu: existsSync(join(store, STORE_FILES.evolu)),
        [JSONL_FS]: existsSync(logsOf(this.folder)),
      },
      `the ${kind} set opened another store, or not its own`,
    ).toMatchObject(
      Object.fromEntries(
        (["sqlite", "evolu", JSONL_FS] as const)
          .filter((each) => !has(each))
          .map((each) => [each, false]),
      ),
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

  /** What a step that runs another bin than dalbo's got back, for the `Then`s to read (slice-024). */
  ranAlready(run: RealRun): void {
    this.last = run;
  }

  /** Runs the scenario's command, the stores counted first when it says nothing's written. */
  async runAsAsked(command: string): Promise<void> {
    if (this.info.steps.includes(NOTHING_WRITTEN)) {
      this.before = await this.storeCounts();
    }
    for (const read of beforeCommands) await read(this);
    this.last = await this.run(command);
  }

  /** Runs the scenario's `scrubCheck` in its folder (slice-024, Design 5). */
  async runCheck(args: readonly string[]): Promise<void> {
    this.last = await scrubCheckIn(this.folder, args);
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
      await this.lockAlone(filePathSchema.parse(file));
    }
  }

  /** Makes one file or folder read-only, and nothing in it, until the scenario ends. */
  async lockAlone(path: FilePath): Promise<void> {
    const { mode } = await stat(path);
    await chmod(path, mode & 0o555);
    this.locked.unshift({ path, mode });
  }

  /** Makes what was locked writable again, each as it was. */
  async unlock(): Promise<void> {
    const locked = this.locked;
    this.locked = [];
    // One may be gone: SQLite takes its own `-shm` away.
    for (const { path, mode } of locked) if (existsSync(path)) await chmod(path, mode);
  }

  async remove(): Promise<void> {
    await this.unlock();
  }
}
