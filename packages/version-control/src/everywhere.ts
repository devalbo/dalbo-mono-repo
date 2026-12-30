import type { ChangedAsked } from "./versionControl.contract.ts";

/** What's asked of `changed` for every file there is but the ignored: with nothing in the answer, all of it is as committed. */
export const EVERYWHERE: ChangedAsked = { within: [], but: [], ignoredToo: false };
