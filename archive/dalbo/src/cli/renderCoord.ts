import type { MessageView, Waited } from "../commands/comms.ts";
import type { Signed } from "../commands/coord.ts";
import type { SliceView } from "../commands/slices.ts";
import type { RoadmapEntry } from "../commands/roadmap.ts";
import { depthOf } from "../commands/sliceIds.ts";
import type { CategoryView, ResourceView } from "../commands/slotView.ts";
import type { Claimed } from "../commands/slots.ts";
import type { HandOffDetail, HandOffView } from "../commands/handOffs.ts";
import type { AgentView } from "../commands/team.ts";

/** An id's first letters: enough to name it to any command that takes one. */
export const shortId = (id: string): string => id.slice(0, 8);

/** What a coordination write did: `what`, with the new fact's id. */
export const renderSigned = (what: string, signed: Signed): string =>
  `dalbo: ${what} ${shortId(signed.id)}${signed.written ? "" : " (already there)"}`;

const sliceLine = (view: SliceView): string => {
  const head = [
    view.place === null ? "  " : `${String(view.place)}.`,
    `${"  ".repeat(depthOf(view.slice))}${view.slice}`,
    view.state ?? "-",
    view.owner ?? "-",
    view.name ?? "(not added)",
  ].join("  ");
  const more = [
    view.parent === null ? "" : `part of ${view.parent}`,
    view.waitsOn.length === 0 ? "" : `waits on ${view.waitsOn.join(", ")}`,
    view.blocks.length === 0 ? "" : `blocks ${view.blocks.join(", ")}`,
    view.affects.length === 0 ? "" : `affects ${view.affects.join(", ")}`,
    view.plan === null ? "" : `plan ${view.plan}`,
    view.note === null ? "" : `note: ${view.note}`,
  ].filter((part) => part !== "");
  return more.length === 0 ? head : `${head}\n      ${more.join("; ")}`;
};

/** `dalbo slices`: the roadmap first, numbered in its order. */
export const renderSlices = (views: readonly SliceView[]): string =>
  views.length === 0 ? "dalbo: no slices" : views.map((view) => sliceLine(view)).join("\n");

/** A roadmap entry as a line: position, id (indented by depth), ready or blocked, whose, name. */
const roadmapLine = (entry: RoadmapEntry): string => {
  const { view } = entry;
  return [
    `${String(entry.position)}.`,
    `${"  ".repeat(depthOf(view.slice))}${view.slice}`,
    view.ready ? "ready" : `blocked by ${view.blockedBy.join(", ")}`,
    view.owner ?? "unassigned",
    view.name ?? "(not added)",
  ].join("  ");
};

/** `dalbo roadmap`: the ordered slices still to do, each ready or blocked, and whose it is. */
export const renderRoadmap = (entries: readonly RoadmapEntry[]): string =>
  entries.length === 0
    ? "dalbo: nothing on the roadmap"
    : entries.map((entry) => roadmapLine(entry)).join("\n");

/** `dalbo next`: the first ready slice, or why there's none. */
export const renderNext = (found: {
  readonly next: RoadmapEntry | null;
  readonly open: number;
}): string => {
  if (found.next !== null) {
    return roadmapLine(found.next);
  }
  return found.open === 0
    ? "dalbo: nothing on the roadmap"
    : `dalbo: nothing ready; ${String(found.open)} on the roadmap, each blocked or someone else's`;
};

/** `dalbo agents`: each agent, what it's doing, and its roles. */
export const renderAgents = (views: readonly AgentView[]): string =>
  views.length === 0
    ? "dalbo: no agents yet"
    : views
        .map((view) =>
          [
            view.agent,
            view.state ?? "-",
            [view.slice, view.branch].filter((part) => part !== null).join(" on ") || "-",
            view.roles.length === 0 ? "" : `[${view.roles.join(", ")}]`,
            view.note ?? "",
          ]
            .filter((part) => part !== "")
            .join("  "),
        )
        .join("\n");

/** `dalbo handoffs`: each hand-off, and its latest verdict or that it waits for one. */
export const renderHandOffs = (views: readonly HandOffView[]): string =>
  views.length === 0
    ? "dalbo: no hand-offs"
    : views
        .map((view) =>
          [
            shortId(view.id),
            `${view.branch}@${view.head.slice(0, 7)}`,
            `${view.risk} risk`,
            `by ${view.by ?? "?"}`,
            view.state,
            view.verdict === null
              ? ""
              : `${view.verdict} by ${view.reviewer ?? "?"}${view.stale ? " (on an older commit)" : ""}`,
            view.slice ?? "",
          ]
            .filter((part) => part !== "")
            .join("  "),
        )
        .join("\n");

const messageLines = (message: MessageView): string => {
  const about = [
    message.slice === null ? "" : ` [${message.slice}]`,
    message.replyTo === null ? "" : ` re ${shortId(message.replyTo)}`,
  ].join("");
  const acks =
    message.acks.length === 0
      ? "not acked"
      : `acked by ${message.acks.map((ack) => (ack.note === null ? ack.by : `${ack.by} (${ack.note})`)).join(", ")}`;
  return `${shortId(message.id)}  ${message.at}  ${message.from} → ${message.to}${about}\n    ${message.body}\n    ${acks}`;
};

/** Messages, each with its id (to ack or answer it), who it's from and to, and its acks. */
export const renderMessages = (messages: readonly MessageView[], none: string): string =>
  messages.length === 0 ? none : messages.map((message) => messageLines(message)).join("\n");

/** What `dalbo comms wait` found, or that nothing came in time. */
export const renderWaited = (waited: Waited): string =>
  waited.messages.length === 0
    ? `dalbo: no message in ${String(Math.round(waited.waitedMs / 1000))}s`
    : renderMessages(waited.messages, "");

/** `dalbo slots`: each resource, how full, who holds it and who waits. */
export const renderSlots = (views: readonly ResourceView[]): string =>
  views.length === 0
    ? "dalbo: no slots or locks"
    : views
        .map((view) => {
          const kind = `${view.slots === 1 ? "lock" : `${String(view.slots)} slots`}${view.defined ? "" : " (named only by its claims)"}`;
          const held = view.held.map(
            (claim) =>
              `${shortId(claim.id)} ${claim.holder}${claim.note === null ? "" : ` (${claim.note})`}`,
          );
          const head = `${view.resource}  ${kind}, ${String(view.held.length)} held`;
          const lines = [
            ...held.map((each) => `    held by ${each}`),
            ...view.waiters.map((wait) => `    waiting: ${wait.holder}`),
          ];
          return [head, ...lines].join("\n");
        })
        .join("\n");

/** `dalbo slots categories`: each category, its slots each, whether it's defined, and what it guards. */
export const renderCategories = (views: readonly CategoryView[]): string =>
  views
    .map(
      (view) =>
        `${view.category}:<…>  ${view.slots === 1 ? "lock" : `${String(view.slots)} slots`} each${view.defined ? "" : " (not defined)"}${view.note === null ? "" : `: ${view.note}`}`,
    )
    .join("\n");

/** What `dalbo claim` got: the claim, or that the resource stayed full. */
export const renderClaimed = (claimed: Claimed): string =>
  claimed.claim === null
    ? `dalbo: ${claimed.resource} is full, held by ${claimed.holders.join(", ")}`
    : `dalbo: claimed ${claimed.resource} ${shortId(claimed.claim)}; give it back with: dalbo release ${claimed.resource}`;

/** `dalbo handoff show`: one hand-off in full, a field a line. */
export const renderHandOff = (detail: HandOffDetail): string => {
  const added = detail.files.reduce((sum, file) => sum + (file.added ?? 0), 0);
  const removed = detail.files.reduce((sum, file) => sum + (file.removed ?? 0), 0);
  return [
    `${shortId(detail.id)}  ${detail.branch}@${detail.head}  ${detail.state}`,
    `by ${detail.by ?? "?"}, ${detail.at}; ${detail.risk} risk; slice ${detail.slice ?? "-"}`,
    `check: ${detail.check}`,
    `what: ${detail.note ?? "-"}`,
    `words: ${detail.words ?? "-"}`,
    `tests: ${detail.tests ?? "-"}`,
    `for the merge: ${detail.mergeNote ?? "-"}`,
    `changes: ${String(detail.files.length)} files, +${String(added)} -${String(removed)}; areas: ${detail.areas.join(", ") || "-"}`,
    detail.movedTo === null
      ? "its branch is still at the head handed off"
      : `its branch moved to ${detail.movedTo.slice(0, 7)} since: the head didn't stay put`,
  ].join("\n");
};
