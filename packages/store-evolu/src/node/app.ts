import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  AppName,
  createAppOwner,
  createEvolu,
  createRun,
  createSharedOwner,
  OwnerSecret,
} from "@evolu/common";
import { type FilePath, filePathSchema, type Agent } from "dalbo-facts";
import { evoluUnreadable } from "#src/faults/evoluUnreadable.ts";
import { SecretCutShortError } from "#src/faults/secretCutShortError.ts";
import { nodeEvoluDeps } from "./evoluNode.ts";
import type { AnyTables } from "#src/evoluTables.ts";
import type { EvoluDeps } from "@evolu/common/local-first";
import { APP_PREFIX, type EvoluFolder } from "./files.ts";

/** Where an author's secret and the group's are, in the store's folder: each made whole (`madeWhole.ts`). */
export const secretFilesOf = (
  folder: EvoluFolder,
  author: Agent,
): { readonly own: FilePath; readonly group: FilePath } => ({
  own: filePathSchema.parse(join(folder, "authors", `${author}.secret`)),
  group: filePathSchema.parse(join(folder, "group.secret")),
});

/** `author`'s secret, or the group's where that's null. One that can't be had is said as itself, and never as the database it opens. */
const secretIn = async (
  folder: EvoluFolder,
  author: Agent | null,
  file: FilePath,
): Promise<OwnerSecret> => {
  const words = await readFile(file, "utf8").catch((error: Error) => error);
  const isRead = !(words instanceof Error);
  const bytes = Buffer.from(isRead ? words : "", "base64url");
  const secret = OwnerSecret.fromUnknown(new Uint8Array(bytes));
  if (secret.ok) return secret.value;
  const why = isRead ? new SecretCutShortError(file) : words;
  throw evoluUnreadable(folder, { is: "secret", author, file }, why);
};

/** The author's own owner, and the machine's group, from their secrets in the store's folder. */
export const ownersIn = async (folder: EvoluFolder, author: Agent) => {
  const files = secretFilesOf(folder, author);
  const own = await secretIn(folder, author, files.own);
  const shared = await secretIn(folder, null, files.group);
  return { appOwner: createAppOwner(own), group: createSharedOwner(shared) };
};
export type Owners = Awaited<ReturnType<typeof ownersIn>>;

/** An author's Evolu app over their database, on the platform that keeps it, their owners given; ended by `await using`. */
export const appAt = async (
  tables: AnyTables,
  author: Agent,
  { appOwner, group }: Owners,
  deps: EvoluDeps,
) => {
  // Ended in the reverse of this, and so when making the app fails partway.
  await using opening = new AsyncDisposableStack();
  const run = createRun(deps);
  opening.defer(() => {
    run[Symbol.dispose]();
  });
  // The author's own owner stays on this machine: only the group syncs.
  const created = await run.ok(
    createEvolu(tables, {
      appName: AppName.orThrow(`${APP_PREFIX}-${author}`),
      appOwner,
      transports: [],
    }),
  );
  const evolu = opening.use(created);
  const opened = opening.move();
  return { evolu, deps, group, [Symbol.asyncDispose]: () => opened.disposeAsync() };
};

/** An author's Evolu app over their own database in the store's folder, there already: `madeWhole` makes it. */
export const appIn = async (tables: AnyTables, folder: EvoluFolder, author: Agent) => {
  const owners = await ownersIn(folder, author);
  return appAt(tables, author, owners, nodeEvoluDeps(folder, author));
};
