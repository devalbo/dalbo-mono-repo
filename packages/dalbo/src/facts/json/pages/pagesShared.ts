import { notBuilt } from "dalbo-brands";
import type {
  EveryPageShared,
  NextOfTurn,
  PagesMade,
  StaleSettled,
} from "../../../commits/checkpoint.contract.ts";

/** slice-033b's stubs: the pages made at once, and written with the lock let go between. */
export const pagesMade: PagesMade = () => notBuilt("pagesMade");

export const nextOfTurn: NextOfTurn = () => notBuilt("nextOfTurn");

export const everyPageShared: EveryPageShared = () => notBuilt("everyPageShared");

export const staleSettled: StaleSettled = () => notBuilt("staleSettled");
