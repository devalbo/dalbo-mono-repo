import type { PageRow } from "../../../src/facts/json/pages/pagesOfRows.ts";
import type { Kinds } from "../../../src/facts/kinds/all.ts";
import { rawRowOf } from "../../helpers/kindRows.ts";

/**
 * The sliks' rows the pages' tests read (slice-012c, part 6): cl-vk7's message 1, to cl-rv1 and
 * cl-albo1, seen by cl-rv1 (twice, the first kept), answered by its msg 5, questioned then
 * accepted; cl-albo1's msg 4 answering it unseen; cl-vk7's msg 2, adding to 1 and naming a message
 * no row holds, unseen; cl-albo1's msg 3 to cl-vk7, unseen; cl-vk7's msg 6, to no one; a label
 * with no author; cl-rv1's msg 7, its second answer to 1; cl-albo1 declining 1, saying why; and
 * cl-ops1 seeing 1, which isn't to it.
 */

export const idOf = (letter: string): string => `${letter.repeat(21)}A`;
const at = (minute: number) => `2026-12-20T10:${String(minute).padStart(2, "0")}:00.000Z`;

const row = (
  type: keyof Kinds,
  letter: string,
  author: string | null,
  fields: Record<string, unknown>,
): PageRow => ({ ...rawRowOf(type, fields), type, id: idOf(letter), author });

export const written = (
  letter: string,
  writer: string,
  number: number,
  minute: number,
  text: string,
) =>
  row("slikWritten", letter, writer, {
    writtenByAgent: writer,
    slikNumber: number,
    atTime: at(minute),
    slikText: text,
  });
const to = (letter: string, slik: string, agent: string, minute: number) =>
  row("slikAddressedTo", letter, "cl-vk7", {
    slikId: idOf(slik),
    toAgent: agent,
    atTime: at(minute),
  });
const seen = (letter: string, slik: string, agent: string, minute: number) =>
  row("slikSeen", letter, agent, { slikId: idOf(slik), seenByAgent: agent, atTime: at(minute) });
export const relates = (
  letter: string,
  from: string,
  onto: string,
  relation: string,
  minute: number,
) =>
  row("slikRelatesTo", letter, "cl-vk7", {
    slikId: idOf(from),
    toSlikId: idOf(onto),
    relation,
    atTime: at(minute),
  });
const labelled = (
  letter: string,
  author: string | null,
  label: string,
  because: string | null,
  minute: number,
) =>
  row("rowLabelled", letter, author, {
    aboutKind: "slikWritten",
    aboutId: idOf("A"),
    label,
    labelledBecause: because,
    atTime: at(minute),
  });

export const SLIK_ROWS: readonly PageRow[] = [
  written(
    "A",
    "cl-vk7",
    1,
    0,
    "the parent merged in: please review\n\nAt `abc1234`, `pnpm check` passing.",
  ),
  to("a", "A", "cl-rv1", 0),
  to("b", "A", "cl-albo1", 0),
  to("c", "A", "cl-rv1", 1),
  seen("d", "A", "cl-rv1", 5),
  written("B", "cl-rv1", 5, 10, "reviewed: one nit"),
  to("e", "B", "cl-vk7", 10),
  relates("f", "B", "A", "re", 10),
  labelled("g", "cl-rv1", "questioned", "why two?", 11),
  labelled("h", "cl-rv1", "accepted", null, 12),
  seen("i", "B", "cl-vk7", 15),
  written("C", "cl-vk7", 2, 20, "the nit fixed"),
  to("j", "C", "cl-rv1", 20),
  relates("k", "C", "A", "adds", 20),
  relates("l", "C", "Z", "after", 20),
  written("D", "cl-albo1", 3, 21, "a question"),
  to("m", "D", "cl-vk7", 21),
  written("E", "cl-albo1", 4, 22, "an answer, unseen"),
  relates("n", "E", "A", "re", 22),
  seen("o", "A", "cl-rv1", 30),
  written("F", "cl-vk7", 6, 31, "for the record"),
  labelled("p", null, "declined", "no author", 32),
  seen("q", "Z", "cl-vk7", 33),
  written("G", "cl-rv1", 7, 34, "and another thing"),
  relates("r", "G", "A", "re", 34),
  labelled("s", "cl-albo1", "declined", "not this slice", 35),
  seen("t", "A", "cl-ops1", 36),
];
