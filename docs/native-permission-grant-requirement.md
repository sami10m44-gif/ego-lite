---
title: "Native permission grant requirement"
type: decision
created: 2026-12-18
updated: 2026-12-18
sources:
  - code: package/ego-browser/src/ego-errors.ts
  - code: package/ego-browser/src/page-model.ts
  - code: package/ego-browser/src/public-api-schema.ts
verified_at: 0b4594b
---

# Native permission grant requirement

## Today

When a page in an Agent-owned TaskSpace requests the microphone, ego lite
shows the browser permission prompt and moves control of the TaskSpace to the
user. The next binding call fails with `EGO_TASK_SPACE_USER_IN_CONTROL`, with
`error` set to `microphone` (or `pan_tilt_zoom_microphone`). The SDK maps that
key to "wait for the user, then `takeOverTaskSpace(name)`"
(`package/ego-browser/src/ego-errors.ts`). The agent cannot continue until a
person clicks Allow.

`docs/native-javascript-dialog-requirement.md` currently states that
permission prompts must keep transferring control to the user. This request
adds an opt-in exception to that rule for the microphone.

## Why the SDK should not do this

The SDK could call `Browser.grantPermissions` (or
`Browser.setPermission`) over CDP for each origin before the page asks. That:

- needs the target origin in advance, so it misses redirects, iframes and
  origins the agent did not predict, and those still hand control to the user;
- adds a CDP round trip on every navigation;
- leaves grants in the profile that the browser does not attribute to the
  agent or revoke when the task ends;
- may not be allowed through `ego.sendCDPMessage` at all, because the
  `Browser` domain acts on the whole browser and not on one Page session.

The browser already decides whether to show the prompt, so it can make the
decision in one place.

## Proposed interface

An option on the TaskSpace, set when the space is created or later:

```js
const task = await createTaskSpace("call-test", {
  permissions: { microphone: "grant" }, // "grant" | "deny" | "prompt" (default)
});
await task.setPermissions({ microphone: "grant" });
```

Native side: `ego.createTaskSpace` / a new `ego.setTaskSpacePermissions`
accept `{ microphone: "grant" | "deny" | "prompt" }`. While the space is
Agent-owned:

- `grant`: the request resolves as allowed with the default capture device,
  no prompt is shown and ownership does not change;
- `deny`: the request resolves as denied, no prompt, no ownership change;
- `prompt`: today's behavior.

Grants apply only to the TaskSpace's own tabs and end when the task finishes
or control moves to the user. The browser shows its usual recording indicator
so the user can see the microphone is live. Other permission keys can follow
the same shape later.

## SDK change once available

Add `permissions` to the `createTaskSpace` schema and a `setPermissions`
method in `public-api-schema.ts`, pass them to the binding, and document them
in `skill-body/SKILL.md`. No SDK workaround is removed, because none was added.
