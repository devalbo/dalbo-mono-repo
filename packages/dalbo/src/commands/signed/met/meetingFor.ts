import type { OpenedStore } from "#src/adapters/folderPorts.ts";
import type { Context } from "#src/adapters/ports.ts";
import { type CommandResult, succeeded } from "#src/commands/result.ts";
import { type CommandStore, commandStoreOf } from "#src/commands/signed/commandStore.ts";
import type { Opening, Writer } from "#src/commands/storeAccess.ts";
import type { MeetingWriter } from "./finishedBefore.ts";
import { meetingsNone } from "./meetings.ts";
import { metSaid } from "./metSaid.ts";

/** A command's store opened, what it meets of stopped writes gathered while the command has it, and said before it's closed (slice-062g, Design 9). */

interface Meeting<T> {
  readonly open: Opening<OpenedStore>;
  readonly during: (opened: OpenedStore, writer: Writer) => Promise<CommandResult<T>>;
}

export const meetingFor = <T>(
  ctx: Context,
  body: (store: CommandStore, writer: MeetingWriter) => Promise<CommandResult<T>>,
): Meeting<T> => {
  const meetings = meetingsNone();
  return {
    open: async (judged, choice) => {
      const opened = await ctx.facts.open(judged, { ...choice, met: meetings.add });
      return succeeded(opened);
    },
    during: async (opened, writer) => {
      const store = commandStoreOf(ctx, opened);
      try {
        return await body(store, { ...writer, meetings });
      } finally {
        await metSaid(ctx, store, { all: meetings.all(), me: writer.me });
      }
    },
  };
};
