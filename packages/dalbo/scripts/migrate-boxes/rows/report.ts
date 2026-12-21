import type { FilePath } from "../../../src/adapters/ports.ts";
import {
  type AgentName,
  agentNameSchema,
  type Commit,
  type SlikNumber,
  type Timestamp,
} from "../../../src/facts/kinds/brands.ts";
import type { MigrationReportLine } from "../migrate.contract.ts";
import type { NameWritten } from "../read/targets.ts";
import type { BoxAt } from "./boxes.ts";
import { firstLineOf, keyOf, type MessagesAt, type Unmapped } from "./messages.ts";
import { relationLine, type RunMade } from "./write.ts";

/**
 * A run's report lines (the contract's answers 9, 10, 57 and 67): its `run` line, its box's `counts`, each noted header
 * whole, each read placed by a rule, what's listed, what waits, and what's `unmapped`: a header counted as listed, an
 * inbox line as listed for its fate, a difference nowhere, its row counted. Their order and where they go are part 7's.
 */

type Line = MigrationReportLine;
type Listed = Extract<Line, { readonly kind: "listed" }>;
type Waiting = Extract<Line, { readonly kind: "waiting" }>;

/** What a report is of: whose run, at which commit and when, its box, and every message at the commit. */
export interface ReportOf {
  readonly author: AgentName;
  readonly commit: Commit;
  readonly at: Timestamp;
  readonly box: BoxAt | null;
  readonly messages: MessagesAt;
  readonly inbox: FilePath | null;
}

const slik = (writer: NameWritten | AgentName, number: SlikNumber) => ({
  writer: agentNameSchema.parse(writer),
  number,
});

/** The box's files not made rows: each with no header, and each that's no message. */
const filesListed = ({ box, messages, author }: ReportOf): readonly Listed[] => [
  ...(box?.messages ?? []).flatMap((file): Listed[] =>
    messages.get(keyOf(author, file.number))?.header.kind === "unread"
      ? [
          {
            kind: "listed",
            why: "header-unread",
            path: file.path,
            line: firstLineOf(file.text),
            forTheRecord: false,
          },
        ]
      : [],
  ),
  ...(box?.others ?? []).map((file): Listed => ({
    kind: "listed",
    why: "not-a-message",
    path: file.path,
    line: firstLineOf(file.text),
    forTheRecord: false,
  })),
];

/** What's listed and what waits, of the relations and the reads. */
const outcomesOf = (of: ReportOf, made: RunMade) => {
  const listed: Listed[] = [];
  const waiting: Waiting[] = [];
  for (const named of made.relations) {
    const { outcome, path, target } = named;
    if (outcome.kind === "listed") {
      listed.push({
        kind: "listed",
        why: outcome.why,
        path,
        line: relationLine(named),
        forTheRecord: false,
      });
    } else if (outcome.kind === "waiting") {
      waiting.push({
        kind: "waiting",
        on: outcome.on,
        message: slik(target.writer, target.number),
      });
    }
  }
  const { inbox } = of;
  if (inbox !== null) {
    for (const each of made.reads.listed) listed.push({ kind: "listed", path: inbox, ...each });
  }
  for (const { on, writer, number } of made.reads.waiting) {
    waiting.push({ kind: "waiting", on, message: slik(writer, number) });
  }
  return { listed, waiting };
};

/** How many of the run's `unmapped` lines stand in for `instead`. */
const unmappedFor = ({ unmapped }: RunMade, instead: Unmapped["instead"]): number =>
  unmapped.filter((line) => line.instead === instead).length;

/** A run's report lines, unordered but for `run` and `counts` first. */
export const reportLines = (of: ReportOf, made: RunMade): readonly Line[] => {
  const { listed, waiting } = outcomesOf(of, made);
  const all = [...filesListed(of), ...listed];
  const { reads, relations } = made;
  const files = (of.box?.messages.length ?? 0) + (of.box?.others.length ?? 0);
  const ownHeaders = [...of.messages.values()].filter(
    ({ box }) => String(box) === String(of.author),
  );
  return [
    { kind: "run", author: of.author, commit: of.commit, at: of.at },
    {
      kind: "counts",
      box: of.author,
      files,
      rows: made.rows,
      written: made.written,
      listed: all.length + unmappedFor(made, "FORM_UNKNOWN") + unmappedFor(made, "TIME_UNPLACED"),
      relationsNamed: relations.length,
      relationRows: relations.filter(({ outcome }) => outcome.kind === "row").length,
      waiting: relations.filter(({ outcome }) => outcome.kind === "waiting").length,
      inboxLines: reads.linesSeen + reads.linesListed + unmappedFor(made, "TIME_UNPLACED"),
      linesSeen: reads.linesSeen,
      seens: reads.seens.length,
    },
    ...ownHeaders.flatMap(({ header }): Line[] =>
      header.kind === "read" && header.noted
        ? [{ kind: "header", message: slik(header.writer, header.number), whole: header.whole }]
        : [],
    ),
    ...reads.seens.flatMap(({ writer, number, placed }): Line[] =>
      placed === null || placed.rule === null
        ? []
        : [
            {
              kind: "placed",
              message: slik(writer, number),
              reader: of.author,
              at: placed.at,
              rule: placed.rule,
              words: placed.words,
            },
          ],
    ),
    ...all,
    ...waiting,
    ...made.differences,
    ...made.unmapped,
  ];
};
