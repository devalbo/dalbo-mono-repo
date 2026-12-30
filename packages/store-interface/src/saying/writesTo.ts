import type { HeldStore } from "dalbo-facts";
import type { OwnWrites, WritesTo } from "#src/storeSays.contract.ts";
import { storeNamed } from "./named.ts";

/** How far a write of an opened store goes, of all that the workspace's config holds: what it says itself, and the stores it doesn't reach (slice-062e). */
export const writesToOf = (
  { stores, pages }: OwnWrites,
  holds: readonly HeldStore[],
): WritesTo => ({
  stores,
  pages,
  lacks: holds
    .filter((held) => !stores.some(({ shown }) => shown === held))
    .map((held) => storeNamed(held)),
});
