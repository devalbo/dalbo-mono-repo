import { shownWords } from "dalbo-brands";

/**
 * The SQL that made format 1 of the record (slice-031h2, "Every version of dalbo, one file"). **Never edited:** a later format is
 * another file, of what it adds. Its columns are held to `SHARED_TABLES` by a test.
 */
export const FORMAT_1 = shownWords(`
create table record_format (format integer not null, oldestAllowed integer not null) strict;
insert into record_format values (1, 1);
create table check_runs (
  id text primary key not null, who text, command text not null, purpose text, workspace text not null, folder text not null,
  branch text, "commit" text, uncommitted integer, format integer not null, pid integer not null, since text not null,
  endedAt text, exitCode integer
) strict;
create index check_runs_going on check_runs (id) where endedAt is null;
create table suites (
  id text primary key not null, run text not null references check_runs (id) on delete cascade, package text not null,
  tests text not null, most integer not null, least integer not null, typed integer not null, watching integer not null,
  workspaceMost integer, asked integer not null, usualSeconds integer, pid integer not null, askedAt text not null,
  startedAt text, had integer, done integer not null, "of" integer not null, progressAt text, endedAt text, ended text
) strict;
create index suites_going on suites (run) where endedAt is null;
create table workers (
  worker integer primary key not null, suite text not null references suites (id) on delete cascade, doing text, doingSince text
) strict;
create table changes (
  number integer primary key not null, at text not null, what text not null, run text, suite text, used integer not null,
  "limit" integer not null
) strict;
create view who_has_what as
  select r.who, r.command, r.purpose, r.workspace, r.branch, s.package, s.tests, s.done, s."of", w.worker, w.doing, w.doingSince,
    s.askedAt, s.startedAt
  from suites s join check_runs r on r.id = s.run left join workers w on w.suite = s.id
  where s.endedAt is null
  order by s.asked, w.worker;
`);
