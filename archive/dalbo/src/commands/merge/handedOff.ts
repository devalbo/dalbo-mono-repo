import { ofRepo } from "../coord.ts";
import { type CommandResult, failed, succeeded } from "../result.ts";
import { viewHandOffs } from "../handOffs.ts";
import type { MergeLog } from "./progress.ts";
import { type BranchTip, short } from "./record.ts";

/**
 * Lets the tips through only if each was handed off at that commit (`dalbo handoff`), and its
 * hand-off wasn't sent back (changes requested) or rejected. What's merged is what was handed off.
 */
export const handedOff = async <T extends { readonly tips: readonly BranchTip[] }>(
  log: MergeLog,
  read: T,
): Promise<CommandResult<T>> => {
  const facts = await log.read(async (store) => ({
    handOff: ofRepo(await store.list("handOff"), log.repo),
    verdict: await store.list("verdict"),
  }));
  const handOffs = viewHandOffs(facts);
  for (const { branch, tip } of read.tips) {
    // Newest first: a later hand-off at the same commit answers for it.
    const found = handOffs.find((each) => each.branch === branch && tip.startsWith(each.head));
    if (found === undefined) {
      return failed(
        "NOT_HANDED_OFF",
        `${branch} at ${short(tip)} has no hand-off: hand it off at that commit (dalbo handoff --branch ${branch}), then try again`,
      );
    }
    if (found.verdict === "changes-requested" || found.verdict === "rejected") {
      return failed(
        "NOT_HANDED_OFF",
        `${branch} at ${short(tip)}: its hand-off was ${found.verdict === "rejected" ? "rejected" : "sent back with changes requested"}`,
      );
    }
  }
  return succeeded(read);
};
