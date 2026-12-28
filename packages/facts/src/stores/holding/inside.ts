import type { LockHold } from "#src/stores/lockHeld.ts";

/** The hold of the `exclusive` that's running, or null with none. */
export class Inside {
  #hold: LockHold | null = null;

  get hold(): LockHold | null {
    return this.#hold;
  }

  /** `body` run with `hold` as what it's inside, and nothing once it has ended, however it did. */
  async during<R>(hold: LockHold, body: () => Promise<R>): Promise<R> {
    this.#hold = hold;
    try {
      return await body();
    } finally {
      this.#hold = null;
    }
  }
}
