import { type ShownWords, shownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";
import { hourOf } from "#src/commands/signed/met/metWords.ts";
import type { MigrateSaid, StoreDone, UpFromBackup } from "./outcome.ts";

/** What's said of each store that a run of `facts migrate` went over, and of what there was before (slice-062h, Design 9). */

/** Each thing said, by its lines. */
export type Said = readonly (readonly ShownWords[])[];

/** The migrations added; none, where a run that stopped had added them all (slice-062, Design 6). */
const addedWords = (added: UpFromBackup["added"]): ShownWords =>
  shownWords(added.length === 0 ? "its migrations all there already" : `added ${added.join(", ")}`);

/** Backed up, and brought up: for everybody, or for each whose part of it there is. */
const upWords = (store: HeldStore, { backup, holds, added, authors }: UpFromBackup): Said => {
  const what = holds === "its-secrets" ? "the store's secrets" : "the store";
  const whose = authors?.length === 0 ? "no author yet" : authors?.join(", ");
  return [
    [
      shownWords(`backed up ${store} to ${backup}`),
      shownWords(`it holds ${what}, as the store does: yours to delete once you've checked it`),
    ],
    [shownWords(`${store}: current, ${authors === null ? addedWords(added) : `for ${whose}`}`)],
  ];
};

/** One store, by what was done to it. */
export const doneWords = (store: HeldStore, done: StoreDone): Said => {
  switch (done.is) {
    case "current":
      return [[shownWords(`${store}: already current`)]];
    case "read":
      return [
        [
          shownWords(
            `${store}: current, added ${done.added.join(", ")}: every row read, no backup, its history being git's`,
          ),
        ],
      ];
    case "made-again":
      return [
        [
          shownWords(
            `${store}'s ${done.was} was gone: it's made again, and filled from ${done.from.join(" and ")}`,
          ),
        ],
      ];
    case "brought-up":
      return upWords(store, done);
  }
};

/** What an earlier run began and this one finished, whether that one stopped or named one store; and the one store named, where it was the last to be. */
export const beforeWords = ({ finished, last }: Pick<MigrateSaid, "finished" | "last">): Said => [
  ...(finished === null
    ? []
    : [[shownWords(`what was begun at ${hourOf({ at: finished })} is finished`)]]),
  ...(last === null
    ? []
    : [[shownWords(`${last} is the last to be brought up, so every store is made whole with it`)]]),
];
