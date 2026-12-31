import { firstSeed } from "dalbo-vitest-preset";
import { QuickPickleWorld } from "quickpickle";
import {
  seedSchema,
  type StressRow,
  stressRowSchema,
} from "#tests/stress/judging/daily.contract.ts";
import { type Outcome, saidOf, stressProjectSchema } from "#tests/stress/judging/eachTry.ts";
import type { LongestLocks } from "#tests/stress/judging/rowsKept.ts";
import type { Count } from "#tests/stress/judging/setting.ts";
import { rowKept } from "./caseRow.ts";
import { type OneTry, triedIn, type Typed } from "#tests/stress/trying/oneTry.ts";
import { atOnceSet, atTheGate, storesSet } from "./setBy.ts";
import { storeMade, WITH_EVOLU, WITH_JSON } from "./startedFrom.ts";

type Folder = OneTry["folder"];

/** A stress case: the store every try starts from, a copy each, and its row once they're made (slice-031e). */

export class StressCase extends QuickPickleWorld {
  readonly set = storesSet();
  /** How many dalbos at one store together: `stress.ts` says it, as it says where the gate is. */
  readonly atOnce = atOnceSet();
  readonly firstSeed = seedSchema.parse(firstSeed(process.env.DALBO_SEED));
  /** `And a relay running`: a relay of its own for each try, since each is a copy with the same authors. */
  relayed = false;
  private startedFrom: Folder | null = null;
  private outcome: Outcome | null = null;

  get hasEvolu(): boolean {
    return WITH_EVOLU.has(this.set);
  }

  /** Pages are the JSON store's alone. */
  get hasPages(): boolean {
    return WITH_JSON.has(this.set);
  }

  /** The store every try is a copy of. */
  get from(): Folder {
    if (this.startedFrom === null) throw new Error("the case has no store yet");
    return this.startedFrom;
  }

  /** Makes it, by dalbo's own commands, and by `fill` before them where there's one. */
  async startFrom(
    commands: readonly Typed[],
    fill?: (folder: Folder) => Promise<void>,
  ): Promise<void> {
    const made = await storeMade(this.set, commands, fill ?? null);
    this.startedFrom = made;
  }

  /** One try, in a copy of the case's store. Told of as it ends, so the suite's progress is each try (slice-031h2, Design 12). */
  inACopy<T>(use: (one: OneTry) => Promise<T>): Promise<T> {
    return triedIn({ from: this.from, relayed: this.relayed }, async (one) => {
      const made = await use(one);
      await this.context.annotate("one more try");
      return made;
    });
  }

  /** Makes the case's tries, `needs` dalbos at once, and keeps its row, a failed one's too. */
  make(needs: Count, trying: () => Promise<Outcome>, locks?: () => LongestLocks): Promise<void> {
    return atTheGate(needs, () => this.timed(trying, locks ?? null));
  }

  private async timed(
    trying: () => Promise<Outcome>,
    locks: (() => LongestLocks) | null,
  ): Promise<void> {
    const of = { case: this.id, storeSet: this.set, dalbosAtOnce: this.atOnce };
    const outcome = await rowKept({ ...of, seed: this.firstSeed }, trying, locks);
    this.outcome = outcome;
  }

  /** The first try that failed, as it's printed; empty where none did. */
  get said(): ReturnType<typeof saidOf> {
    if (this.outcome === null) throw new Error("the case has made no try yet");
    const { projectName } = this.context.task.file;
    return saidOf(this.id, this.set, stressProjectSchema.parse(projectName), this.outcome);
  }

  private get id(): StressRow["case"] {
    const tag = this.info.tags.find((one) => one.startsWith("@test-id:"));
    return stressRowSchema.shape.case.parse(tag?.slice("@test-id:".length));
  }
}
