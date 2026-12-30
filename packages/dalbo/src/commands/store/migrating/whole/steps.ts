import { shownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";
import { LineUnreadableError, StoreUnreadableError } from "dalbo-store-interface";
import type { CommandResult } from "#src/commands/result.ts";
import { whoseOf } from "#src/commands/store/migrating/broughtUpBy.ts";
import {
  jsonRowInvalid,
  type MigrateStep,
  runFailed,
  type Thrown,
} from "#src/commands/store/refusing/migrateRefusals.ts";
import type { BackupPath } from "#src/facts/layout/backup.ts";
import type { StoreToMigrate } from "#src/facts/layout/keeping.ts";

/** Which step a run of `facts migrate` is on, so that one that fails is named, and what it had done by then (slice-062h, Design 3). */

/** What a store's bringing up is called, where it isn't said whose failed. */
const OF_STORE: Readonly<Record<HeldStore, MigrateStep>> = {
  sqlite: shownWords("sqlite's migrations"),
  evolu: shownWords("evolu's databases"),
  "jsonl-fs": "the JSON store's logs",
};

/** What failed outside every step. */
const BETWEEN = shownWords("working out what each store is to hold");

export class Steps {
  /** The first that failed: the stores are read side by side, so the last to begin needn't be it. */
  #failed: MigrateStep | null = null;
  #hasBegun = false;
  readonly #backups = new Map<HeldStore, BackupPath>();

  /** `run`, which is `step` where it fails. */
  async doing<T>(step: MigrateStep, run: () => Promise<T>): Promise<T> {
    try {
      const done = await run();
      return done;
    } catch (error) {
      this.#failed ??= step;
      throw error;
    }
  }

  /** What it's bringing them to is kept: from here on, running it again goes on. */
  begun(): void {
    this.#hasBegun = true;
  }

  backedUp(store: HeldStore, path: BackupPath): void {
    this.#backups.set(store, path);
  }

  get backups(): ReadonlyMap<HeldStore, BackupPath> {
    return this.#backups;
  }

  /** `each`, its own steps named as they're done. */
  over({ keeping, ...each }: StoreToMigrate): StoreToMigrate {
    const step = OF_STORE[each.store];
    return {
      ...each,
      keeping: {
        isThere: () => keeping.isThere(),
        cantTake: (runner, rows) => keeping.cantTake(runner, rows),
        broughtUp: () => this.doing(step, () => keeping.broughtUp()),
        rewritten: (rewriting) => this.doing(step, () => keeping.rewritten(rewriting)),
      },
      rowsFound: () => this.doing(step, () => each.rowsFound()),
    };
  }

  /** The step it was on refused as failed, or whose part of a store it was. */
  failed(error: Thrown): CommandResult<never> {
    if (error instanceof LineUnreadableError && !this.#hasBegun) return jsonRowInvalid(error);
    const whose = error instanceof StoreUnreadableError ? whoseOf(error) : null;
    const reached = { hasBegun: this.#hasBegun, backups: [...this.#backups.values()] };
    return runFailed(whose ?? this.#failed ?? BETWEEN, error, reached);
  }
}
