import type { FilePath } from "../../../src/adapters/ports.ts";
import { lineBreak, message, value } from "@optique/core/message";
import { type CommandResult, failed } from "../../../src/commands/result.ts";
import type { Signing } from "../../../src/commands/signing.ts";
import type { HeaderRead } from "../read/header.ts";
import { keyOf, NOBODY } from "./messages.ts";

/**
 * A message already in the store, compared with its file before anything is made (slice-012f's answer 65, 5): its
 * writer and number agreeing, its time, whom it's to or its text not. One that agrees is answer 47's "already there",
 * written nothing; one that differs is kept, never overwritten, and stops the sitting, `MESSAGE_DIFFERS` over the
 * whole run. A row the run makes itself that differs is no refusal's: the round trip throws it, the script's fault.
 */

/** A file whose message the store already holds otherwise: the fields that differ. */
export interface HeldApart {
  readonly path: FilePath;
  readonly fields: readonly string[];
}

/** The fields of a held message that aren't its header's, named; none where they agree. */
const apartOf = (
  row: { readonly atTime: string; readonly slikText: string },
  to: readonly string[],
  header: HeaderRead,
): readonly string[] => {
  const written = header.to
    .filter((name) => name !== NOBODY)
    .map(String)
    .toSorted();
  const fields: readonly (readonly [string, boolean])[] = [
    ["time", row.atTime === header.time],
    ["to", to.toSorted().join(",") === written.join(",")],
    ["text", row.slikText === header.text.replace(/\n$/u, "")],
  ];
  return fields.flatMap(([field, agree]) => (agree ? [] : [field]));
};

/** The author's messages the store holds otherwise than their files, each with the fields that differ. */
export const heldApart = async (
  store: Signing["store"],
  own: readonly { readonly path: FilePath; readonly header: HeaderRead }[],
): Promise<readonly HeldApart[]> => {
  const to = new Map<string, string[]>();
  for (const row of await store.list("slikAddressedTo")) {
    to.set(row.slikId, [...(to.get(row.slikId) ?? []), String(row.toAgent)]);
  }
  const held = new Map(
    (await store.list("slikWritten")).map((row) => [
      keyOf(row.writtenByAgent, row.slikNumber),
      row,
    ]),
  );
  return own.flatMap(({ path, header }) => {
    const row = held.get(keyOf(header.writer, header.number));
    const fields = row === undefined ? [] : apartOf(row, to.get(row.id) ?? [], header);
    return fields.length === 0 ? [] : [{ path, fields }];
  });
};

/** The run refused: each file whose message the store holds otherwise, with the fields; nothing written. */
export const messageDiffers = (apart: readonly HeldApart[]): CommandResult<never> =>
  failed("MESSAGE_DIFFERS", [
    ...message`a message the store already holds isn't its file's: kept, never overwritten (answer 47)`,
    ...apart.flatMap(
      ({ path, fields }) => message`${lineBreak()}${value(path)}: ${fields.join(", ")}`,
    ),
    ...message`${lineBreak()}nothing was written: the sitting stops here, the store's message and the file's to be put together`,
  ]);
