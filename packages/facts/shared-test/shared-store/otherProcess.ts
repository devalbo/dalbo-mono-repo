import { type ChildProcess, fork } from "node:child_process";
import { on, once } from "node:events";
import { z } from "zod";
import type { LockWait } from "#src/stores/lockWait.ts";
import type { Agent } from "#src/sliceSchema.ts";
import { type FromOther, fromOtherSchema, type ToOther } from "./otherMessages.ts";
import type { FilePath } from "#src/basics/paths.ts";
import type { OtherDalbo, RealStore } from "./sharedStore.contract.ts";

/** What another dalbo has on its argv before whose it is and its wait: where its store is, and which, where it could be more than one. */
type StoreArgv = readonly (FilePath | RealStore)[];

/** `main` run as another dalbo, a process of its own, a channel open to it. */
export const forked =
  (main: FilePath, ...argv: StoreArgv) =>
  (author: Agent, lockWait: LockWait): ChildProcess =>
    fork(main, [...argv, author, String(lockWait.ms())], {
      // Not Vitest's own, which its workers are given.
      execArgv: [],
      stdio: ["ignore", "ignore", "pipe", "ipc"],
    });

/** What Node hands over of a message: the message, and no handle with it. */
const heardSchema = z.tuple([fromOtherSchema, z.undefined()]);

/** What the other says, in order: `next` waits for it, and throws, with its words, once it has gone. */
const heardFrom = (child: ChildProcess) => {
  const words: Buffer[] = [];
  child.stderr?.on("data", (chunk: Buffer) => {
    words.push(chunk);
  });
  const heard = on(child, "message", { close: ["close"] });
  return async (): Promise<FromOther> => {
    const { value, done } = await heard.next();
    if (done === true)
      throw new Error(`the other dalbo ended by itself: ${Buffer.concat(words).toString()}`);
    const [said] = heardSchema.parse(value);
    return said;
  };
};

/** A refusal nobody has looked at yet: a test that fails before it does has its own to give. */
const unread = (): null => null;

/**
 * Another dalbo, open and ready: `main` run in a process of its own, given `argv`, its author and its wait, gone once
 * disposed. `main` ends in `servingOther`.
 */
export const otherRunning =
  (main: FilePath, ...argv: StoreArgv) =>
  async (author: Agent, lockWait: LockWait): Promise<OtherDalbo> => {
    const child = forked(main, ...argv)(author, lockWait);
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
