import { countsOf, type ShownWords, shownWords } from "dalbo-brands";
import { failing, passing, type RepoPath } from "#src/report.ts";
import type {
  InsteadOfNaming,
  LetBy,
  StoreNamedReport,
  StoreNaming,
} from "#src/partRules/storeNamed.contract.ts";

/** `store-named`'s judging (slice-062e, Design 6): a store is named where a row lets it be, and each row is still needed. */

/** Where the table is, as each refusal says. */
const TABLE_AT = "STORE_NAMED_TABLE, in packages/limits/src/partRules/storeNamed.contract.ts";

/** What's asked in place of a name, by what the naming is. */
const INSTEAD: Readonly<Record<StoreNaming["is"], ShownWords>> = {
  value: shownWords(
    "ask the store what's needed (writesTo, writeFailed), and only print its name (shown)",
  ),
  key: shownWords(
    "a table by store decides by which it is: ask the store what's needed (writesTo, writeFailed)",
  ),
  opens: shownWords("a command is given its store open, and openPages opens the pages"),
  "json-root": shownWords("recordsFolderOf says where the records are"),
};

const insteadOfNaming: InsteadOfNaming = ({ is }) => INSTEAD[is];

/** Whether a row holds a file: the file it names, or any in its folder. */
const holds = ({ at }: LetBy, file: RepoPath): boolean => file === at || file.startsWith(`${at}/`);

export const storeNamedReport: StoreNamedReport = ({ found, held }, table) => {
  const refused = found.filter(({ file }) => !table.some((row) => holds(row, file)));
  const idle = table.filter((row) => !found.some(({ file }) => holds(row, file)));
  const lines = [
    ...refused.map(
      (naming) =>
        `✗ ${naming.file}:${String(naming.line)}: names a store, ${naming.named}, which no row lets it (${TABLE_AT}): ${insteadOfNaming(naming)}`,
    ),
    ...idle.map(({ at }) => `✗ ${at}: names no store now, and has a row: remove it (${TABLE_AT})`),
  ].map((line) => shownWords(line));
  const counts = countsOf(
    refused.map(({ file }) => ({ of: shownWords("store-named"), in: file })),
    false,
  );
  const files = `${String(held.length)} files`;
  return lines.length === 0
    ? passing(shownWords(`store-named ✓: ${files}, none naming a store but where it may`), counts)
    : failing(
        [...lines, shownWords(`store-named ✗: ${String(lines.length)} refused, of ${files}`)],
        counts,
      );
};
