# Work log

Append-only. Newest entries at the bottom.

---

## [2026-12-18] setup | docs/ wiki scaffolded

- Categories: concepts - architecture - subsystems - decisions - reference - operations - history
- Baseline commit: `2f1c8fa`
- Created: `docs/{CLAUDE,index,log}.md`, `raw/`, 4 `.claude/commands/docs-*`,
  and `.claude/scripts/docs-lint.py`

<!-- TODO: after filling in the content, record what was done here.
     If you split an existing document, which file became which page;
     if you wrote from the code, what range you covered. -->
- 2026-12-18: بدأ الويكي في وضع grow؛ أُضيفت [[browser-permissions]].
- 2026-12-19: أُضيفت [[element-resolver]] بعد تصحيح تصنيف `Unknown ref` في 613a73c.

## 2026-12-19 docs-sync
- browser-permissions: fixed shifted page-model.ts citations, verified at 614bf69.
- element-resolver: fixed shifted waits.ts citation, verified at 614bf69.
- Added frontmatter to seven older pages (ego-browser-skill-command, local-runtime-development, native-bindings-api and the four native-*-requirement pages). native-permission-grant-requirement verified at 614bf69; the other six still need a review against their sources.
- 2026-12-19: reviewed ego-browser-skill-command, local-runtime-development, native-bindings-api and the dialog, snapshot and SDK-lifecycle requirement pages against the code commits since their last edit; prose still holds, verified at a3c6641.
- 2026-12-19: ego-browser-skill-command now notes that a platform marker may name several platforms.
- 2026-12-19: browser-permissions verified at ba61a33; its only source change was the verified_at line of native-permission-grant-requirement.
