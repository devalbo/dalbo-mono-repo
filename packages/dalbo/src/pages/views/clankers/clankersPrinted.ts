import { shownWords } from "dalbo-brands";
import type { Timestamp } from "dalbo-facts";
import { ago } from "#src/pages/views/ago.ts";
import { type Column, tableOf } from "#src/recording/usage/table.ts";
import type { ClankerRow, ClankersPrinted, LastAbout } from "./clankers.contract.ts";

/** `view clankers` in words (slice-046c): a line a clanker, in the order given. */

const NOTHING = "-";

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
