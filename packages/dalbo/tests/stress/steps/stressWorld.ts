import { appendFileSync, constants, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { firstSeed, tempFolder } from "dalbo-vitest-preset";
import { QuickPickleWorld } from "quickpickle";
import { z } from "zod";
import { envValueSchema, type ToolArg, toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { freshWorkspace, NO_RELAY, storeOf } from "#tests/helpers/realDalbo.ts";
import { bounded } from "#tests/stress/running/bounded.ts";
import {
  seedSchema,
  storeSetNameSchema,
  type StressRow,
  stressRowSchema,
} from "#tests/stress/judging/daily.contract.ts";
import {
  countsOf,
  type Outcome,
  saidOf,
  stressProjectSchema,
} from "#tests/stress/judging/eachTry.ts";
import type { StoreSet } from "#tests/stress/running/held.ts";
import type { Ran } from "#tests/stress/judging/judged.contract.ts";
import {
  type Count,
  type DalbosAtOnce,
  enoughFor,
  settingIn,
} from "#tests/stress/judging/setting.ts";
import type { LongestLocks } from "#tests/stress/judging/rowsKept.ts";
import { gatePortSchema, holding } from "#tests/stress/running/gate.ts";
import { relayStarted } from "#tests/stress/running/relayed.ts";

/** A stress case: the store every try starts from, a copy each, and its row once they're made (slice-031e). */

/** From the package's folder, where Vitest runs. */
const ROWS = join(".check", "numbers", "stress-rows.jsonl");
const WITH_JSON: ReadonlySet<StoreSet> = new Set(["jsonl-fs", "all-together"]);
const WITH_EVOLU: ReadonlySet<StoreSet> = new Set(["evolu", "all-together"]);

/** A command's words, as a step writes them. */
export type Typed = readonly z.input<typeof toolArgSchema>[];
/** What a killed writer is given besides, by each variable's name. */
const environmentSchema = z.record(toolSchema, envValueSchema);

/** Runs a command in one try's own store, as `--author` says. */
export type RunHere = (
  args: Typed,
  more?: Readonly<z.input<typeof environmentSchema>>,
) => Promise<Ran>;
export interface OneTry {
  readonly folder: FilePath;
  readonly run: RunHere;
  /** How many messages its relay was given; null where it has none. */
  readonly relayKept: () => Count | null;
  /** The most of its dalbos there were running at any moment. */
  readonly mostTogether: () => Count;
}

const argsOf = (args: Typed): readonly ToolArg[] => args.map((arg) => toolArgSchema.parse(arg));
type Relay = Parameters<typeof bounded>[2];
/** A command of the case's own beginning: it has to do what it says. */
const done = async (folder: FilePath, args: Typed, relay: Relay): Promise<void> => {
  const ran = await bounded(folder, argsOf(args), relay, {});
  if (ran.exit !== 0) throw new Error(`${ran.typed}: ${ran.stdout}${ran.stderr}`);
};

export class StressCase extends QuickPickleWorld {
  readonly set: StoreSet = storeSetNameSchema.parse(process.env["DALBO_STRESS_STORES"]);
  /** How many dalbos at one store together: `stress.ts` says it, as it says where the gate is. */
  readonly atOnce: DalbosAtOnce = settingIn(null, process.env["DALBO_STRESS_AT_ONCE"]);
  readonly firstSeed = seedSchema.parse(firstSeed());
  /** `And a relay running`: a relay of its own for each try, since each is a copy with the same authors. */
  relayed = false;
  private startedFrom: FilePath | null = null;
  private outcome: Outcome | null = null;

  get hasEvolu(): boolean {
    return WITH_EVOLU.has(this.set);
  }

  /** Pages are the JSON store's alone. */
  get hasPages(): boolean {
    return WITH_JSON.has(this.set);
  }

  /** The store every try is a copy of. */
  get from(): FilePath {
    if (this.startedFrom === null) throw new Error("the case has no store yet");
    return this.startedFrom;
  }

  /** Makes it, by dalbo's own commands: each has to do what it says. */
  async startFrom(
    commands: readonly Typed[],
    fill?: (folder: FilePath) => Promise<void>,
  ): Promise<void> {
    const folder = await freshWorkspace();
    const root = WITH_JSON.has(this.set) ? ["--root", rootOf(folder)] : [];
    const store = this.set === "all-together" ? "trio" : this.set;
    const init = ["init", "--store", store, ...root, "--author", "devalbo"];
    await this.held(1, async () => {
      await done(folder, init, null);
      // Once there is a store, and before the case's own messages.
      await fill?.(folder);
      for (const args of commands) await done(folder, args, NO_RELAY);
    });
    this.startedFrom = folder;
  }

  /**
   * One try's store: the whole workspace copied, as `store.pending.jsonl` is beside the store and not in it, and its
   * config made to name the copy's JSON store, or every copy would write to the first one's. Told of as it ends, so the
   * suite's progress is each try (slice-031h2, Design 12).
   */
  async inACopy<T>(use: (one: OneTry) => Promise<T>): Promise<T> {
    const folder = filePathSchema.parse(join(tempFolder("dalbo-stress-"), "workspace"));
    // By reference where the disk can: STRESS-06's store is some hundred megabytes, copied each try.
    cpSync(this.from, folder, { recursive: true, mode: constants.COPYFILE_FICLONE });
    const config = join(storeOf(folder), "dalbo-store.json");
    writeFileSync(config, readFileSync(config, "utf8").replaceAll(this.from, folder));
    const relay = this.relayed ? await relayStarted() : null;
    let running = 0;
    let most = 0;
    const run: RunHere = async (args, more) => {
      running += 1;
      most = Math.max(most, running);
      const ran = await bounded(
        folder,
        argsOf(args),
        // `pages render` reads this store alone, and takes no relay.
        args[0] === "pages" ? null : (relay?.address ?? NO_RELAY),
        environmentSchema.parse(more ?? {}),
      );
      running -= 1;
      return ran;
    };
    try {
      const made = await use({
        folder,
        run,
        relayKept: () => relay?.kept() ?? null,
        mostTogether: () => most,
      });
      await this.context.annotate("one more try");
      return made;
    } finally {
      await relay?.stop();
    }
  }

  /** `use`, with as many places at the gate as it runs dalbos at once; more than the setting is refused. */
  private held<T>(needs: Count, use: () => Promise<T>): Promise<T> {
    enoughFor(needs, this.atOnce);
    return holding(gatePortSchema.parse(Number(process.env["DALBO_STRESS_GATE"])), needs, use);
  }

  /** Makes the case's tries, `needs` dalbos at once, and keeps its row, a failed one's too. */
  make(needs: Count, trying: () => Promise<Outcome>, locks?: () => LongestLocks): Promise<void> {
    return this.held(needs, () => this.timed(trying, locks));
  }

  private async timed(
    trying: () => Promise<Outcome>,
    locks: () => LongestLocks | null = () => null,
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
      dalbosAtOnce: this.atOnce,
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
  get said() {
    if (this.outcome === null) throw new Error("the case has made no try yet");
    const { projectName } = this.context.task.file;
    return saidOf(this.id, this.set, stressProjectSchema.parse(projectName), this.outcome);
  }

  private get id(): StressRow["case"] {
    const tag = this.info.tags.find((one) => one.startsWith("@test-id:"));
    return stressRowSchema.shape.case.parse(tag?.slice("@test-id:".length));
  }
}
