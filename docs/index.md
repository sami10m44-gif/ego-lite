# ego-lite -- documentation

أداة Node.js تتحكم بمتصفح ego lite عبر CDP لوكلاء الذكاء الاصطناعي.

This directory is a wiki maintained by an LLM: linked markdown pages, nothing outside the
repository. The rules are in [`CLAUDE.md`](CLAUDE.md).

## Start here

هذا الويكي بدأ صغيراً ويكبر مع العمل. ابدأ بـ `AGENTS.md` في جذر المستودع، ثم:

1. [[browser-permissions]] -- ماذا يحدث عند طلب صفحة إذناً، ومنح المايك مسبقاً

---

## concepts

<!-- TODO: pages under Domain and product concepts. Mostly survive code changes. `- [[page-name]] -- one line` -->

## architecture

<!-- TODO: pages under System structure, data model, main flows. `- [[page-name]] -- one line` -->

## subsystems

- [[browser-permissions]] -- نوافذ الأذونات وانتقال التحكم، و`page.grantMicrophone()`
- [[element-resolver]] -- حلّ المراجع والمحددات، وتصنيف أخطائه `transient`/`permanent`

## decisions

<!-- TODO: pages under Why it was decided that way (ADRs, known defects). `- [[page-name]] -- one line` -->

## reference

الوثائق التي سبقت الويكي (بلا frontmatter بعد):

- [[native-bindings-api]] -- واجهات `globalThis.ego` التي يوفرها المتصفح
- [[ego-browser-skill-command]] -- عقد أمر `ego-browser skill`
- [[local-runtime-development]] -- تطوير الـ runtime محلياً
- [[native-javascript-dialog-requirement]] -- طلب المتصفح: نوافذ JavaScript
- [[native-permission-grant-requirement]] -- طلب المتصفح: سياسة الأذونات
- [[native-sdk-lifecycle-requirement]] -- طلب المتصفح: دورة حياة الـ SDK
- [[native-snapshot-ref-requirement]] -- طلب المتصفح: مراجع اللقطات

## operations

<!-- TODO: pages under Install, deploy, checks, incident response. `- [[page-name]] -- one line` -->

## history

<!-- TODO: pages under Development history, lessons, migrated records. `- [[page-name]] -- one line` -->

---

## Using this wiki

```
/docs-sync     right after a deploy or release -- reads only what changed since verified_at
/docs-lint     integrity check (orphans, broken links, broken sources, stale, unverified)
/docs-query    ask the docs. If it is not there, the answer says so
/docs-status   commits not yet reflected, stale pages, recent work
```

Every page carries `verified_at`, the commit it was checked against. Change code, run
`/docs-sync`.
