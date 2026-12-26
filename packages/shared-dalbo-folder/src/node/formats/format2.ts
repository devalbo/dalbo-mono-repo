import { shownWords } from "dalbo-brands";

/**
 * What format 2 adds to format 1 (slice-031h1, Design 6): each suite's usual time, one row for the whole computer. **Never edited,** as
 * `format1.ts` isn't. An older dalbo is let go on, and doesn't look at it.
 */
export const FORMAT_2 = shownWords(`
create table usual_times (
  workspace text not null, package text not null, tests text not null, seconds integer not null, at text not null,
  primary key (workspace, package, tests)
) strict;
update record_format set format = 2;
`);
