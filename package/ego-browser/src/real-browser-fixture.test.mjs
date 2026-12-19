import test from "node:test";
import assert from "node:assert/strict";
import { get } from "node:http";

import {
  closeFixtureServer,
  startFixtureServer,
} from "../scripts/real-browser-e2e/fixture.mjs";

test("the real-browser fixture uses a non-recursive cross-site iframe", async () => {
  const fixture = await startFixtureServer("fixture contract test");
  try {
    const homeHtml = await fetch(fixture.baseUrl).then((response) =>
      response.text(),
    );
    const iframeSrc = homeHtml.match(
      /<iframe id="fixture-frame" src="([^"]+)"/,
    )?.[1];

    assert.ok(iframeSrc, "the home fixture exposes its iframe URL");
    assert.notEqual(
      new URL(iframeSrc).hostname,
      new URL(fixture.baseUrl).hostname,
      "the iframe must be cross-site so Chromium exposes an OOPIF target",
    );

    const frameHtml = await fetchViaLoopback(iframeSrc);
    assert.match(frameHtml, /id="iframe-marker"/);
    assert.match(frameHtml, /id="iframe-action"/);
    assert.match(frameHtml, /id="iframe-field"/);
    assert.doesNotMatch(
      frameHtml,
      /id="fixture-frame"/,
      "the frame fixture must not recursively embed itself",
    );
  } finally {
    await closeFixtureServer(fixture.server);
  }
});

// `*.localhost` names resolve to loopback inside Chromium, but not through
// every system resolver (some Linux containers and CI images return
// ENOTFOUND). Connect to 127.0.0.1 and keep the original Host header, which
// is what the browser sends.
function fetchViaLoopback(url) {
  const target = new URL(url);
  return new Promise((resolve, reject) => {
    const request = get(
      {
        host: "127.0.0.1",
        port: target.port,
        path: `${target.pathname}${target.search}`,
        headers: { host: target.host },
      },
      (response) => {
        let body = "";
        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => resolve(body));
        response.on("error", reject);
      },
    );
    request.on("error", reject);
  });
}
