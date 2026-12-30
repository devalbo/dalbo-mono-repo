import { posix } from "node:path";
import { parseArgs } from "node:util";
import type { Saving } from "#src/codemod.contract.ts";
import { moveAskedSchema, type MovingAsked, renameAskedSchema } from "#src/moving.contract.ts";
import { type AskedWrongly, askedWrongly } from "#src/run/askedWrongly.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What's typed after `pnpm codemod move` and `pnpm codemod rename`, read (slice-064b). */

/** What a run's asked, and whether it saves; or why it couldn't be read. */
export type MovingRead =
  | { readonly kind: "read"; readonly asked: MovingAsked; readonly saving: Saving }
  | { readonly kind: "refused"; readonly refusal: AskedWrongly };

const refusedFor = (because: Text): MovingRead => ({
  kind: "refused",
  refusal: askedWrongly(because),
});

export const MOVE_USAGE =
  "pnpm codemod move --from <file or folder> --to <its whole new path>, the two once for each that moves [--write]";
export const RENAME_USAGE =
  "pnpm codemod rename --file <its path from the root> --name <name, or Type.member> --to <new name> [--with-schema-keys] [--write]";

type Words = readonly Text[];

/** A path as it's kept, whichever way it's typed: a shell's tab key writes a `/` at the end of a folder (cl-vk7/987). */
const straight = (path: Text): Text =>
  path === "" ? path : posix.join(path).replace(/(?<=.)\/$/u, "");

const moveRead = (args: Words): MovingRead => {
  const { values } = parseArgs({
    args: [...args],
    options: {
      from: { type: "string", multiple: true },
      to: { type: "string", multiple: true },
      write: { type: "boolean" },
    },
  });
  const from = (values.from ?? []).map((each) => straight(each));
  const to = (values.to ?? []).map((each) => straight(each));
  const read = moveAskedSchema.safeParse({
    codemod: "move",
    moves: from.map((each, at) => ({ from: each, to: to[at] })),
  });
  return read.success && from.length === to.length
    ? { kind: "read", asked: read.data, saving: values.write === true ? "writes" : "only-says" }
    : refusedFor(
        "each --from has its --to, two paths from the root, and it goes somewhere else, and not into itself",
      );
};

/** `StoreKeeping.opened`, a member of what's before the dot; or a name with none. */
const NAMED = /^(?:(?<of>[^.]+)\.)?(?<name>[^.]+)$/u;

const renameRead = (args: Words): MovingRead => {
  const { values } = parseArgs({
    args: [...args],
    options: {
      file: { type: "string" },
      name: { type: "string" },
      to: { type: "string" },
      "with-schema-keys": { type: "boolean" },
      write: { type: "boolean" },
    },
  });
  const { of, name } = NAMED.exec(values.name ?? "")?.groups ?? {};
  const read = renameAskedSchema.safeParse({
    codemod: "rename",
    file: straight(values.file ?? ""),
    of: of ?? null,
    name,
    to: values.to,
    withSchemaKeys: values["with-schema-keys"] === true,
  });
  return read.success
    ? { kind: "read", asked: read.data, saving: values.write === true ? "writes" : "only-says" }
    : refusedFor(
        "--file is a file's path from the root, --name a name or a type's member with a dot, and --to another name",
      );
};

type Reader = (args: Words) => MovingRead;
const READERS: ReadonlyMap<Text, Reader> = new Map<Text, Reader>([
  ["move", moveRead],
  ["rename", renameRead],
]);

/** Null where the first word is neither: it's one of slice-064a's, or none. */
export const movingAskedBy = ([codemod, ...args]: Words): MovingRead | null => {
  const reader = READERS.get(codemod ?? "");
  if (reader === undefined) return null;
  try {
    return reader(args);
  } catch (error) {
    return refusedFor(String(error).replace(/^\w+(?: \[\w+\])?: /u, ""));
  }
};
