import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../../../", import.meta.url));
const DOWNLOAD =
  /cdn\.ego\.app\/setup\/[a-z0-9/_-]+\/egolite(?:Setup)?-([A-Za-z0-9]+)\.(?:dmg|exe)/g;

test("every download link in the installer and the READMEs names the same build", async () => {
  const files = [
    "skills/ego-browser/scripts/install.sh",
    ...(await readdir(repoRoot)).filter((name) =>
      /^README(\..+)?\.md$/.test(name),
    ),
  ];
  const buildsByFile = new Map();
  for (const file of files) {
    const text = await readFile(join(repoRoot, file), "utf8");
    const builds = new Set([...text.matchAll(DOWNLOAD)].map((m) => m[1]));
    if (builds.size > 0) buildsByFile.set(file, [...builds].sort().join(","));
  }
  assert.ok(buildsByFile.size > 1, "found no download links to compare");
  assert.deepEqual(
    [...new Set(buildsByFile.values())],
    [[...buildsByFile.values()][0]],
    `download builds differ between files: ${JSON.stringify([...buildsByFile])}`,
  );
});
