import { agentSchema, noteSchema, sliceIdSchema, sliceNameSchema } from "dalbo-facts";
import type { z } from "zod";
import type { SliceAsked } from "#src/commands/sliceAdd.ts";
import type { SetAsked } from "#src/commands/sliceSet.ts";
import { fakeContext, path, workspaceFiles } from "./fakeContext.ts";

/** Who writes in these tests, and who builds. */
export const DEVALBO = agentSchema.parse("devalbo");
export const CLANKER = agentSchema.parse("clanker-d-albo-1");

/** Where the commands run: in the fake workspace. */
export const IN_REPO = path("/repo/packages/p");

export const WRITE = { author: DEVALBO, relay: null } as const;
/** `facts import`'s: a write's, and no `--root`. */
export const IMPORT_ARGS = { ...WRITE, root: null } as const;
export const READ = { author: null, relay: null } as const;
export const ALL = { state: null, owner: null } as const;

export const id = (raw: z.input<typeof sliceIdSchema>) => sliceIdSchema.parse(raw);
export const note = (raw: z.input<typeof noteSchema>) => noteSchema.parse(raw);

/** A fake workspace whose clock ticks a second a call, from 2026-12-05T23:00:00Z. */
export const workspace = (options: Parameters<typeof fakeContext>[0]) =>
  fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    clock: Array.from({ length: 50 }, (_, tick) => Date.UTC(2026, 11, 5, 23, 0, tick)),
    // A shell with DALBO_AUTHOR set, as a working one is (slice-002a2, Design 2).
    author: "devalbo",
    ...options,
  });

/** `slice add` as slice-001's was: no parent. */
export const asked = (fields: Partial<SliceAsked>): SliceAsked => ({
  parent: null,
  purpose: null,
  name: sliceNameSchema.parse("promote the minimum from the archive"),
  plan: null,
  owner: null,
  ...fields,
});

/** `slice set` with nothing but what's given. */
export const set = (fields: Partial<SetAsked> & Pick<SetAsked, "slice">): SetAsked => ({
  state: null,
  owner: null,
  note: null,
  ...fields,
});
