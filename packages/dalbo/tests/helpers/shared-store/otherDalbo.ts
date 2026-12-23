import { type ChildProcess, fork } from "node:child_process";
import { on, once } from "node:events";
import { join } from "node:path";
import { z } from "zod";
import type { LockWait } from "../../../src/facts/lockWait.ts";
import type { Agent } from "../../../src/facts/sliceSchema.ts";
import { type FromOther, fromOtherSchema, type ToOther } from "./otherMessages.ts";
import type { RealStore } from "./realStores.ts";
import type { OtherDalbo } from "./sharedStore.contract.ts";

const MAIN = join(import.meta.dirname, "otherDalboMain.ts");

/** What the other says, in order: `next` waits for it, and throws, with its words, once it has gone. */
const heardFrom = (child: ChildProcess) => {
  let words = "";
  child.stderr?.on("data", (chunk: Buffer) => {
    words += chunk.toString();
  });
  const heard = on(child, "message", { close: ["close"] });
  return async (): Promise<FromOther> => {
    const { value, done } = await heard.next();
    if (done === true) throw new Error(`the other dalbo ended by itself: ${words}`);
    return fromOtherSchema.parse(z.tuple([z.unknown(), z.unknown()]).parse(value)[0]);
  };
};

/** A refusal nobody has looked at yet: a test that fails before it does has its own to give. */
const unread = (): null => null;

/** Another dalbo on the store in `top`, open and ready: a process of its own, gone once disposed. */
export const otherDalboIn =
  (top: string, store: RealStore) =>
  async (author: Agent, lockWait: LockWait): Promise<OtherDalbo> => {
    const child = fork(MAIN, [top, store, author, String(lockWait.ms())], {
      // Not Vitest's own, which its workers are given.
      execArgv: [],
      stdio: ["ignore", "ignore", "pipe", "ipc"],
    });
    const next = heardFrom(child);
    const closed = once(child, "close");
    const tell = (what: ToOther): void => {
      child.send(what);
    };
    await next();
    return {
      begin: async (what) => {
        tell(what);
        await next();
        const ended = next().then((said) => {
          if (said.is !== "ended") throw new Error(`the other dalbo said ${said.is}, out of turn`);
          return said.how;
        });
        ended.catch(unread);
        return { ended };
      },
      [Symbol.asyncDispose]: async () => {
        if (child.connected) tell("close");
        await closed;
      },
    };
  };
