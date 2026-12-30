import { commandLine, lineBreak, message, value } from "@optique/core/message";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";
import { suggested } from "#src/catalog/said.ts";
import { checkedZip } from "#src/facts/export/manifest.ts";
import { type CommandResult, failed, succeeded } from "#src/commands/result.ts";
import type { Place } from "#src/commands/storeAccess.ts";
import { kindFilesOf } from "#src/commands/store/export.ts";
import { rowsAt, type ZipRead } from "#src/commands/store/importing/zipRows.ts";

/** The zip `facts import` is given, read and checked before anything is built (slice-003a2d, Designs 3 to 5). */

/** The zip read, checked against its manifest, and its rows; or why it's refused. */
export const zipOf = async (
  ctx: Context,
  place: Place,
  zip: FilePath,
): Promise<CommandResult<ZipRead>> => {
  const refused = (why: ShownWords): CommandResult<never> =>
    failed(
      "IMPORT_INVALID",
      message`${value(zip)} can't be imported: ${why}${lineBreak()}import takes a zip as facts export wrote it, by this dalbo: name another, or export the store again`,
    );
  const there = await ctx.files.exists(zip);
  if (!there) return refused(shownWords("it isn't there"));
  const bytes = await ctx.files.readBytes(zip);
  const checked = await checkedZip(bytes, ctx.facts.known);
  if (checked.is === "refused") return refused(shownWords(checked.why));
  const read = await rowsAt(ctx, place, checked);
  if (read === null) {
    return failed(
      "IMPORT_OLDER",
      message`${value(zip)} was exported by an older dalbo, at ${checked.manifest.version.name}${lineBreak()}import it with a dalbo at that version, then bring the store up: ${commandLine(suggested("facts migrate", [], ""))}`,
    );
  }
  if (read.is === "refused") return refused(shownWords(read.why));
  const { rows, ids } = read;
  const files =
    ids.size === 0
      ? checked.files
      : new Map(
          kindFilesOf([...rows.byAuthor.values()].flat()).map((file) => [file.name, file.bytes]),
        );
  return succeeded({ manifest: checked.manifest, rows, files, ids });
};
