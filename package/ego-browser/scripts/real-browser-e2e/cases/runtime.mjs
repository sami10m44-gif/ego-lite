export function runtimeCase() {
  return `
    await switchTaskSpace(taskName);
    await resetHome();

    const waitedAt = Date.now();
    await wait(0.1);
    assert(Date.now() - waitedAt >= 50, "wait pauses for a measurable duration");
    assert(
      await waitForElement("#delayed", { timeout: 3, visible: true }),
      "waitForElement observes delayed visible element"
    );
    assertEqual(
      await waitForElement("#does-not-exist", { timeout: 0.2 }),
      false,
      "waitForElement returns false for missing elements"
    );
    assertEqual(
      await waitForElement("#never-visible", { timeout: 0.4, visible: true }),
      false,
      "waitForElement visible:true rejects hidden elements"
    );

    await cdp("Network.enable");
    await js(
      "window.__slowText = '';" +
        "fetch('/api/slow?ms=300&case=network-idle-' + Date.now())" +
        ".then((response) => response.text())" +
        ".then((text) => { window.__slowText = text; });" +
        "return true;"
    );
    assert(
      await waitForNetworkIdle({ timeout: 5, idleMs: 100 }),
      "waitForNetworkIdle waits for an in-flight slow fetch"
    );
    assertEqual(await js("return window.__slowText"), "slow fixture", "waitForNetworkIdle leaves the slow fetch complete");

    const evalResult = await cdp("Runtime.evaluate", {
      expression: "document.title",
      returnByValue: true,
    });
    assertEqual(evalResult.result.value, "ego-lite helper e2e", "cdp evaluates in page");

    await assertRejects(
      () => cdp("EgoBrowser.MissingMethodForE2E"),
      "EgoBrowser.MissingMethodForE2E",
      "cdp reports unsupported methods"
    );

    const title = await js("return document.title");
    assertEqual(title, "ego-lite helper e2e", "js returns evaluated value");

    const wrappedReturn = await js("const title = document.title; return title;");
    assertEqual(wrappedReturn, "ego-lite helper e2e", "js wraps top-level return statements");

    const arithmetic = await js("1 + 2");
    assertEqual(arithmetic, 3, "js evaluates expression values");

    const titleFromFunction = await js(() => document.title);
    assertEqual(titleFromFunction, "ego-lite helper e2e", "js supports function input");

    await assertRejects(
      () => js("throw new Error('js boom')"),
      "js boom",
      "js reports page exceptions"
    );

    const helpText = help("legacy", "click", "fillInput");
    assertIncludes(helpText, "click", "help returns helper documentation");
    assertIncludes(helpText, "fillInput", "help returns multiple helper docs");

    const unknownHelp = help("missingHelperForE2E");
    assertIncludes(unknownHelp, "Unknown helper", "help reports unknown helpers");
  `;
}
