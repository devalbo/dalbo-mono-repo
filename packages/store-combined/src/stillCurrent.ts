import type { LockHold, Locked } from "dalbo-facts";
import type { StillCurrent } from "dalbo-store-interface";
import type { IsNotTheStores } from "#src/writing/blamed.ts";

/** The lock, and whether what was thrown is a refusal of a store that has moved on, which is no store's fault. */
interface OnceCurrent extends Locked {
  readonly hasMovedOn: IsNotTheStores;
}

/**
 * `locked`, with `stillCurrent` asked as soon as the lock is had, once a hold, before anything is done under it. The stores were opened before
 * the wait, and a migration or a rebuild may have had the lock meanwhile: what's written then would go to a file that's been moved aside
 * (cl-rp1/1009#1). What it refuses with is thrown as it is.
 */
export const onceCurrent = (locked: Locked, stillCurrent: StillCurrent): OnceCurrent => {
  const current = new WeakSet<LockHold>();
  const refusals = new WeakSet<Error>();
  const refused = (error: Error): Promise<never> => {
    refusals.add(error);
    return Promise.reject(error);
  };
  const locking: Locked["locking"] = (body) =>
    locked.locking(async (hold) => {
      if (!current.has(hold)) await stillCurrent().catch(refused);
      current.add(hold);
      return body(hold);
    });
  return {
    locking,
    exclusive: (body) => locked.exclusive(() => locking(() => body())),
    hasMovedOn: (thrown) => refusals.has(thrown),
  };
};
