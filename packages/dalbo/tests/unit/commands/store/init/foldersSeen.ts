import type { FolderSeen } from "#tests/helpers/storeConfigs.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";

const REPO = FAKE_REPO;

const fakeWith = (seen: FolderSeen, more: FakeOptions): ReturnType<typeof fakeContext> =>
  fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: "cl-vk7", seen, ...more });

const fakeOn = (seen: FolderSeen): ReturnType<typeof fakeContext> => fakeWith(seen, {});

/** The repo's name, written by `init` (slice-003a2a, G7). */
const NAMED = /^dalbo: repo named dalbo-mono-repo: [\w-]{8} to (?:sqlite|evolu|sqlite and evolu)$/u;

export { FOLDER, REPO, fakeWith, fakeOn, NAMED };
