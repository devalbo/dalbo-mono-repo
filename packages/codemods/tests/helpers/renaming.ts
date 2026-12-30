import { renameAskedSchema } from "#src/moving.contract.ts";
import type { Files, Source } from "./onFiles.ts";
import { type MovingHow, type MovingRan, movedOn } from "./onMoving.ts";

/** `rename` on a type with a member, or on a name at its file's top (slice-064b). */

export const FILE = "packages/a/src/keeping.ts";
export const USE = "packages/a/src/use.ts";
export const KEEPING =
  "export interface Keeping {\n  readonly opened: number;\n  readonly n: number;\n}\n";
export const IMPORT = 'import type { Keeping } from "./keeping.ts";\n';

export interface Asked {
  readonly of: Source | null;
  readonly name: Source;
  readonly to: Source;
  readonly withSchemaKeys: boolean;
}
export const MEMBER: Asked = {
  of: "Keeping",
  name: "opened",
  to: "openedFor",
  withSchemaKeys: false,
};
export const TOP: Asked = { ...MEMBER, of: null };

export const renamedOn = (files: Files, asked: Asked, how?: MovingHow): Promise<MovingRan> =>
  movedOn(files, renameAskedSchema.parse({ codemod: "rename", file: FILE, ...asked }), how);
