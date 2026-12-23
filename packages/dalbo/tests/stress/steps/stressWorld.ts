import { appendFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { type FilePath, filePathSchema, relayFolderSchema, STORE_FILES } from "dalbo-facts";
import { startRelay } from "dalbo-store-evolu";
import { firstSeed, tempFolder } from "dalbo-vitest-preset";
import { QuickPickleWorld } from "quickpickle";
import { rootOf } from "../../helpers/jsonStoreHeld.ts";
import { freshWorkspace, NO_RELAY, storeOf } from "../../helpers/realDalbo.ts";
import { bounded } from "../running/bounded.ts";
import {
  seedSchema,
  storeSetNameSchema,
  type StressRow,
  stressRowSchema,
} from "../judging/daily.contract.ts";
import { countsOf, type Outcome, saidOf } from "../judging/eachTry.ts";
import type { StoreSet } from "../running/held.ts";
import type { Ran } from "../judging/judged.contract.ts";

/** A stress case: the store every try starts from, a copy each, and its row once they're made (slice-031e). */

/** From the package's folder, where Vitest runs. */
const ROWS = join(".check", "numbers", "stress-rows.jsonl");
const WITH_JSON: ReadonlySet<StoreSet> = new Set(["jsonl-fs", "all-together"]);
const WITH_EVOLU: ReadonlySet<StoreSet> = new Set(["evolu", "all-together"]);

/** The last relay started: starting one changes the folder the process is in, and back, so each waits for the last. */
let lastStarted: Promise<unknown> = Promise.resolve();
const relayStarted = (): ReturnType<typeof startRelay> => {
  const folder = join(tempFolder("dalbo-stress-relay-"), STORE_FILES.relay);
  const started = lastStarted.then(() => startRelay(relayFolderSchema.parse(folder), 0));
  lastStarted = started.catch(() => null);
  return started;
};

/** Runs a command in one try's own store, as `--author` says. */
export type RunHere = (
  args: readonly string[],
  more?: Readonly<Record<string, string>>,
) => Promise<Ran>;
export interface OneTry {
  readonly folder: FilePath;
  readonly run: RunHere;
}

/** The two longest any lock was waited for and held, over every try; none where no case asks. */
export interface Locks {
  readonly longestWaitMs: number;
  readonly longestHoldMs: number;
}

export class StressCase extends QuickPickleWorld {
  readonly set: StoreSet = storeSetNameSchema.parse(process.env["DALBO_STRESS_STORES"]);
  readonly firstSeed = seedSchema.parse(firstSeed());
  /** `And a relay running`: a relay of its own for each try, since each is a copy with the same authors. */
  relayed = false;
  private startedFrom: FilePath | null = null;
  private outcome: Outcome | null = null;

  get hasEvolu(): boolean {
    return WITH_EVOLU.has(this.set);
  }

  /** The store every try is a copy of. */
  get from(): FilePath {
    if (this.startedFrom === null) throw new Error("the case has no store yet");
    return this.startedFrom;
  }

  /** Makes it, by dalbo's own commands: each has to do what it says. */
  async startFrom(commands: readonly (readonly string[])[]): Promise<void> {
    const folder = await freshWorkspace();
    const root = WITH_JSON.has(this.set) ? ["--root", rootOf(folder)] : [];
    const store = this.set === "all-together" ? "trio" : this.set;
    const init = ["init", "--store", store, ...root, "--author", "devalbo"];
    for (const args of [init, ...commands]) {
      const ran = await bounded(folder, args, args === init ? null : NO_RELAY);
      if (ran.exit !== 0) throw new Error(`${ran.typed}: ${ran.stdout}${ran.stderr}`);
    }
    this.startedFrom = folder;
  }

  /**
   * One try's store: the whole workspace copied, as `store.pending.jsonl` is beside the store and not in it, and its
   * config made to name the copy's JSON store, or every copy would write to the first one's.
   */
  async inACopy<T>(use: (one: OneTry) => Promise<T>): Promise<T> {
    const folder = filePathSchema.parse(join(tempFolder("dalbo-stress-"), "workspace"));
    cpSync(this.from, folder, { recursive: true });
    const config = join(storeOf(folder), "dalbo-store.json");
    writeFileSync(config, readFileSync(config, "utf8").replaceAll(this.from, folder));
    if (!this.relayed) {
      return use({ folder, run: (args, more) => bounded(folder, args, NO_RELAY, more) });
    }
    const relay = await relayStarted();
    try {
      return await use({ folder, run: (args, more) => bounded(folder, args, relay.address, more) });
    } finally {
      await relay.stop();
    }
  }

  /** Makes the case's tries, and keeps its row, a failed one's too. */
  async make(
    trying: () => Promise<Outcome>,
    locks: () => Locks | null = () => null,
  ): Promise<void> {
    const [loadBefore = 0] = loadavg();
    const atTime = new Date().toISOString();
    const began = performance.now();
    this.outcome = await trying();
    const tookMs = Math.round(performance.now() - began);
    const row: StressRow = stressRowSchema.parse({
      atTime,
      atCommit: process.env["DALBO_STRESS_COMMIT"],
      case: this.id,
      storeSet: this.set,
      tries: this.outcome.tries,
      ...countsOf(this.outcome),
      seed: this.firstSeed,
      tookMs,
      loadBefore,
      loadAfter: loadavg()[0] ?? 0,
      longestWaitMs: locks()?.longestWaitMs ?? null,
      longestHoldMs: locks()?.longestHoldMs ?? null,
    });
    mkdirSync(join(ROWS, ".."), { recursive: true });
    appendFileSync(ROWS, `${JSON.stringify(row)}\n`);
  }

  /** The first try that failed, as it's printed; empty where none did. */
  get said(): string {
    if (this.outcome === null) throw new Error("the case has made no try yet");
    return saidOf(this.id, this.set, this.outcome);
  }

  private get id(): StressRow["case"] {
    const tag = this.info.tags.find((one) => one.startsWith("@test-id:"));
    return stressRowSchema.shape.case.parse(tag?.slice("@test-id:".length));
  }
}
