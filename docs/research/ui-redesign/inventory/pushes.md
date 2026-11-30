# Inventory: Pushes (Devices) screen

Route `/devices` (src/client/App.tsx:40). Screen title via `useScreen("Pushes")` (DevicesPage.tsx:10), so the document title is "Pushes - GuineaPing" and focus moves to the h1 on arrival (router.tsx:205-217). The h1 itself still reads "Devices" (DevicesPage.tsx:94). The "You" tab stays highlighted for this path (App.tsx:80).
Glossary: Device = a phone or browser on which a Member allowed GuineaPing to send push notifications; avoid "subscription, endpoint, client". The glossary says "Notification" is said only where a Member turns Pushes on (CONTEXT.md, Push entry).
File keys: P = src/client/pages/DevicesPage.tsx, K = src/client/push.ts, S = public/sw.js, A = src/worker/app.ts, W = src/worker/push.ts.

## 1. What a Member can DO

1. Follow the crumb link "← You" to `/settings` (P:89-91).
2. Button "Turn on notifications here" (P:131-133). Shows only when: the browser can do push (support ok), the server key is not null, and this browser is not already a registered Device. Disabled while any action is busy or while the server key is still loading (`publicKey === undefined`). While running its label is "Turning on…". On click (P:32-58): returns at once if no key; sets busy "on", clears the message; calls `subscribe(publicKey)` (K:34-47: asks the browser's permission; reuses an existing subscription if made with the same server key, otherwise unsubscribes it and subscribes again, `userVisibleOnly: true`); then POST `/api/devices` with `{endpoint, keys, label}` where label is `deviceLabel()`; then reloads the list (GET `/api/devices?endpoint=...`); then shows the success message (2.20). Stays on the page. No confirm.
3. Button "Send test" on each device row (P:155-157). Label "Sending…" while that row's test runs. Disabled while any action is busy. POST `/api/devices/:id/test` (no body). On success: success message (2.21), then reloads the list (so "last notified" updates). On failure: error message with the server's words (2.22-2.24); on a 410 it also reloads the list (the Device is gone). Stays on the page. No confirm. The Push it sends says title "GuineaPing test", body "Notifications work on this device.", tag "test", and opens `/devices` (W:131).
4. Button "Remove" on each device row (P:158-160), class danger. Disabled while any action is busy. Asks first: confirm("Stop sending notifications to {label}?") (P:76). If cancelled, nothing happens. Then DELETE `/api/devices/:id`; if the row is "This device", also unsubscribes this browser from the push service (errors ignored); then reloads the list. No success message. Stays on the page. If the DELETE fails the error is not caught there (no message is shown; busy is cleared).
5. Nothing else on the page is clickable. There is no field, switch or chip, and no link besides items 1-4. The Push for new Openings per Clinic is not here; it is on the Clinics screen (`/clinics/all`).
6. Where the screen is reached from: the row "Pushes" with the line "Which phones and computers get them" in the You screen's list (SettingsPage.tsx:9-11); and the status link on the Clinics screen (ClinicsPage.tsx:52-64; see 5.9).
7. Service worker (S), runs outside the page. On a Push: shows a notification with the sent title (default "GuineaPing"), body (default "Open GuineaPing to see what's new."), tag if sent, icon `/art/icons/app-icon-180.png`, and the target url (S:7-23). On tapping a notification: closes it, then focuses an existing window of this app and navigates it to the url, else opens a new window (S:25-44). Only same-origin urls are honoured; anything else, or an unreadable one, opens "/". Default url when none sent: "/".
8. Server registers a browser (A:240-255): a browser already registered by another Member moves to the signed-in Member (a shared family iPad gets the Pushes of whoever turned them on last); the label is trimmed, cut at 60 characters, and falls back to "This device" when empty. Responds 201 with the Device.

## 2. What a Member can READ (exact words)

1. Crumb: "← You" (P:90). Always.
2. Heading: "Devices" (P:94), beside the "notifications" illustration (extra small; /art/scenes/notifications.webp). Always. The new design calls the screen Pushes; the current h1 and the screen title differ.
3. Intro, always: "Phones and browsers that get a notification when a new trial matches your Watches. Every Alert also stays in your Alert list, so nothing is lost if a notification is missed." (P:96-99).
4. Message line (role="status", class "error" or "success"), shows only when a message is set; cleared at the start of Turn on and Send test (not Remove). Texts in 2.20-2.26 and 3.1.
5. Section heading: "This device" (P:108). Always. Its body is one of 2.6-2.10.
6. Needs the Home Screen (iPhone, iPad, iPod, or a Mac reporting touch, and not running as a Home Screen app): a callout "On iPhone and iPad, notifications only work once GuineaPing is on your Home Screen:" then a numbered list: (1) "Tap the **Share** button in Safari." (2) "Choose **Add to Home Screen**, then **Add**." (3) "Open GuineaPing from the Home Screen and come back to this page." Bold words: Share, Add to Home Screen, Add (P:109-123).
7. Unsupported (browser lacks service worker, PushManager or Notification): "This browser can't receive notifications. You'll still see every Alert in your Alert list." (muted) (P:125).
8. No server key: "Notifications aren't set up on the server yet." (muted) (P:127). Shows when GET `/api/push/key` returns null OR the request fails (P:27).
9. Already on: "Notifications are on for this device." (P:129). Shows when the Device list holds a row marked this device.
10. Not on yet, and able to: the button "Turn on notifications here" / "Turning on…" (2.2). While the key is still loading the button shows but is disabled.
11. Order of the checks (first true wins): needs-home-screen, unsupported, no key (null), registered, else the button. So an iPhone not on the Home Screen sees only the Home Screen steps, whatever the server key or registration.
12. Section heading: "Your devices" (P:137). Always.
13. Loading: "Loading…" (muted) while the list is not loaded (P:139). It stays if the list load fails (see 3.5).
14. Empty: "None yet. Turn notifications on from each phone or computer you want them on." (muted) (P:141).
15. Each row: the device name (the label, e.g. "iPhone · Safari", "Windows · Chrome", "iPhone · Home Screen app") (P:147); the tag "This device" when that row is this browser (P:148); a small muted line "Added {ago}" followed by " · last notified {ago}" only when it has been sent to before (P:149-152). Rows are ordered oldest added first (A:226).
16. Time wording (`ago`, api.ts): "just now", "{n} minute(s) ago", "{n} hour(s) ago", "{n} day(s) ago"; singular for 1.
17. Row buttons: "Send test" ("Sending…" while running) and "Remove" (P:155-160).
18. Label rules (K:49-54): OS is one of iPhone, iPad, Android, Mac (iPad if a Mac with touch), Windows, Linux, "Device"; browser is one of Edge, Firefox, Chrome (also iOS Chrome), Safari, "Browser"; joined as "{OS} · {Browser}"; when running as a Home Screen app, "{OS} · Home Screen app". Server fallback label: "This device".
19. The Member never sees endpoints or keys (A:224 comment); the list carries only id, label, createdAt, lastSentAt, thisDevice.
20. Success after turning on: "Notifications are on for this device. Try “Send test” to check." (P:41; curly quotes).
21. Success after a test: "Test sent to {label}. It should appear within a few seconds." (P:65).
22. Error, test for an unknown or not-own device (404): "No such Device" (A:270).
23. Error, server not set up (503): "Push isn't set up on the server yet" (A:272). Error, push service refused (502): "The push service didn't accept the test. Try again in a minute." (A:276).
24. Error, device gone (410): "This device no longer accepts notifications, so it was removed. Turn them on again to re-add it." (A:275). The Device row is deleted on the server and the list reloads.
25. Errors of the server on registering (400): "That isn't a push service this app can send to" (endpoint not https on fcm.googleapis.com, updates.push.services.mozilla.com, web.push.apple.com, *.notify.windows.com, push.services.mozilla.com) and "The browser's push keys look wrong" (A:243-244). These reach the page as "Couldn't turn notifications on: {text}".
26. A non-JSON server failure reads "Request failed ({status})"; a JSON failure without an error text also reads "Request failed ({status})" (api.ts).

## 3. Every state

1. Turning on, by what the browser answers (K:34-36, P:42-54):
   - granted: goes on to subscribe and register (2.20 on success).
   - denied: "Notifications are blocked for GuineaPing in this browser. Allow them in the browser's site settings, then try again."
   - dismissed (the answer is neither granted nor denied, i.e. "default"; also when the browser never shows the question): "Notifications weren't allowed. If you didn't see a question, your browser held it back: tap the icon to the left of the web address, open Permissions or Site settings, set Notifications to Allow, then tap the button again." (Code comment: Chrome quietly holds back requests from new sites and shows only a small bell or "Notifications blocked" note.)
   - any other failure (subscribe error, POST error): "Couldn't turn notifications on: {error text}".
   Permission is asked only on a tap (K:33 comment).
2. Support states: ok, needs-home-screen, unsupported (K:3-16). needs-home-screen is tested before capability, so it wins over unsupported.
3. Server key states: loading (undefined, button disabled), null (no key, or the request failed), a key.
4. This device: registered (a row marked "This device") or not. It is known by asking the server with `?endpoint=` of the browser's current subscription; with no subscription (or unsupported) no row is marked and no query is sent. A Device registered from this browser while the browser has lost its subscription shows as an ordinary row, not "This device", and the button shows again.
5. Page load failure (GET `/api/devices` fails): the error text appears in the message line in the error style; the list stays "Loading…". The key request failing counts as "no key".
6. Device list: loading, empty, or one or more rows. Rows vary by: "This device" tag or not; "last notified" shown or not.
7. Busy states: one action at a time: turning on, one test, or one remove. While any is busy, "Turn on", every "Send test" and every "Remove" are disabled. Only the running Turn on or Send test changes its label (Remove keeps its label).
8. After Remove of this device: the browser subscription is dropped; the button "Turn on notifications here" returns (if able).
9. After Send test with 410: the row disappears after the reload; with other errors the row stays.
10. Another Member's Devices are never shown; only the signed-in Member's own (A:226-228).
11. A Device that the push service reports gone is deleted by the server and vanishes from the list on the next load (W:80, 138).

## 4. What it remembers and reads

1. Browser storage: none by this screen (no localStorage, sessionStorage or address query). The browser itself holds the notification permission and the push subscription; the service worker is registered at `/sw.js` with scope "/" (K:19) whenever `currentSubscription` or `subscribe` runs. The address is just `/devices`.
2. Reads from the server: GET `/api/devices` (with `?endpoint={encoded}` when this browser has a subscription) (P:22; A:225); GET `/api/push/key` returns `{publicKey: string|null}` (P:27; A:222).
3. Writes: POST `/api/devices` (body `{endpoint, keys, label}`); POST `/api/devices/:id/test`; DELETE `/api/devices/:id` (returns 204).
4. The list is reloaded after turn on, after a test (success or 410), and after remove; not on a timer.
5. Server: `devices` table columns id, member_id, endpoint, p256dh, auth, label, created_at, last_sent_at. "Last notified" is set after any successful Push or test, not only tests (W:81, 139).

## 5. Rules easy to miss

1. A Member can have several Devices or none; the Alert list works whether or not they have any (P:8 comment; 2.3).
2. Every Alert also stays in the Alert list, so a missed notification loses nothing (said in the intro and in 2.7).
3. Unsupported browsers are told they still see every Alert in the Alert list (2.7).
4. iPhone and iPad: notifications work only from the Home Screen; the three steps name Safari's Share button and Add to Home Screen (2.6). A Mac with touch (iPad in desktop mode) counts as Apple mobile.
5. Permission is asked only after a tap, and the "dismissed" text teaches how to allow it in site settings.
6. A subscription made with an older server key is thrown away and made again (K:39-45).
7. Shared device: registering a browser already registered moves it to the signed-in Member; the previous Member stops getting Pushes there (A:236-239).
8. Remove asks to confirm in the browser's own dialog, naming the device; it removes the server row and also the browser's subscription when it is this device.
9. The Clinics screen points here: when any Clinic's Push is on, a status line links to `/devices` saying (clinicsView.ts:55-62), in order: "Add GuineaPing to your Home Screen to get Pushes ›" (needs the Home Screen); "This browser can't get Pushes." (unsupported); "This phone blocks Pushes. See Pushes ›" (permission denied); "Turn on Pushes for this phone ›" (permission default); nothing when granted or when no Clinic Push is on. The whole line is the link.
10. The test Push is the only way on the page to confirm it works; the success message names "Send test" as the check.
11. Push content rules for what arrives on a Device (W:27-54, not on this screen): a private Watch's Push hides its subject ("New trial for your private Watch" / "Update on a trial from your private Watch", body "Open GuineaPing to see it."); more than three waiting become one: "{n} trial Alerts for you", body "Open GuineaPing to see them all.", opens `/alerts`; an ended Waiting period: "A note for you in GuineaPing", body "Open GuineaPing to read it.", opens `/alerts`; a sent trial: "{name} sent you a trial"; an Update: "Update: {title}". Every Push must show a notification or Safari drops the subscription (S:2); a garbled payload still shows "GuineaPing" / "Open GuineaPing to see what's new."
12. Vocabulary: this screen says "notifications" (the browser's word) where a Member turns Pushes on, and "Devices" for the phones and browsers; the Clinics screen and the You row say "Pushes".

## Easy to lose

1. The "needs the Home Screen" three-step callout and its exact words, and that it wins over every other state.
2. The "dismissed" message with the site-settings route, and the separate "denied" message.
3. The "Send test" button, its success words, and the 410 behaviour (device removed, list reloaded, "Turn them on again to re-add it.").
4. The confirm "Stop sending notifications to {label}?" and that removing this device also unsubscribes the browser.
5. "Every Alert also stays in your Alert list, so nothing is lost if a notification is missed." and the unsupported-browser sentence ending "You'll still see every Alert in your Alert list."
6. "Notifications aren't set up on the server yet." (also shown when the key request fails).
7. The "This device" tag, the "Added … · last notified …" line, and the device label wording ("iPhone · Home Screen app").
8. The button disabled while the server key is loading, and one action at a time (all row buttons disabled).
9. The Clinics screen status line linking here (four exact lines) and the You row "Pushes / Which phones and computers get them".
10. Service-worker behaviour: always show something, same-origin links only, focus an open window.
