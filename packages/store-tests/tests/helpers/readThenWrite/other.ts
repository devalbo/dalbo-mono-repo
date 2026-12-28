import { type ShownWords, shownWords } from "dalbo-brands";
import type { Told } from "#tests/helpers/readThenWrite/told.ts";
import { type Agent, type FilePath, filePathSchema, type LockWait } from "dalbo-facts";
import { on, once } from "node:events";
import { join } from "node:path";
import { forked, type RealStore } from "dalbo-facts/shared-test";

const MAIN = filePathSchema.parse(join(import.meta.dirname, "otherMain.ts"));

/** Another dalbo on the store, a process of its own (slice-033c). */
export interface Other extends AsyncDisposable {
  /** Told, and begun: what it gives is how it ends, which may be only once this test lets the store go. */
  readonly begin: (what: Told) => Promise<{ readonly ended: Promise<ShownWords> }>;
  /** Told, and waited for to its end. */
  readonly does: (what: Told) => Promise<ShownWords>;
}

/** A refusal nobody has looked at yet: a test that fails before it does has its own to give. */
const unread = (): null => null;

export const otherIn =
  (top: FilePath, store: RealStore) =>
  async (author: Agent, lockWait: LockWait): Promise<Other> => {
    const child = forked(MAIN, top, store)(author, lockWait);
    const words: ShownWords[] = [];
    child.stderr?.on("data", (chunk: Buffer) => {
      words.push(shownWords(chunk.toString()));
    });
    const heard = on(child, "message", { close: ["close"] });
    // Not `close`: Node gives none once this side has disconnected.
    const gone = once(child, "exit");
    const next = async (): Promise<ShownWords> => {
      const { value, done } = await heard.next();
      if (done === true) throw new Error(`the other dalbo ended by itself: ${words.join("")}`);
      return shownWords(String(value.at(0)));
    };
    const begin: Other["begin"] = async (what) => {
      child.send(what);
      await next();
      const ended = next();
      ended.catch(unread);
      return { ended };
    };
    await next();
    return {
      begin,
      does: async (what) => {
        const { ended } = await begin(what);
        return ended;
      },
      [Symbol.asyncDispose]: async () => {
        if (child.connected) child.disconnect();
        await gone;
      },
    };
  };
