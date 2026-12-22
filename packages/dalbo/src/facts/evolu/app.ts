import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  AppName,
  createAppOwner,
  createEvolu,
  createRun,
  createSharedOwner,
  OwnerSecret,
} from "@evolu/common";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Agent } from "../sliceSchema.ts";
import { isNamed, STORE_FILES } from "../storeWhere.ts";
import { nodeEvoluDeps } from "./evoluNode.ts";
import type { AnyTables } from "./evoluTables.ts";

/** The Evolu store's folder: the store folder's `dalbo-db-evolu`. */
export const evoluFolderSchema = defaultBranded(
  "EvoluFolder",
  z.string().refine(isNamed(STORE_FILES.evolu), `Evolu's folder is named ${STORE_FILES.evolu}`),
).schema();
export type EvoluFolder = Inferred<typeof evoluFolderSchema>;

/** A file that keeps one secret: an author's, or the group's. */
const secretFileSchema = defaultBranded("SecretFile", z.string().min(1)).schema();
type SecretFile = Inferred<typeof secretFileSchema>;

/** What each author's Evolu app (and so their database file) is named after, with their name. */
export const APP_PREFIX = "dalbo-db";

/** A secret kept in a file only this user can read, made on first use. */
const secretIn = async (file: SecretFile): Promise<OwnerSecret> => {
  const made = randomBytes(32).toString("base64url");
  await writeFile(file, made, { mode: 0o600, flag: "wx" }).catch((error: unknown) => {
    // Another agent made it first: theirs is the one.
    if (!(error instanceof Error && "code" in error && error.code === "EEXIST")) {
      throw error;
    }
  });
  const text = await readFile(file, "utf8");
  return OwnerSecret.orThrow(new Uint8Array(Buffer.from(text, "base64url")));
};

/** The author's own owner, and the machine's group, from their secrets in the store's folder. */
const ownersIn = async (folder: EvoluFolder, author: Agent) => {
  await mkdir(join(folder, "authors"), { recursive: true });
  const appOwner = createAppOwner(
    await secretIn(secretFileSchema.parse(join(folder, "authors", `${author}.secret`))),
  );
  const group = createSharedOwner(
    await secretIn(secretFileSchema.parse(join(folder, "group.secret"))),
  );
  return { appOwner, group };
};

/** An author's Evolu app over their own database in the store's folder, and how to end it. */
export const appIn = async (tables: AnyTables, folder: EvoluFolder, author: Agent) => {
  const { appOwner, group } = await ownersIn(folder, author);
  // Evolu's Node driver opens `<name>.db` in the working directory; see evoluNode.ts.
  const previous = process.cwd();
  process.chdir(folder);
  const deps = nodeEvoluDeps();
  const run = createRun(deps);
  // The author's own owner stays on this machine: only the group syncs.
  const evolu = await run.ok(
    createEvolu(tables, {
      appName: AppName.orThrow(`${APP_PREFIX}-${author}`),
      appOwner,
      transports: [],
    }),
  );
  const end = async () => {
    await evolu[Symbol.asyncDispose]();
    run[Symbol.dispose]();
    process.chdir(previous);
  };
  return { evolu, deps, group, end };
};
