import type { MessagePort, SharedWorkerSelf } from "@evolu/common";

/**
 * What a stopped platform is still sent, let go (slice-033d2, Design 5). A second store of the author whose file stopped it may have
 * asked for its database just before: that's delivered after, and Evolu throws at it from a timer, outside any call, which would end
 * the process. That store is told of the stop already, as every other of the database is (`watchingWorkers`).
 */

const portUntil = <I, O>(port: MessagePort<I, O>, stopped: AbortSignal): MessagePort<I, O> => ({
  postMessage: (message, transfer) => {
    port.postMessage(message, transfer);
  },
  get onMessage() {
    return port.onMessage;
  },
  set onMessage(heard) {
    port.onMessage = (message) => {
      if (!stopped.aborted) heard?.(message);
    };
  },
  native: port.native,
  [Symbol.dispose]: () => {
    port[Symbol.dispose]();
  },
});

/** `self`, whose ports hear nothing once it's `stopped`. */
export const untilStopped = <I, O>(
  self: SharedWorkerSelf<I, O>,
  stopped: AbortSignal,
): SharedWorkerSelf<I, O> => ({
  get onConnect() {
    return self.onConnect;
  },
  set onConnect(connected) {
    self.onConnect = (port) => {
      connected?.(portUntil(port, stopped));
    };
  },
  [Symbol.dispose]: () => {
    self[Symbol.dispose]();
  },
});
