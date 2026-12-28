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

/**
 * The secret in `file`. One left empty, or cut short, by an older dalbo stopped as it made it is an
 * error naming the file, never written over: a database may be locked by the secret that's gone.
 */
const secretIn = async (file: FilePath): Promise<OwnerSecret> => {
  const secret = OwnerSecret.fromUnknown(
    new Uint8Array(Buffer.from(await readFile(file, "utf8"), "base64url")),
  );
  if (!secret.ok) {
    throw new Error(
      `${file} holds no whole secret: an older dalbo was stopped as it made it, and it can't be made again, since a database may be locked by it`,
    );
  }
  return secret.value;
};

/** The author's own owner, and the machine's group, from their secrets in the store's folder. */
export const ownersIn = async (folder: EvoluFolder, author: Agent) => {
  const files = secretFilesOf(folder, author);
  return {
    appOwner: createAppOwner(await secretIn(files.own)),
    group: createSharedOwner(await secretIn(files.group)),
  };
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
  const evolu = opening.use(
    await run.ok(
      createEvolu(tables, {
        appName: AppName.orThrow(`${APP_PREFIX}-${author}`),
        appOwner,
        transports: [],
      }),
    ),
  );
  const opened = opening.move();
  return { evolu, deps, group, [Symbol.asyncDispose]: () => opened.disposeAsync() };
};

/** An author's Evolu app over their own database in the store's folder, there already: `madeWhole` makes it. */
export const appIn = async (tables: AnyTables, folder: EvoluFolder, author: Agent) =>
  appAt(tables, author, await ownersIn(folder, author), nodeEvoluDeps(folder, author));
