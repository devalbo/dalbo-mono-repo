import { JSONL_FS } from "dalbo-facts";
import type { Facts } from "#src/adapters/ports.ts";

/** The store that keeps pages, opened by the port given, so that it's timed where that is (slice-062e, Design 5). */
export const pagesOpenedBy = (openJson: Facts["openJson"]): Facts["openPages"] => {
  const openPages: Facts["openPages"] = async (judged, as) => {
    const { holds, jsonRoot: root } = judged;
    if (!holds.includes(JSONL_FS) || root === null) return null;
    const store = await openJson(judged, as);
    return { ...store, root };
  };
  return openPages;
};
