import { storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { lockedBySomebody } from "dalbo-facts/shared-test";
import { type Mock, vi } from "vitest";
import type { Fake } from "#tests/helpers/fakeContext.ts";

/** A fake whose store's lock is had so many times, and is then another dalbo's; `asked`, called each time it's wanted, had or not. */
interface LockHadTimes {
  readonly fake: Fake;
  readonly asked: Mock<() => null>;
}

/** `fake`, its rows, files and output the same, with its store's lock had `times`, then never again. */
export const lockHadTimes = (fake: Fake, times: 0 | 1 | 2): LockHadTimes => {
  const asked = vi.fn<() => null>(() => null);
  const had = <R>(work: () => Promise<R>): Promise<R> => {
    asked();
    return asked.mock.calls.length > times
      ? Promise.reject(
          lockedBySomebody(storeFolderSchema.parse("/stores/one"), TEN_SECONDS.ms(), "folder"),
        )
      : work();
  };
  const open: Fake["ctx"]["facts"]["open"] = async (judged, choice) => {
    const store = await fake.ctx.facts.open(judged, choice);
    return {
      ...store,
      exclusive: (body) => had(() => store.exclusive(body)),
      writeUnderWayEnds: () => had(() => store.writeUnderWayEnds()),
    };
  };
  return { fake: { ...fake, ctx: { ...fake.ctx, facts: { ...fake.ctx.facts, open } } }, asked };
};
