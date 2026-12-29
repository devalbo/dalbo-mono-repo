import { relative } from "node:path";
import { branchNameSchema, type FilePath, filePathSchema } from "dalbo-facts";
import type { ContextVersions, Files, Itself, Landed } from "#src/adapters/ports.ts";
import { OWN_FOLDERS, type OwnFolder } from "./ownFolders.ts";

/**
 * Whether dalbo at a folder is released (slice-003a2c, Design 4; choice 7). Asked of dalbo's own checkout, not the repo it's run on: its
 * `package.json` not kept there is a package installed, in someone else's checkout or none, so released. Its commit on the
 * first-parent line of `main`, what landed, and nothing uncommitted in any of `OWN_FOLDERS`, a new file included (slice-031b). No
 * `main`, not landed.
 */

type Asks = Pick<ContextVersions, "workingFolder" | "history">;

const MAIN = branchNameSchema.parse("main");
const manifestOf = (folder: ReturnType<typeof relative>) =>
  filePathSchema.parse(folder === "" ? "package.json" : `${folder}/package.json`);

/**
 * The first of dalbo's folders that isn't all committed. One that isn't there has no changes to say, so its package.json has to be one
 * that's kept: a name put wrong is never released.
 */
const firstChanged = async ({ workingFolder }: Asks, top: FilePath): Promise<OwnFolder | null> => {
  const within = OWN_FOLDERS.map((own) => filePathSchema.parse(own));
  const [changed, kept] = await Promise.all([
    workingFolder.changed(top, { within, but: [], ignoredToo: false }),
    Promise.all(OWN_FOLDERS.map((own) => workingFolder.keeps(top, manifestOf(own)))),
  ]);
  const isChanged = (own: OwnFolder) => changed.some((path) => path.startsWith(`${own}/`));
  return OWN_FOLDERS.find((own, at) => kept[at] !== true || isChanged(own)) ?? null;
};

export const landedBy =
  (asks: Asks, { realPath }: Pick<Files, "realPath">): Itself["landed"] =>
  async (folder): Promise<Landed> => {
    const { workingFolder, history } = asks;
    const top = await workingFolder.top(folder);
    if (top === null) return { is: "not-a-checkout" };
    // With no link in it, as the top is given.
    const real = await realPath(folder);
    const isKept = await workingFolder.keeps(top, manifestOf(relative(top, real)));
    if (!isKept) return { is: "not-a-checkout" };
    const at = await workingFolder.at(top);
    const isOnMain = await history.beenAt(top, MAIN, at);
    if (!isOnMain) return { is: "not-landed", why: "commit" };
    const changed = await firstChanged(asks, top);
    return changed === null
      ? { is: "landed" }
      : { is: "not-landed", why: "changes", folder: changed };
  };
