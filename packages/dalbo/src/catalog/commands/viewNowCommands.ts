import { SLOWER, USUAL } from "./longest.ts";

/** The views of what's so as they're asked (slices 046c, 046f1): who's there to poll, and who has the workers. */
export const VIEW_NOW_COMMANDS = [
  {
    id: "view clankers",
    group: "view",
    word: "clankers",
    line: "every clanker and whom to poll, whoever most needs it first",
    more: [
      "those with a message unread first, the longest since a poll before the rest",
      "a clanker is shown for 7 days after its last command, or the last message it hasn't read",
      "a hook's poll --check counts as neither a poll nor doing something",
    ],
    options: [
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["BOX_NOT_IMPORTED"],
    reads: ["the repo's stores", "the runs not in them yet"],
    longest: SLOWER,
    concept: "View",
    contract: "view-clankers.feature",
  },
  {
    id: "view checks",
    group: "view",
    word: "checks",
    line: "who has this computer's workers now, and who's waiting, a line a check, the longest running first",
    more: [
      "a check whose process has gone without a word is never shown as running",
      "--exit-code: 0 none there, 1 one running or waiting, 2 unable; 0 too for one whose next check hasn't begun",
    ],
    arguments: [
      {
        id: "check",
        word: "SLICE_OR_FOLDER",
        kind: "a slice or a folder",
        line: "only its checks, named as the SLICE column shows it",
        needed: false,
        mark: "safe",
        many: true,
      },
    ],
    options: [
      {
        option: "exit-code",
        needed: false,
        line: "exit 0 with no check there, 1 with one, 2 unable",
      },
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["CHECKS_NEED_NEWER", "CHECKS_UNREADABLE", "CHECK_NOT_KNOWN"],
    reads: [
      "this computer's record of its checks, in their home folder",
      "git: the branch a folder is on",
    ],
    longest: USUAL,
    concept: "View",
    contract: "view-checks.feature",
  },
] as const;
