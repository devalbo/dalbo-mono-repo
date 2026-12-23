import { doingOver, refusedBy } from "./doing.ts";
import type { SharedStorage } from "./sharedStore.contract.ts";

/**
 * Another dalbo as a second store in this process, opened by the same maker (slice-031b): for a store whose wait for its
 * lock is async, so whoever waits doesn't stop the test.
 */
export const otherHere =
  (open: SharedStorage["open"]): NonNullable<SharedStorage["other"]> =>
  async (author, lockWait) => {
    const opened = await open(author, lockWait);
    const doing = doingOver(opened, author);
    return {
      begin: (what) => Promise.resolve({ ended: doing[what]().catch(refusedBy) }),
      [Symbol.asyncDispose]: () => opened[Symbol.asyncDispose](),
    };
  };
