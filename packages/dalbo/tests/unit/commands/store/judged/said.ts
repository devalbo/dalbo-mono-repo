import { readConfig } from "#src/facts/layout/configRead.ts";
import type { StoreSeen } from "#src/facts/layout/version.ts";
import { cli } from "#tests/helpers/cli.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO } from "#tests/helpers/fakeLayout.ts";
import { configOf, type Held } from "#tests/helpers/storeConfigs.ts";

const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";

const fakeOn = (seen: StoreSeen, more: FakeOptions): ReturnType<typeof fakeContext> =>
  fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });

const setUpAs = (stores: Held): StoreSeen["config"] =>
  readConfig(JSON.stringify(configOf(stores, FAKE_REPO)));

/** What a run left: the fake it ran on, its exit code, what it printed. */
interface Ran {
  readonly fake: ReturnType<typeof fakeContext>;
  readonly code: Awaited<ReturnType<typeof cli>>["code"];
  readonly words: ReturnType<typeof joined>;
}
const joined = ({ printed }: Awaited<ReturnType<typeof cli>>) => printed.join("\n");

const saidWith = async (seen: StoreSeen, more: FakeOptions): Promise<Ran> => {
  const fake = fakeOn(seen, more);
  const ran = await cli(fake, "slices");
  return { fake, code: ran.code, words: joined(ran) };
};

const said = (seen: StoreSeen): Promise<Ran> => saidWith(seen, {});

export { FOLDER, fakeOn, setUpAs, saidWith, said };
