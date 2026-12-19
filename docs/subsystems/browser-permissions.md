---
title: أذونات المتصفح والمايك
type: subsystem
created: 2026-12-18
updated: 2026-12-19
sources:
  - code: package/ego-browser/src/page-model.ts
  - code: package/ego-browser/src/ego-errors.ts
  - code: package/ego-browser/src/public-api-schema.ts
  - code: docs/native-permission-grant-requirement.md
verified_at: 0b4594b
---

# أذونات المتصفح والمايك

عندما تطلب صفحة إذناً (المايك، الكاميرا، الموقع...) يعرض متصفح ego lite نافذة
الإذن **وينقل التحكم في مساحة المهمة إلى المستخدم**. بعدها يفشل أي أمر من الوكيل
برمز `EGO_TASK_SPACE_USER_IN_CONTROL`، وحقل `error` فيه مفتاح السبب مثل
`microphone`. يحوّل الـ SDK هذا المفتاح إلى رسالة "انتظر المستخدم ثم
`takeOverTaskSpace(name)`" في `package/ego-browser/src/ego-errors.ts:78` و
`package/ego-browser/src/ego-errors.ts:109`.

## منح المايك مسبقاً: `page.grantMicrophone()`

حل مؤقت في `package/ego-browser/src/page-model.ts:2646`. يقرأ عنوان الصفحة الحالية
ويستخرج منه الـ origin، ثم يقرأ سياق المتصفح (`browserContextId`) عبر
`Target.getTargetInfo`، ثم يرسل `Browser.grantPermissions` مع `audioCapture` لهذا
الـ origin في هذا السياق فقط. مسجّل في القائمة العامة في
`package/ego-browser/src/public-api-schema.ts:388`.

الحل الدائم مطلوب من فريق المتصفح: سياسة أذونات لكل مساحة مهمة، موصوفة في
`docs/native-permission-grant-requirement.md`. عندما يضيفها المتصفح تُحذف هذه
الدالة (عليها تعليق Stopgap في `package/ego-browser/src/page-model.ts:2643`).

> ⚠️ يجب مناداة `grantMicrophone()` **بعد** `goto()` و**قبل** أن تطلب الصفحة المايك.
> الإذن يخص الـ origin الحالي فقط؛ الانتقال إلى موقع آخر يحتاج مناداة جديدة.

> ⚠️ لا تحذف شرط `browserContextId`. بدونه يذهب الإذن إلى السياق الافتراضي للمتصفح،
> وهو أوسع من الصفحة وقد لا يكون سياقها. الدالة ترمي خطأً بدل ذلك.

> ⚠️ لم تُجرَّب على متصفح ego lite حقيقي عند كتابتها، ولا يُعرف إن كان جسر CDP
> يقبل `Browser.grantPermissions`. إن رفضه تظهر رسالة تبدأ بـ
> `page.grantMicrophone failed`.

> ⚠️ أي واجهة عامة جديدة تمر عبر `public-api-schema.ts` ويجب تحديث
> `package/ego-browser/skill-body/SKILL.md` معها، وإلا لن يعرفها `help()` أو الوكلاء.
