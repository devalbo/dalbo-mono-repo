import {
  causesOf,
  evoluWhere,
  type FailedWhere,
  saysOfOne,
  StoreUnreadableError,
} from "dalbo-store-interface";

/** What Evolu's store says of itself (slice-062e): it keeps no pages, and an author's write goes in their own database alone. */

export const evoluFailedWhere: FailedWhere = (thrown, me) => {
  const unreadable = causesOf(thrown).find((each) => each instanceof StoreUnreadableError);
  return unreadable === undefined
    ? { is: "database", of: me, making: false }
    : evoluWhere(unreadable);
};

export const EVOLU_SAYS = saysOfOne({
  store: "evolu",
  pages: false,
  failedWhere: evoluFailedWhere,
});
