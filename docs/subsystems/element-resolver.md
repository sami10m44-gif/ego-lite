---
title: حلّ الأهداف وتصنيف أخطائه
type: subsystem
created: 2026-12-19
updated: 2026-12-19
sources:
  - code: package/ego-browser/src/element-resolver.ts
  - code: package/ego-browser/src/page-model.ts
  - code: package/ego-browser/src/driver/waits.ts
  - code: package/ego-browser/src/driver/page-waits.ts
  - code: package/ego-browser/src/ref-state.ts
  - code: package/ego-browser/src/driver/waits.test.mjs
verified_at: 0b4594b
---

# حلّ الأهداف وتصنيف أخطائه

`package/ego-browser/src/element-resolver.ts` يحوّل كل شكل من أشكال الهدف إلى
عنصر في الصفحة: مراجع `@N`، و`loc=css:` و`loc=role:` و`loc=href:`، و`xpath=`،
وCSS الخام. الدوال العامة:

- `resolveElementCenter` (`package/ego-browser/src/element-resolver.ts:49`): نقطة المنتصف للنقر.
- `resolveElementObjectId` (`package/ego-browser/src/element-resolver.ts:140`): مقبض `objectId` لتنفيذ JS على العنصر.
- `resolveElementBackendNode` (`package/ego-browser/src/element-resolver.ts:273`): `backendNodeId`.
- `inspectSelectorState` (`package/ego-browser/src/element-resolver.ts:355`): حالة الهدف لحلقات الانتظار.

## نوع الخطأ: `transient` أو `permanent`

كل فشل يُرمى كـ `ElementResolutionError` (`package/ego-browser/src/element-resolver.ts:29`) بحقل `kind`.
حلقات الانتظار تعتمد عليه وحده:

- v1: `waitForElement` تعيد المحاولة كل 300ms على `transient`، وعلى أخطاء الإطار
  وسياق التنفيذ التي يسببها انتقال الصفحة، وترمي فوراً غير ذلك
  (`isRetryableWaitError` في `package/ego-browser/src/driver/waits.ts:117`).
  وتعيد `false` عند المهلة حتى لو كان استدعاء CDP ما زال جارياً، وتحرر المقبض
  الذي يصل متأخراً.

- v2: `isTransientElementError` (`package/ego-browser/src/driver/page-waits.ts:21`)، ومنها
  `isRetryableElementStateError` و`isRetryableResolutionError` في `package/ego-browser/src/page-model.ts`.

> ⚠️ مؤقت المهلة في `beforeDeadline` (`package/ego-browser/src/driver/waits.ts`) يستعمل
> `setTimeout` و`clearTimeout` مباشرة، لا `state.sleep`. لا تعده إلى `state.sleep`:
> مؤقت لا يُلغى يبقي العملية حية حتى المهلة بعد انتهاء الانتظار، واستبدال
> `state.sleep` بدالة فورية في الاختبارات كان يجعل المهلة تفوز فوراً.

القاعدة: `transient` = قد يصح بالانتظار (العنصر لم يظهر بعد، بلا box model،
`nth` أكبر من عدد النتائج). `permanent` = الانتظار لن يغيّره (محدد غير صالح،
مرجع قديم أو مجهول، أكثر من تطابق واحد).

> ⚠️ لا تصنّف خطأً `transient` ثم تستثنه في المستدعي بمطابقة نص الرسالة. كان
> `Unknown ref` كذلك، وكان `package/ego-browser/src/page-model.ts` يستثنيه بـ `startsWith("Unknown ref:")`؛
> أي تغيير في الصياغة كان سيجعل الانتظار يدور حتى المهلة. صُحّح في 613a73c.
> اختر النوع الصادق عند الرمي.

> ⚠️ `Unknown ref` الآن `permanent` (`package/ego-browser/src/element-resolver.ts:60` و`package/ego-browser/src/element-resolver.ts:156`). السبب أن v1
> لا يعيد بناء خريطة المراجع إلا وهي فارغة (`package/ego-browser/src/ref-state.ts:16`)، فالمرجع الغائب عن
> خريطة غير فارغة لن يظهر بالانتظار. نتيجة ذلك أن `waitForElement("@e99")` في v1
> ترمي فوراً بدل أن تعيد `false` بعد المهلة.

> ⚠️ عدد التطابقات يحدد النوع: 0 `transient` وأكثر من 1 `permanent`
> (`matchCountKind` في `package/ego-browser/src/element-resolver.ts:43`، والنمط نفسه في
> `package/ego-browser/src/element-resolver.ts:2068` و`package/ego-browser/src/element-resolver.ts:2074`). التكرار يفشل فوراً حتى لو كان نسختين عابرتين
> أثناء إعادة رسم.

> ⚠️ `boxModelCenter` (`package/ego-browser/src/element-resolver.ts:2981`) ترمي `transient` عند غياب box
> model. لا تُرجع `{x:0,y:0}` بدلها: ذلك ينقر زاوية الشاشة بصمت.

## مراجع الصفحة القديمة

`staleRefError` (`package/ego-browser/src/element-resolver.ts:526`) يعطي `Stale ref: @N; take a new
snapshot`، و`exactRefError` (`package/ego-browser/src/element-resolver.ts:533`) يحوّل أخطاء CDP من نوع
"no node with given id" إليه.

مرجع مسار الاستعادة (`resolveRefObjectIdWithRecoveredFrame`،
`package/ego-browser/src/element-resolver.ts:550`) يبحث بالدور والاسم فقط، لأن العقدة الأصلية زالت.

> ⚠️ في الاستعادة، أكثر من تطابق بلا `nth` يفشل `permanent`
> (`package/ego-browser/src/element-resolver.ts:2032`) بدل اختيار الأول. لا تغيّر ذلك: الدور والاسم لا
> يميّزان التسميات المكررة، واختيار الأول ينقر عنصراً آخر بصمت.

`assertRefProvenance` (`package/ego-browser/src/element-resolver.ts:541`) يرفض مرجعاً إطاره مجهول حين
`refMap.allowFallback === false`.

## الاختبارات

`package/ego-browser/src/element-resolver.test.mjs` يستعمل `FakeCDP` ويتحقق من
`error.kind` مباشرة. أي تغيير في تصنيف خطأ يحتاج اختباراً يثبت النوع الجديد.
