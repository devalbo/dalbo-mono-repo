import { notBuilt } from "dalbo-brands";
import type {
  EveryPageShared,
  NextOfTurn,
  StaleSettled,
} from "../../../commits/checkpoint.contract.ts";

/** slice-033b's stubs: the pages written with the lock let go between. */
export const nextOfTurn: NextOfTurn = () => notBuilt("nextOfTurn");

export const everyPageShared: EveryPageShared = () => notBuilt("everyPageShared");

export const staleSettled: StaleSettled = () => notBuilt("staleSettled");
