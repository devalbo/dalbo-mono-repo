import {
  HEAVIEST_ALWAYS,
  HEAVIEST_AT_LEAST,
  HEAVIEST_FROM_SECONDS_UNSET,
  type HeaviestHold,
  type IsHeaviest,
  KEPT_FROM_HEAVIEST_UNSET,
  type LeastNow,
  type LimitsWithHeaviest,
  type MachineHeaviest,
  type ReallyKept,
} from "#src/heaviest.contract.ts";

/** Which suites are the heaviest, and what they leave the rest (slice-031h1, Designs 2 to 5). */

/** The computer's two settings, or what every dalbo has without them. */
export const heaviestLimits = ({
  keptFromHeaviest = KEPT_FROM_HEAVIEST_UNSET,
  heaviestFromSeconds = HEAVIEST_FROM_SECONDS_UNSET,
}: MachineHeaviest): Pick<LimitsWithHeaviest, "keptFromHeaviest" | "heaviestFromSeconds"> => ({
  keptFromHeaviest,
  heaviestFromSeconds,
});

export const heaviestHold: HeaviestHold = (limit, kept) =>
  Math.max(limit - kept, Math.min(limit, HEAVIEST_AT_LEAST));
export const reallyKept: ReallyKept = (limit, hold) => limit - hold;

export const isHeaviest: IsHeaviest = ({ tests, usualSeconds, watching }, from) =>
  watching === 0 &&
  (HEAVIEST_ALWAYS.some((always) => always === tests) ||
    (usualSeconds !== null && usualSeconds >= from));

/** The least a suite starts on, where the heaviest are those of `from` seconds or more. */
export const leastNowWhere =
  (from: LimitsWithHeaviest["heaviestFromSeconds"]): LeastNow =>
  (suite, patient, { room, kept, leftOpen }) => {
    if (patient) return Math.min(suite.most, room);
    const own = Math.min(suite.least, suite.most, room);
    if (suite.typed === 1 || kept === 0 || isHeaviest(suite, from)) return own;
    return Math.min(own, Math.max(1, kept - leftOpen));
  };
