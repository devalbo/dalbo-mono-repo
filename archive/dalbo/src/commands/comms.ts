import type { Context } from "../adapters/ports.ts";
import type { Stored } from "../facts/schema.ts";
import { byId, newestFirst, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

/** A message with who has acknowledged it, and whether the reader has. */
export interface MessageView {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly slice: string | null;
  readonly replyTo: string | null;
  readonly body: string;
  readonly at: string;
  /** Each ack: who, when, and their note. */
  readonly acks: readonly {
    readonly by: string;
    readonly at: string;
    readonly note: string | null;
  }[];
}

/** The facts the comms commands read. */
export interface CommsFacts {
  readonly message: readonly Stored<"message">[];
  readonly ack: readonly Stored<"ack">[];
}

/** Each message with its acks, oldest first, as a conversation reads. */
export const viewMessages = (facts: CommsFacts): readonly MessageView[] =>
  facts.message
    .toSorted((a, b) => newestFirst(b, a))
    .map(({ id, from, to, slice, replyTo, body, at }) => ({
      id,
      from,
      to,
      slice,
      replyTo,
      body,
      at,
      acks: facts.ack
        .filter((ack) => ack.message === id)
        .toSorted((a, b) => newestFirst(b, a))
        .map((ack) => ({ by: ack.by, at: ack.at, note: ack.note })),
    }));

const readComms = (ctx: Context, from: string, args: StoreArgs) =>
  withStore(ctx, from, args, async (store) => ({
    message: await store.list("message"),
    ack: await store.list("ack"),
  }));

/** `--author`, which reading your own messages needs as much as writing them does. */
const reader = (args: StoreArgs): CommandResult<string> =>
  args.author === undefined
    ? failed("AUTHOR_REQUIRED", "name yourself with --author: comms reads and writes as you")
    : succeeded(args.author);

/** What `dalbo comms send` is given. */
export interface Sending {
  readonly to?: string;
  readonly body?: string;
  readonly slice?: string;
  /** The message this answers: its id, or the start of it. */
  readonly replyTo?: string;
}

/** `dalbo comms send`: a message to an agent, or to `all`, perhaps a reply. */
export const send = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  sending: Sending,
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ me, at, store }) => {
    const answered =
      sending.replyTo === undefined
        ? succeeded(null)
        : byId(await store.list("message"), sending.replyTo, "message");
    return answered.success
      ? succeeded({
          type: "message",
          from: me,
          to: sending.to,
          slice: sending.slice ?? null,
          replyTo: answered.data?.id ?? null,
          body: sending.body,
          at,
        })
      : answered;
  });

/** `dalbo comms ack`: the reader has the message, with a note if they give one. */
export const ack = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: { readonly message?: string; readonly note?: string },
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ me, at, store }) => {
    const found = byId(await store.list("message"), given.message ?? "", "message");
    return found.success
      ? succeeded({ type: "ack", message: found.data.id, by: me, note: given.note ?? null, at })
      : found;
  });

/** The messages to `me` (or to all) from others; only those `me` hasn't acked, unless `all`. */
export const inboxOf = (
  messages: readonly MessageView[],
  me: string,
  all = false,
): readonly MessageView[] =>
  messages.filter(
    (message) =>
      (message.to === me || message.to === "all") &&
      message.from !== me &&
      (all || !message.acks.some((each) => each.by === me)),
  );

/** `dalbo comms inbox [--all]`: messages waiting for you to ack them; or every one to you. */
export const inbox = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  all: boolean,
): Promise<CommandResult<readonly MessageView[]>> => {
  const me = reader(args);
  if (!me.success) {
    return me;
  }
  const facts = await readComms(ctx, from, args);
  return facts.success ? succeeded(inboxOf(viewMessages(facts.data), me.data, all)) : facts;
};

/** `dalbo comms sent`: your messages and who has acked each. */
export const sent = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
): Promise<CommandResult<readonly MessageView[]>> => {
  const me = reader(args);
  if (!me.success) {
    return me;
  }
  const facts = await readComms(ctx, from, args);
  return facts.success
    ? succeeded(viewMessages(facts.data).filter((message) => message.from === me.data))
    : facts;
};

/** The thread a message is in: its first message and every reply under it, oldest first. */
export const threadOf = (
  messages: readonly MessageView[],
  start: MessageView,
): readonly MessageView[] => {
  const byIds = new Map(messages.map((message) => [message.id, message]));
  let root = start;
  const seen = new Set([root.id]);
  for (let up = byIds.get(root.replyTo ?? ""); up !== undefined && !seen.has(up.id);) {
    seen.add(up.id);
    root = up;
    up = byIds.get(root.replyTo ?? "");
  }
  const inThread = new Set([root.id]);
  for (const message of messages) {
    if (message.replyTo !== null && inThread.has(message.replyTo)) {
      inThread.add(message.id);
    }
  }
  return messages.filter((message) => inThread.has(message.id));
};

/** `dalbo comms thread <id>`: a message's whole conversation, with the acks. */
export const thread = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  id: string,
): Promise<CommandResult<readonly MessageView[]>> => {
  const facts = await readComms(ctx, from, args);
  if (!facts.success) {
    return facts;
  }
  const messages = viewMessages(facts.data);
  const found = byId(messages, id, "message");
  return found.success ? succeeded(threadOf(messages, found.data)) : found;
};

/** How `dalbo comms wait` waits: up to `timeoutMs`, looking every `everyMs`. */
export interface Waiting {
  readonly timeoutMs: number;
  readonly everyMs: number;
}

/** What a wait found: the messages waiting, none if it timed out. */
export interface Waited {
  readonly messages: readonly MessageView[];
  readonly waitedMs: number;
}

/**
 * `dalbo comms wait`: blocks until a message waits in your inbox, or the time runs out. It looks at
 * the store, sleeps, and looks again; each look opens the store afresh, so an Evolu store syncs.
 */
export const waitForMessages = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  waiting: Waiting,
): Promise<CommandResult<Waited>> => {
  const began = ctx.now();
  for (;;) {
    const found = await inbox(ctx, from, args, false);
    const waitedMs = ctx.now() - began;
    if (!found.success || found.data.length > 0 || waitedMs >= waiting.timeoutMs) {
      return found.success ? succeeded({ messages: found.data, waitedMs }) : found;
    }
    await ctx.sleep(Math.min(waiting.everyMs, waiting.timeoutMs - waitedMs));
  }
};

/** Seconds as given, or the fallback when not given. */
const seconds = (text: string | undefined, fallback: number): number =>
  text === undefined ? fallback : Number(text);

/** `--timeout` and `--every`, in seconds, as a wait: ten minutes, looking every five seconds, unless given. */
export const waitingOf = (timeout?: string, every?: string): CommandResult<Waiting> => {
  const timeoutS = seconds(timeout, 600);
  const everyS = seconds(every, 5);
  return Number.isFinite(timeoutS) && timeoutS >= 0 && Number.isFinite(everyS) && everyS > 0
    ? succeeded({ timeoutMs: timeoutS * 1000, everyMs: everyS * 1000 })
    : failed(
        "TIMEOUT_INVALID",
        `--timeout ${String(timeout)} --every ${String(every)}: seconds, and --every above 0`,
      );
};
