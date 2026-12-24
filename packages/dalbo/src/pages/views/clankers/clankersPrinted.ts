import { shownWords } from "dalbo-brands";
import type { Timestamp } from "dalbo-facts";
import { type Column, tableOf } from "#src/recording/usage/table.ts";
import type { ClankerRow, ClankersPrinted, LastAbout } from "./clankers.contract.ts";

/** `view clankers` in words (slice-046c): a line a clanker, in the order given. */

const MINUTE = 60_000;
const NOTHING = "-";

/** How long ago: minutes, then hours and minutes, then days. A time after `now`, by a clock ahead of this one, is 0 min. */
const ago = (at: Timestamp, now: Timestamp) => {
  const minutes = Math.max(0, Math.floor((Date.parse(now) - Date.parse(at)) / MINUTE));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (hours === 0) return `${String(minutes)} min`;
  if (days === 0) return `${String(hours)} h ${String(minutes % 60)} min`;
  return days === 1 ? "1 day" : `${String(days)} days`;
};

const aboutSaid = ({ slice, state }: LastAbout) => (state === null ? slice : `${slice}, ${state}`);

const columnsAt = (now: Timestamp): readonly Column<ClankerRow>[] => [
  { head: "CLANKER", flush: "left", cell: ({ agent }) => agent },
  {
    head: "LAST POLLED",
    flush: "left",
    cell: ({ polledAt }) => (polledAt === null ? "never" : ago(polledAt, now)),
  },
  { head: "UNREAD", flush: "left", cell: ({ unread }) => String(unread) },
  {
    head: "LAST DID SOMETHING",
    flush: "left",
    cell: ({ didAt }) => (didAt === null ? NOTHING : ago(didAt, now)),
  },
  {
    head: "LAST WROTE ABOUT",
    flush: "left",
    cell: ({ lastAbout }) => (lastAbout === null ? NOTHING : aboutSaid(lastAbout)),
  },
];

export const clankersPrinted: ClankersPrinted = (rows, now) =>
  rows.length === 0 ? shownWords("no agents yet") : tableOf(columnsAt(now), rows);
