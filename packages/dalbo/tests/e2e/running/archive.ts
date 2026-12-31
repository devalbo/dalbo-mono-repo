import { createHash } from "node:crypto";
import { once } from "node:events";
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { counted } from "dalbo-brands";
import { z } from "zod";
import { addedTo } from "./computer.ts";
import { type Copied, copiedSchema } from "./page.ts";

/**
 * GitHub gives pnpm an archive of a commit and no git (slice-078; slice-002e1's Design 8). Here that archive is git's own, sent from this computer, and
 * the lockfile's entry for dalbo is written as pnpm writes it for GitHub.
 */

const PACKAGE = "/packages/dalbo";
const addressSchema = z.object({ port: counted("a port", z.int()) });

/** `archive` sent to whoever asks for `path`, for as long as the test runs. */
const sent = async (archive: FilePath, path: Copied): Promise<Copied> => {
  const server = createServer((asked, answer) => {
    const isIt = asked.url === path;
    answer.writeHead(isIt ? 200 : 404, { "content-type": "application/x-gzip" });
    answer.end(isIt ? readFileSync(archive) : "");
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  server.unref();
  const { port } = addressSchema.parse(server.address());
  return copiedSchema.parse(`http://127.0.0.1:${port}${path}`);
};

const FROM_GIT =
  /resolution: \{commit: [0-9a-f]{40}, path: \/packages\/dalbo, repo: [^,]+, type: git\}/gu;
const NAMED = /git\+file:\/\/\S+?#[0-9a-f]{40}&path:\/packages\/dalbo/gu;

/** `project`'s dalbo, installed by a git address, made one that comes as `archive`, and allowed to be built. */
export const comesAsArchive = async (
  project: FilePath,
  archive: FilePath,
  path: Copied,
): Promise<void> => {
  const lockfile = join(project, "pnpm-lock.yaml");
  const text = readFileSync(lockfile, "utf8");
  if ([...text.matchAll(FROM_GIT)].length !== 1)
    throw new Error("the lockfile has no entry for a dalbo that's from git, as pnpm writes one");
  const address = await sent(archive, path);
  const sum = createHash("sha512").update(readFileSync(archive)).digest("base64");
  const entry = `resolution: {gitHosted: true, integrity: sha512-${sum}, path: ${PACKAGE}, tarball: ${address}}`;
  const named = `${address}#path:${PACKAGE}`;
  writeFileSync(
    lockfile,
    text.replaceAll(FROM_GIT, () => entry).replaceAll(NAMED, () => named),
  );
  const allowed = copiedSchema.parse(`  "dalbo@${named}": true`);
  addedTo(filePathSchema.parse(join(project, "pnpm-workspace.yaml")), allowed);
};
