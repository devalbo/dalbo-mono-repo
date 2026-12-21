import type { FilePath } from "../../../src/adapters/ports.ts";
import type { Signing } from "../../../src/commands/signing.ts";
import { factId } from "../../../src/facts/factId.ts";
import { gitBlobOf } from "../../../src/facts/kinds/files.ts";
import type { DalboFacts, FactOf } from "../../../src/facts/schema.ts";
import type { PageRow } from "../../../src/pages/paths.ts";
import { type MessagePage, pageOfMessage, slikRowsOf } from "../../../src/pages/sliks.ts";
import { messageLines } from "../../../src/pages/templates/sliks.ts";
import type { MIGRATION_DIFFERENCE_WHY, MigrationReportLine } from "../migrate.contract.ts";
import type { HeaderRead } from "../read/header.ts";
import { NOBODY } from "./messages.ts";

/**
 * The round trip (slice-012f's answers 23, 41): each of the author's messages rendered in memory from the rows the
 * store holds once the run's are written, through the pages code `pages render` uses, then compared with its file:
 * its body byte for byte, its header field by field (writer, number, whom it's to, time, the relations a row each).
 * A header whose text differs while its fields agree is a `difference` a reason each, from the closed list; the
 * icon, `## To` and the rendered line aren't compared, nor the header of a message with a relation that's no row,
 * which the report has as `waiting` or `listed`. Fields that disagree, or a difference no reason explains, are
 * the script's own fault, thrown.
 */

type Fact = FactOf<DalboFacts>;
type Difference = Extract<MigrationReportLine, { readonly kind: "difference" }>;
type Why = (typeof MIGRATION_DIFFERENCE_WHY)[number];

/** A message of the author's: its file's path, its header read, and the relations with a row, as `word writer n`. */
export interface OwnMessage {
  readonly path: FilePath;
  readonly header: HeaderRead;
  readonly related: ReadonlySet<string>;
  /** Whether a relation it names has no row, waiting or listed: its header can't render back, and isn't compared. */
  readonly unrelated: boolean;
}

const PAGE_KINDS = new Set<string>(["slikWritten", "slikAddressedTo", "slikRelatesTo"]);

/** The rows a message's page is rendered from, as the store will hold them once `facts` are written. */
export const pageRowsOf = async (signing: Signing, facts: readonly Fact[]): Promise<PageRow[]> => {
  const { store, me } = signing;
  const stored: PageRow[] = [
    ...(await store.list("slikWritten")).map((row) => ({ type: "slikWritten", ...row })),
    ...(await store.list("slikAddressedTo")).map((row) => ({ type: "slikAddressedTo", ...row })),
    ...(await store.list("slikRelatesTo")).map((row) => ({ type: "slikRelatesTo", ...row })),
  ];
  const made = await Promise.all(
    facts
      .filter((fact) => PAGE_KINDS.has(fact.type))
      .map(async (fact) => ({ ...fact, id: await factId(fact, me), author: me })),
  );
  return [...stored, ...made];
};

const blobOf = (text: string) => gitBlobOf(new TextEncoder().encode(text));

/** Whitespace run together, to tell a difference of whitespace alone. */
const squashed = (text: string): string => text.replaceAll(/\s+/gu, " ").trim();

/** The header as the page renders it, up to its `]:`, without the writer's icon. */
const renderedHeader = (page: MessagePage): string => {
  const line = messageLines(page).slice(0, 1).join("");
  return line.slice(page.writer.icon.length + 1, line.length - page.firstLine.length - 1);
};

/** The fields the rows give that the header doesn't, named; none where they agree. */
const fieldsApart = (page: MessagePage, { header, related }: OwnMessage): readonly string[] => {
  const to = header.to.filter((name) => name !== NOBODY).toSorted();
  const rows = new Set(
    page.relations.map(({ relation, writer, number }) => `${relation} ${writer} ${String(number)}`),
  );
  const fields: readonly (readonly [string, boolean])[] = [
    ["writer", String(page.writer.agent) === String(header.writer)],
    ["number", page.number === header.number],
    ["time", page.at === header.time],
    ["to", page.to.map(({ agent }) => String(agent)).join(",") === to.join(",")],
    ["relations", [...rows].toSorted().join("|") === [...related].toSorted().join("|")],
  ];
  return fields.flatMap(([field, agree]) => (agree ? [] : [field]));
};

/** The reasons a header's text differs from the one rendered: each the reading found, or whitespace alone. */
const whysOf = (header: HeaderRead, page: MessagePage, rendered: string): readonly Why[] => {
  const whys: Why[] = [];
  if (header.whole.includes("\n")) whys.push("header-rewrapped");
  if (header.wordStored) whys.push("relation-word-stored");
  if (header.spelled) whys.push("targets-spelled-out");
  if (header.noted) whys.push("header-note-in-report");
  if (page.supersededBy.length > 0) whys.push("superseded-by-added");
  const toWritten = squashed(
    header.whole.slice(header.whole.indexOf("→") + 1, header.whole.indexOf(" @ ")),
  );
  const toRendered = rendered.slice(rendered.indexOf("→ ") + 2, rendered.indexOf(" @ "));
  // whom it's to written otherwise (in another order, or `nobody` as the page's `no one`): no reason on the list yet,
  // but a repo named, its addressee kept in the note (answer 55)
  const toApart = toWritten !== toRendered && !(header.noted && toRendered === "no one");
  if (whys.length === 0 && squashed(header.whole) === squashed(rendered)) whys.push("whitespace");
  return toApart ? [] : whys;
};

/** A message's differences from its file, or the script's fault thrown. */
const differencesOfOne = async (
  page: MessagePage,
  own: OwnMessage,
): Promise<readonly Difference[]> => {
  const { path, header } = own;
  const apart = fieldsApart(page, own);
  if (apart.length > 0)
    throw new Error(`${path}: the rows' ${apart.join(", ")} aren't the header's`);
  const differences: Difference[] = [];
  const rendered = renderedHeader(page);
  if (!own.unrelated && rendered !== header.whole) {
    const whys = whysOf(header, page, rendered);
    if (whys.length === 0)
      throw new Error(`${path}: its header differs for no reason on the list: ${rendered}`);
    const [was, now] = [await blobOf(header.whole), await blobOf(rendered)];
    differences.push(
      ...whys.map((why): Difference => ({ kind: "difference", why, path, was, rendered: now })),
    );
  }
  const body = header.text.replace(/\n$/u, "");
  const back = page.body === "" ? page.firstLine : `${page.firstLine}\n\n${page.body}`;
  if (body === back) return differences;
  if (squashed(body) !== squashed(back)) throw new Error(`${path}: its body isn't the row's`);
  const [was, now] = [await blobOf(body), await blobOf(back)];
  return [...differences, { kind: "difference", why: "whitespace", path, was, rendered: now }];
};

/** The author's messages rendered from `rows` and compared with their files: the differences, by path. */
export const differencesOf = async (
  rows: readonly PageRow[],
  own: readonly OwnMessage[],
): Promise<readonly Difference[]> => {
  const slikRows = slikRowsOf(rows);
  const each = await Promise.all(
    own.flatMap((message) =>
      slikRows.sliks
        .filter(
          ({ writer, number }) =>
            writer === String(message.header.writer) && number === message.header.number,
        )
        .slice(0, 1)
        .map((slik) => differencesOfOne(pageOfMessage(slikRows, slik), message)),
    ),
  );
  return each.flat();
};
