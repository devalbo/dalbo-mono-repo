import { storeSetNameSchema, type StressRow } from "#tests/stress/judging/daily.contract.ts";
import { type Count, enoughFor, settingIn } from "#tests/stress/judging/setting.ts";
import { gatePortSchema, holding } from "#tests/stress/running/gate.ts";

/** What `stress.ts` says of a run, as it starts Vitest: the stores, how many dalbos at once, and where the gate is (slice-031e). */

const { DALBO_STRESS_STORES, DALBO_STRESS_AT_ONCE, DALBO_STRESS_GATE } = process.env;

export const storesSet = (): StressRow["storeSet"] => storeSetNameSchema.parse(DALBO_STRESS_STORES);
export const atOnceSet = (): StressRow["dalbosAtOnce"] => settingIn(null, DALBO_STRESS_AT_ONCE);

/** `use`, with as many places at the gate as it runs dalbos at once; more than the setting is refused. */
export const atTheGate = <T>(needs: Count, use: () => Promise<T>): Promise<T> => {
  enoughFor(needs, atOnceSet());
  return holding(gatePortSchema.parse(Number(DALBO_STRESS_GATE)), needs, use);
};
