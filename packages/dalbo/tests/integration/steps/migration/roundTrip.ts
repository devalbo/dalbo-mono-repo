import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "vitest";
import { timeSaid } from "../../../../src/pages/templates/sliks.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";
import {
  type Fields,
  keyOf,
  lastRunOf,
  MESSAGES,
  rowsOfSlik,
  servedAt,
  slikRows,
  stateOf,
} from "./migrationWorld.ts";

/**
 * The way back (answers 22, 23, 41; cl-rv1's C3): each `msg-<N>.md` at the commit beside the page `pages render` wrote
 * from the rows. The message is compared, not the page: its body byte for byte, and its header field by field against
 * the fields the scenario wrote by hand, so no grammar of the checks' reads a box (answer 27). A message whose header
 * text or body differs is named by a `difference` line; none differs in a field.
 */

/** A message as a file or a page gives it: the header's text from its start to its `]`, and what follows `]: `. */
interface Said {
  readonly header: string;
  readonly body: string;
}

/** A box's file: its header may wrap, so it runs to the first `]: `; its body ends at the file's last newline. */
const fileSaid = (text: string): Said => {
  const end = text.indexOf("]: ");
  return { header: text.slice(0, end + 1), body: text.slice(end + 3).replace(/\n$/u, "") };
};

/** A rendered page, by `templates/sliks.ts`' own form: the icon and the `## To` section and after aren't the message's. */
const pageSaid = (page: string): Said => {
  const lines = page.split("\n");
  const head = lines[0] ?? "";
  const end = head.indexOf("]: ");
  const toAt = lines.indexOf("## To");
  const rest = lines.slice(1, toAt - 1);
  const first = head.slice(end + 3);
  const body = rest.length === 0 ? first : `${first}\n${rest.join("\n")}`;
  return { header: head.slice(head.indexOf(" ") + 1, end + 1), body };
};

/** The header's fields as the page renders them, read by the renderer's form, never the boxes'. */
const pageFields = (header: string): Fields & { readonly writer: string } => {
  const parts = /^(\S+) → (.+) @ (.+) UTC \[(.+)\]$/u.exec(header);
  if (parts === null) throw new Error(`a rendered header not in the renderer's form: ${header}`);
  const [, writer = "", to = "", at = "", tags = ""] = parts;
  const relations = tags
    .split(", ")
    .slice(1)
    .map((tag) => tag.replace(/^(.+) (\S+) msg (\d+)$/u, "$1 $2/$3"));
  return { writer, to: to === "no one" ? ["nobody"] : to.split(", "), at, relations };
};

/** One message against its page and its rows: what differs in a field, and whether its text differs. */
const compared = async (
  world: Scenario,
  path: string,
  text: string,
): Promise<{ readonly fields: readonly string[]; readonly differs: boolean }> => {
  const [box = "", name = ""] = path.split("/");
  const writer = box.replace(/^by-/u, "");
  const n = /^msg-(\d+)\.md$/u.exec(name)?.[1] ?? "";
  const key = keyOf(writer, n);
  const wanted = stateOf(world).fields.get(key);
  if (wanted === undefined) throw new Error(`the scenario gives no header fields for ${key}`);
  const page = join(rootOf(world.folder), "sliks", "messages", path);
  if (!existsSync(page)) return { fields: [`${key}: no page rendered`], differs: true };
  const rendered = pageSaid(await readFile(page, "utf8"));
  const got = pageFields(rendered.header);
  const rows = await slikRows(world);
  const at = rowsOfSlik(rows, "slikWritten", key).map((row) => row.atTime);
  const to = rowsOfSlik(rows, "slikAddressedTo", key).map((row) => String(row.toAgent));
  const fields = [
    got.writer === writer ? null : `writer ${got.writer}`,
    got.at === timeSaid(wanted.at) ? null : `time ${got.at}`,
    at.length === 1 && at[0] === wanted.at ? null : `the row's time ${at.join(", ")}`,
    // whom it's to, a set: only its order on the page may differ, named to-in-byte-order (answer 60, Q4)
    JSON.stringify(got.to.toSorted()) === JSON.stringify(wanted.to.toSorted())
      ? null
      : `to ${got.to.join(", ")}`,
    JSON.stringify(to.toSorted()) === JSON.stringify(wanted.to.filter((a) => a !== "nobody"))
      ? null
      : `the rows' to ${to.join(", ")}`,
    // the relations, a set: only their order on the page may differ, named relations-in-row-order (answer 61)
    JSON.stringify(got.relations.toSorted()) === JSON.stringify(wanted.relations.toSorted())
      ? null
      : `relations ${got.relations.join(", ")}`,
  ].flatMap((each) => (each === null ? [] : [`${key}: ${each}`]));
  const file = fileSaid(text);
  return { fields, differs: file.header !== rendered.header || file.body !== rendered.body };
};

export const expectRoundTrip = async (world: Scenario): Promise<void> => {
  const commit = stateOf(world).commit;
  if (commit === null) throw new Error("no migration has run in the scenario");
  const messages = [...servedAt(world, commit)].filter(([path]) =>
    /^by-[^/]+\/msg-\d+\.md$/u.test(path),
  );
  const wrong: string[] = [];
  const differing: string[] = [];
  for (const [path, text] of messages) {
    const { fields, differs } = await compared(world, path, text);
    wrong.push(...fields);
    if (differs) differing.push(`${MESSAGES}/${path}`);
  }
  expect(wrong, "a message whose rows or page differ from its file in a field").toEqual([]);
  const writers = new Set(
    messages.map(([path]) => (path.split("/")[0] ?? "").replace(/^by-/u, "")),
  );
  const listed = new Set<string>();
  for (const writer of writers) {
    for (const line of await lastRunOf(world, writer)) {
      if (line.kind === "difference") listed.add(String(line.path));
    }
  }
  expect([...listed].toSorted(), "the report's differences, against the files that differ").toEqual(
    differing.toSorted(),
  );
};
