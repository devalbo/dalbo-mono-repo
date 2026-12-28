import {
  createMessageChannel,
  createSharedWorker,
  type MessagePort,
  type SharedWorkerSelf,
} from "@evolu/common";
import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { untilStopped } from "#src/node/untilStopped.ts";

/** What a stopped platform is still sent (slice-033d2, Design 5), by Evolu's own workers in this process. */

type Self = SharedWorkerSelf<ShownWords, ShownWords>;

/** A worker that keeps what it hears, and answers each. */
const hearing = (stopping: AbortController) => {
  const heard = new Set<ShownWords>();
  const worker = createSharedWorker<ShownWords, ShownWords>((given: Self) => {
    const self = untilStopped(given, stopping.signal);
    self.onConnect = (port) => {
      port.onMessage = (words) => {
        heard.add(words);
        port.postMessage(shownWords(`${words}, heard`));
      };
    };
  });
  onTestFinished(() => {
    worker[Symbol.dispose]();
  });
  return { heard, port: worker.port };
};

/** Till what's been sent is delivered: another channel's word, sent after it. */
const delivered = () => {
  const { promise, resolve } = Promise.withResolvers<ShownWords>();
  const channel = createMessageChannel<ShownWords, ShownWords>();
  onTestFinished(() => {
    channel[Symbol.dispose]();
  });
  channel.port2.onMessage = resolve;
  channel.port1.postMessage(shownWords("after"));
  return promise;
};

describe("a platform's worker", () => {
  it("hears and answers, till it's stopped", async () => {
    // Arrange
    const { port } = hearing(new AbortController());
    const { promise, resolve } = Promise.withResolvers<ShownWords>();
    port.onMessage = resolve;

    // Act
    port.postMessage(shownWords("one"));

    // Assert
    await expect(promise).resolves.toBe("one, heard");
  });

  it("isn't given what was sent before it stopped, and comes after", async () => {
    // Arrange
    const stopping = new AbortController();
    const { heard, port } = hearing(stopping);

    // Act
    port.postMessage(shownWords("sent before"));
    stopping.abort();
    await delivered();

    // Assert
    expect([...heard]).toStrictEqual([]);
  });
});

describe("what stands in for the worker's own", () => {
  it("gives back what's listening, and disposes of each part", () => {
    // Arrange
    const heard = vi.fn<(words: ShownWords) => void>();
    const disposed = vi.fn<() => void>();
    const { port1, port2 } = createMessageChannel<ShownWords, ShownWords>();
    const given: Self = { onConnect: null, [Symbol.dispose]: disposed };
    const self = untilStopped(given, new AbortController().signal);
    const listening = new Set<MessagePort<ShownWords, ShownWords>["onMessage"]>();

    // Act
    self.onConnect = (port) => {
      port.onMessage = heard;
      listening.add(port.onMessage);
      port[Symbol.dispose]();
    };
    self.onConnect(port1);
    self[Symbol.dispose]();
    port2[Symbol.dispose]();

    // Assert
    expect([...listening]).toStrictEqual([expect.any(Function)]);
    expect(self.onConnect).toBe(given.onConnect);
    expect(disposed).toHaveBeenCalledTimes(1);
  });
});
