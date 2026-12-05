import { describe, expect, it } from "vitest";
import {
  ack,
  inbox,
  type MessageView,
  send,
  sent,
  thread,
  threadOf,
  waitForMessages,
  waitingOf,
} from "../../../src/commands/comms.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";

const ONE = as("clanker-1");
const C7 = as("clanker-c7");

/** clanker-1 writes to c7 and to all; c7 acks the first and answers it. */
const talk = async () => {
  const fake = coordContext();
  const { ctx } = fake;
  const first = dataOf(
    await send(ctx, HERE, ONE, { to: "clanker-c7", body: "283 is yours", slice: "slice-283" }),
  );
  await send(ctx, HERE, ONE, { to: "all", body: "main moved" });
  await ack(ctx, HERE, C7, { message: first.id.slice(0, 5), note: "on it" });
  const reply = dataOf(
    await send(ctx, HERE, C7, { to: "clanker-1", body: "c7/x, an hour", replyTo: first.id }),
  );
  return { fake, ctx, first, reply };
};

describe("comms: inbox and sent", () => {
  it("shows what's to you and not yet acked; --all shows the acked too", async () => {
    const { ctx } = await talk();
    expect(dataOf(await inbox(ctx, HERE, C7, false)).map((m) => m.body)).toEqual(["main moved"]);
    expect(dataOf(await inbox(ctx, HERE, C7, true)).map((m) => m.body)).toEqual([
      "283 is yours",
      "main moved",
    ]);
    expect(dataOf(await inbox(ctx, HERE, ONE, false)).map((m) => m.body)).toEqual([
      "c7/x, an hour",
    ]);
  });

  it("shows your messages and who acked each, in the order they acked", async () => {
    const { ctx } = await talk();
    const toAll = dataOf(await inbox(ctx, HERE, C7, false))[0]?.id ?? "";
    await ack(ctx, HERE, C7, { message: toAll });
    await ack(ctx, HERE, as("clanker-c8"), { message: toAll });
    const mine = dataOf(await sent(ctx, HERE, ONE));
    expect(mine.map((m) => [m.body, m.acks.map((a) => `${a.by}: ${String(a.note)}`)])).toEqual([
      ["283 is yours", ["clanker-c7: on it"]],
      ["main moved", ["clanker-c7: null", "clanker-c8: null"]],
    ]);
  });

  it("needs to know who you are, and a store it can open", async () => {
    const { ctx } = coordContext();
    expect(await inbox(ctx, HERE, as(), false)).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(await sent(ctx, HERE, as())).toMatchObject({ error: { code: "AUTHOR_REQUIRED" } });
    expect(await inbox(ctx, "/nowhere", ONE, false)).toMatchObject({ success: false });
    expect(await sent(ctx, "/nowhere", ONE)).toMatchObject({ success: false });
  });
});

const bodies = (messages: readonly MessageView[]) => messages.map((m) => m.body);

/** A message answering another. */
const message = (id: string, replyTo: string): MessageView => ({
  id,
  from: "a",
  to: "b",
  slice: null,
  replyTo,
  body: id,
  at: id,
  acks: [],
});

describe("comms: replies, acks and threads", () => {
  it("gives a message's whole thread from any message in it", async () => {
    const { ctx, first, reply } = await talk();
    expect(bodies(dataOf(await thread(ctx, HERE, as(), reply.id)))).toEqual([
      "283 is yours",
      "c7/x, an hour",
    ]);
    expect(dataOf(await thread(ctx, HERE, as(), first.id))[1]?.replyTo).toBe(first.id);
    expect(await thread(ctx, HERE, as(), "")).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
    expect(await thread(ctx, "/nowhere", as(), first.id)).toMatchObject({ success: false });
  });

  it("refuses a reply or an ack to a message it can't find", async () => {
    const { ctx } = coordContext();
    expect(await send(ctx, HERE, ONE, { to: "x", body: "b", replyTo: "nope" })).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
    expect(await ack(ctx, HERE, ONE, {})).toMatchObject({ error: { code: "ID_NOT_FOUND" } });
  });

  it("stops at a loop of replies rather than going round it", () => {
    const looped = [message("a", "b"), message("b", "a")];
    expect(threadOf(looped, looped[0] ?? message("", "")).map((m) => m.id)).toEqual(["a", "b"]);
  });
});

describe("comms: wait", () => {
  it("hands back at once what's waiting", async () => {
    const { fake, ctx } = await talk();
    const waited = dataOf(await waitForMessages(ctx, HERE, C7, { timeoutMs: 1000, everyMs: 10 }));
    expect(waited.messages.map((m) => m.body)).toEqual(["main moved"]);
    expect(fake.slept).toEqual([]);
  });

  it("looks again after each sleep until a message comes", async () => {
    let sleeps = 0;
    const fake = coordContext({
      onSleep: async () => {
        sleeps += 1;
        if (sleeps === 2) {
          await send(fake.ctx, HERE, ONE, { to: "clanker-c7", body: "now" });
        }
      },
    });
    const waited = dataOf(
      await waitForMessages(fake.ctx, HERE, C7, { timeoutMs: 60_000, everyMs: 5000 }),
    );
    expect(waited.messages.map((m) => m.body)).toEqual(["now"]);
    expect(fake.slept).toEqual([5000, 5000]);
  });

  it("gives up when the time runs out, never sleeping past it", async () => {
    const fake = coordContext({ clock: [0, 0, 4000, 9000, 12_000] });
    const waited = dataOf(
      await waitForMessages(fake.ctx, HERE, C7, { timeoutMs: 9000, everyMs: 5000 }),
    );
    expect(waited).toEqual({ messages: [], waitedMs: 9000 });
    expect(fake.slept).toEqual([5000, 5000]);
    expect(await waitForMessages(fake.ctx, HERE, as(), { timeoutMs: 1, everyMs: 1 })).toMatchObject(
      {
        error: { code: "AUTHOR_REQUIRED" },
      },
    );
  });

  it("reads --timeout and --every in seconds", () => {
    expect(waitingOf()).toEqual({ success: true, data: { timeoutMs: 600_000, everyMs: 5000 } });
    expect(waitingOf("0", "0.5")).toEqual({ success: true, data: { timeoutMs: 0, everyMs: 500 } });
    expect(waitingOf("soon")).toMatchObject({ error: { code: "TIMEOUT_INVALID" } });
    expect(waitingOf("-1")).toMatchObject({ error: { code: "TIMEOUT_INVALID" } });
    expect(waitingOf("1", "0")).toMatchObject({ error: { code: "TIMEOUT_INVALID" } });
    expect(waitingOf("1", "x")).toMatchObject({ error: { code: "TIMEOUT_INVALID" } });
  });
});
