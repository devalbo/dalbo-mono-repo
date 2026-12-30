import { envVar, lineBreak, message } from "@optique/core/message";
import type { HeldStore } from "dalbo-facts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import type { ToDo } from "#src/facts/migrating/workedOut/migratePlan.ts";
import type { Going } from "./going.ts";

/** Which stores a run of `facts migrate` changes: all of them, or the one that `DALBO_STORE` names (slice-062h, Design 5). */

export interface Scope {
  /** What's done, and to which. */
  readonly plan: ToDo;
  /** Another store is still to be brought up, so what's kept stays for whoever does that. */
  readonly isPart: boolean;
}

/** What says which stores are to be changed. */
type ScopedBy = Pick<Going, "all" | "left" | "plan">;

/** The one named, where every store is there and current, and it has nothing to be given: then it's all that's looked at, and said. */
const nothingFor = ({ all, left, plan }: ScopedBy, named: HeldStore | null): ToDo | null => {
  const isWaiting =
    left.kept !== null || plan.lost.length > 0 || all.some(({ isOlder }) => isOlder);
  const its = plan.each.filter(
    ({ of, gone, rows }) => of.store === named && gone.length + rows.length === 0,
  );
  return isWaiting || its.length === 0 ? null : { each: its, lost: [] };
};

/** One named is brought up alone while another is still to be; the last to be brings every store to the whole. */
export const scopeOf = (
  { all, left, plan }: ScopedBy,
  named: HeldStore | null,
): CommandResult<Scope> => {
  const isOther = (store: HeldStore): boolean => store !== named;
  const isPart = named !== null && all.some(({ entry, isOlder }) => isOlder && isOther(entry.type));
  if (!isPart) return succeeded({ plan: nothingFor({ all, left, plan }, named) ?? plan, isPart });
  const isLost = plan.lost.some(({ of }) => !isOther(of.store));
  if (isLost)
    return failed(
      "STORE_MISSING",
      message`${named} is gone, and it's filled from the others once they're brought up${lineBreak()}run it with ${envVar("DALBO_STORE")} unset`,
    );
  return succeeded({
    plan: { each: plan.each.filter(({ of }) => !isOther(of.store)), lost: [] },
    isPart,
  });
};
