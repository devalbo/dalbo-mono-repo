import { type Mock, vi } from "vitest";
import type { Clock } from "#src/adapters/timings/totals.ts";

/** A clock that steps 2 ms a reading. */
export const stepping = (): Clock => {
  const clock: Mock<Clock> = vi.fn<Clock>(() => clock.mock.calls.length * 2);
  return clock;
};
