import test from "node:test";
import assert from "node:assert/strict";

import { setOverrides } from "../../dist/src/state.js";
import { waitForElement } from "../../dist/src/driver/waits.js";

function withCdp(handler, t, extra = {}) {
  const calls = [];
  const restore = setOverrides({
    cdpOverride: async (method, params, sessionId) => {
      calls.push(method);
      return handler(method, params, sessionId);
    },
    ...extra,
  });
  t.after(restore);
  return calls;
}

for (const message of [
  "Execution context was destroyed.",
  "Frame with the given frameId is not found.",
]) {
  test(`waitForElement keeps polling when a navigation interrupts resolution: ${message}`, async (t) => {
    let evaluations = 0;
    withCdp(async (method) => {
      if (method === "Runtime.evaluate") {
        evaluations += 1;
        if (evaluations === 1) throw new Error(message);
        return { result: { objectId: "obj-1" } };
      }
      return {};
    }, t);
    assert.equal(await waitForElement("#x", { timeout: 5 }), true);
    assert.equal(evaluations, 2);
  });
}

test("waitForElement still fails loudly on an error waiting cannot fix", async (t) => {
  withCdp(async (method) => {
    if (method === "Runtime.evaluate") throw new Error("bridge exploded");
    return {};
  }, t);
  await assert.rejects(
    () => waitForElement("#x", { timeout: 5 }),
    /bridge exploded/,
  );
});

test("waitForElement returns false at its deadline instead of waiting on a slow call, and releases the late handle", async (t) => {
  let releaseLateHandle;
  const released = new Promise((resolve) => {
    releaseLateHandle = resolve;
  });
  const calls = withCdp(async (method, params) => {
    if (method === "Runtime.evaluate") {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { result: { objectId: "late-obj" } };
    }
    if (method === "Runtime.releaseObject") releaseLateHandle(params.objectId);
    return {};
  }, t);
  const started = Date.now();
  assert.equal(await waitForElement("#x", { timeout: 0.1 }), false);
  assert.ok(Date.now() - started < 400, "returned before the slow call");
  assert.equal(await released, "late-obj");
  assert.deepEqual(calls, ["Runtime.evaluate", "Runtime.releaseObject"]);
});
