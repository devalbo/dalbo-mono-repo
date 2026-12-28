import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Context } from "#src/adapters/ports.ts";
import type { DalboFacts, FilePath, RowsRead } from "dalbo-facts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import type { CommandStore } from "#src/commands/signed/commandStore.ts";
import { slikRowsOf, type SlikRows } from "#src/pages/sliks.ts";
import { slikNamedSchema } from "#src/pages/templates/slikShapes.ts";
import { boxFiles, boxFilesRefusal } from "./boxes.ts";

/** The messages as a command reads them, every box found imported first. */

const slikKindSchema = z.enum([
  "slikWritten",
  "slikAddressedTo",
  "slikSeen",
  "slikRelatesTo",
  "rowLabelled",
]);
type SlikKind = Inferred<typeof slikKindSchema>;
/** The kinds a message's page is read from. */
export const SLIK_KINDS: readonly SlikKind[] = slikKindSchema.options;

/**
 * The messages' rows, once every box is found imported; or the refusal. The boxes' files are listed
 * first: a file is written after its row, so one listed has its row by the time the rows are read, and
 * a message sent in between is no box left unimported (slice-033, C20). Every read goes through here.
 */
export const importedOf = (
  rows: RowsRead<DalboFacts, SlikKind>,
  files: Awaited<ReturnType<typeof boxFiles>>,
): CommandResult<SlikRows> => {
  const read = slikRowsOf(
    SLIK_KINDS.flatMap((type) => rows.list(type).map((row) => ({ type, ...row }))),
  );
  const held = read.sliks.map(({ writer, number }) => slikNamedSchema.parse({ writer, number }));
  return boxFilesRefusal(files, held) ?? succeeded(read);
};

/** Where the boxes are. */
interface Rooted {
  readonly root: FilePath;
}
/** What's read of the messages: every kind, and first the boxes' files. */
interface SliksReading {
  readonly kinds: readonly SlikKind[];
  readonly first: (at: Rooted) => ReturnType<typeof boxFiles>;
}
export const sliksReading = (ctx: Context): SliksReading => ({
  kinds: SLIK_KINDS,
  first: ({ root }) => boxFiles(ctx, root),
});

/** `importedOf`, for a command that only reads. */
export const importedRowsIn = async (
  ctx: Context,
  root: FilePath,
  store: Pick<CommandStore, "readOnly">,
): Promise<CommandResult<SlikRows>> => {
  const { kinds, first: boxes } = sliksReading(ctx);
  const { rows, first } = await store.readOnly({
    begins: "now",
    first: () => boxes({ root }),
    kinds,
  });
  return importedOf(rows, first);
};
