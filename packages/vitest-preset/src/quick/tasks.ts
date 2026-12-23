import type { DevCheckType } from "../daily/devCheck.contract.ts";
import { devCheck } from "../daily/devChecks.ts";

/** What `pnpm quick` has moon run beside the static checks (slice-031g): each a check by name, as a daily's are. */
export const QUICK_TASKS: readonly DevCheckType[] = [
  devCheck("contract"),
  devCheck("quick-unit"),
  devCheck("scenarios-quick"),
];
