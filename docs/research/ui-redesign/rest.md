# The remaining screens (2026-11-30, second build)

The Openings side shipped this morning (`tonight.md`). The owner then said to go on with the
screens that kept their old layout. This is the build spec for them. It takes `direction.md`
sections 3.6 to 3.12 as its base and says where it cuts or differs. Where they disagree, this
file wins. `inventory/` beside this file lists everything each old screen lets a Member do or
read; a rewrite keeps every item there unless this file says it goes.

## What is in, and in what order

Four groups, each its own pull request, shipped one at a time on the owner's yes:

1. **Alerts**: the Alert list and the Alert page. The shared groundwork rides with it.
2. **Profile and Waiting period**: the Waiting period gets its own screen.
3. **Pushes**: the screen that was "Devices".
4. **Watches**: the list, a Watch, the Watch editor.

Not in this build: You and The group (as they are), the Tip jar (it stays at the foot of
Openings), Trials in Kept, and renaming the Alert mark "Interested" to "Keep". The mark's label
stays "Interested".

## Rules for every builder

The rules of `tonight.md` ("Rules for every builder") all hold: the glossary's words; a Clinic's
or a study's words never rewritten; nothing hidden silently; no verdict on whether a Member
qualifies; tokens only in CSS; 44px targets with hover, pressed and focus states; phone first, a
560px column on a wide screen; pure logic test first; strict file ownership; no commit, push or
deploy. And for this build:

- **Keep what the old screen does.** Read your group's file in `inventory/` before you write a
  line. Every item in it is kept, moved (say where) or dropped only because this spec says so. Your
  report lists anything you dropped and why.
- **New class names.** Each screen's CSS uses its own prefix (given in your brief). Do not reuse a
  class name that `src/client/styles.css` already styles above its kit block: the old rule would
  leak in. Do not edit `styles.css`.
- **The kit as built** (`src/client/kit/`, drawn on `/kit`): TopBar, Chip, StatusLine, RowLink,
  Empty, Switch, SwitchRow, ActionBar, Sheet, Async, Toast (`useToast`, `changeByPointer`),
  ChecksLine, and new today Field and Disclosure. Router (`src/client/router.tsx`): `useLocation`,
  `navigate` (`replace`, `keepFocus`), `goBack`, `withQuery`, `useScreen`, `Link`, and new today
  `useLeaveGuard`. Cache (`src/client/cache.ts`): `useData`, `setCached`, `dropCached`, `getCached`.
- **Every screen**: one `h1`; `useScreen(title)`; content in `div.screen`; loading and failure
  through `Async` (a failed load never removes the back control); every change says what happened on
  the Toast, and a failed change says why (`failureReason` in `src/client/changes.ts`); focus is
  never dropped to the body when a pressed control leaves the screen; state a Member would lose on
  Back lives in the address.
- **A back control** names where it goes: `<TopBar back={{ to, label }} />`.
- A screen under the Trials tab starts with `TrialsTabs` only on the two list screens.

## Group 1: Alerts

Files: `src/client/pages/AlertsPage.tsx`, `alerts.css` (prefix `al-`), `src/client/components/TrialRow.tsx`
with `trial-row.css` (prefix `tr-`), `src/client/unread.ts`; `src/client/pages/AlertPage.tsx`,
`alert.css` (prefix `ap-`), `src/client/components/PointsToCheck.tsx`, `src/client/components/TrialsTabs.tsx`
with `trials-tabs.css`.

### The Alert list (`/alerts`)

- Top: `TopBar` large, title "Trials". Under it `TrialsTabs` ("Alerts" with the unread number the
  tab shows, "Watches"). Then, only when Checks are late, the late-Check line (`ChecksLine`; it must
  draw nothing when Checks are not late: the "last checked" words move to the foot).
- The greeting card goes. The first row starts under the chips.
- Data: `useData<AlertListItem[]>("/api/alerts")`. `src/client/unread.ts` reads the same cache, so
  the tab's number and the list cannot disagree: `useUnread(path)` keeps its signature, counts from
  the cached list with `unreadCount`, and still reads the list again when the path changes;
  `alertsChanged()` keeps its name and now marks the cached list out of date (`dropCached`).
- Chips, one row: "All", "Interested (2)", "Not for me (1)" (the two marks shown only when either
  has any, as today), and "Nearest first" as a toggle (`aria-pressed`) shown when the view has
  distances and more than one Alert. In the address: `show=interested|not_for_me`, `near=1`, set
  with replace. Choosing a view is announced ("Showing Interested, 2 Alerts").
- The list stays newest first, as the glossary says. No "New / Earlier" grouping.
- An Alert row (`TrialRow`, one link to `/alerts/<id>`):
  - line 1, only when the Alert has an Update: "Updated 2 days ago: Now recruiting · New site near
    you: Madison (3 mi)" in 14px 700 `--accent` (the Update is the news, so it comes first);
  - the title, 16px 700, up to 2 lines, with an unread dot before it (and visually hidden
    "Unread." for a screen reader); a read row's title is 400 weight;
  - the facts on one line with an ellipsis, 14px muted: the nearest site and its miles when the
    Trial has them, then the short facts (`keyFacts`), without repeating the long explanation of a
    phase on every row (keep the phase's name; the explanation is on the Alert's page), then "4 points
    to check" when it has points;
  - a 12px muted foot: "Sent by <email>" when another Member sent it, else the Watch names (the
    first, then "+2"); then when it arrived (`ago`); then an "Interested" tag when it is marked so.
- A note (the end of a waiting period, a Watch that went) is a row with its words and, while
  unread, a 44px "OK" (named "OK, <first words of the note>"). Notes stay in the list under every
  order, "Nearest first" too, above the Alerts when that order is on. A failed OK says so.
- Under "Not for me" the list says once: "Alerts you marked Not for me. They get no Updates."
- Empty, no Alerts at all (what both Members see today): `Empty` with the bell art, title "No Alerts
  yet", then "An Alert appears here when a Watch you follow finds a new Trial." and a second line
  from what is known: "You follow 2 Watches. ClinicalTrials.gov was last checked 12 minutes ago."
  (from `/api/watches` and the Check status; "You don't follow a Watch yet." when none), and a
  button "See your Watches" (or "Make a Watch" to `/watches/new` when they follow none).
  A view with nothing in it says which: "Nothing marked Interested."
- Foot, 12px muted: "ClinicalTrials.gov last checked 12 minutes ago." (and on localhost the "Run a
  Check now" button that `ChecksLine` carries today).
- 25 rows at a time ("Show 25 more", `n=` in the address).

### An Alert (`/alerts/<id>`)

- Data: `useData<AlertItem>("/api/alerts/<id>")`; opening it posts `/api/alerts/<id>/read` once and
  then `alertsChanged()`. A failed load keeps the back control ("‹ Alerts") and offers "Try again".
- Top row: back "Alerts" (to `/alerts`), no other action. The Trial's title is the `h1`, in the
  body, 20px 800 (as the Opening page does it).
- Under the title, in this order:
  1. the Update, when there is one: "Updated 2 days ago: …" as a `status-line warn`;
  2. the facts in one wrapped line: "Recruiting now · Phase 1 (first tests of safety and dose in a
     small group) · Tests a drug · Ages 18–55 · Healthy volunteers welcome" (here the explanation of
     the phase is given in full);
  3. "Nearest site: Madison, Wisconsin, 3 miles. Also Dallas, Texas." from `trial.nearest` and the
     other sites (up to two more named, then "and 4 more"); with no nearest, "Sites: …" as today;
  4. the Clinics its listing names, each with "its own list ↗" (`TrialClinics`' words kept, the link
     said to open a new tab);
  5. a 12px muted line: "Found by the Watch “Drug studies near me”" (or "Sent by <email>") "· first
     posted November 20, 2026 · NCT07990001".
- "Points to check" as today: the study's line, then the Member's own fact, no verdict, no colour
  that implies one. If the Profile or the Past studies fail to load, the place where the facts would
  be says "Couldn't load your own facts." with "Try again", and the sentence that promises them is
  not shown.
- Then closed `Disclosure` rows, in this order, each keeping every word the old page has in it:
  "What the study says about itself" (the summary, and "Run by <sponsor>"); "Where" (every site);
  "Conditions"; "Entry criteria" (the study's own words in full, with the line that the study team
  decides who can join, and the link to its listing); "Your note" (open when a note exists: the
  textarea, its count, "Save note"; `useLeaveGuard` while it holds unsaved text); "Send to a Member"
  (the form as today, and beside it, when it applies, "This came from your Private watch. Sending
  shares the trial, not the Watch.").
- `ActionBar`: two toggles, "Interested" and "Not for me" (`aria-pressed`, each 44px), and the
  primary "ClinicalTrials.gov ↗" (named "Open NCT07990001 on ClinicalTrials.gov, opens in a new
  tab"). Marking writes through to the cached Alert and the cached list, then `alertsChanged()`.
  "Not for me" says on the Toast "Marked Not for me. This Trial gets no more Updates." with Undo;
  pressing the toggle again undoes it and says "No longer Not for me. Updates are on again."
  "Interested" says "Marked Interested." / "No longer Interested." The pressed button keeps focus
  while its request runs (do not disable the bar; mark it `aria-busy`).
- The page keeps its bottom padding clear of the bar.

## Group 2: Profile and Waiting period

Files: `src/client/pages/ProfilePage.tsx`, `profile.css` (prefix `pf-`); `src/client/pages/WaitingPage.tsx`
(new, `/waiting`), `waiting.css` (prefix `wa-`), `src/client/components/WaitingPeriods.tsx`
(reworked or emptied into the page; `WaitingLine` goes if nothing uses it); and, for links only,
`src/client/pages/SettingsPage.tsx` (the row "Profile and waiting period" becomes two rows:
"Profile" to `/profile`, "Where you live, how far you'd travel, your facts"; "Waiting period" to
`/waiting`, with its state as the second line: "Runs until December 18, 2026", "None running", or
"Add a past study to get one") and `src/client/pages/OpeningsPage.tsx` (the status line "Your
waiting period runs until … ›" goes to `/waiting`).

### Profile (`/profile`)

- `TopBar` back "You" (to `/settings`), title "Profile". One 14px line: "Only you see this. It sets
  where distances are measured from, and fills in new Watches. Everything is optional."
- The fields stay on the page, none folded, in groups under `group-head`s: "Where you are" (US ZIP
  code; how far you'd travel, with the hint "Where the distance limit on Openings starts, and what
  a new Watch is filled in with."), "About you" (year you were born, sex, height, weight, nicotine),
  "What you'd join" (healthy volunteer, conditions), "Last donation". Every field through `Field`,
  with its hint tied to it.
- Save is a sticky `ActionBar` that appears once anything has changed: "Save" (primary) and "Undo
  changes" (quiet). A problem the server finds is shown under its field, and that field takes focus;
  one it cannot place is shown in the bar. Saved says "Profile saved." on the Toast.
- After a save: write the answer to the cached `/api/profile`, and mark `/api/clinics` and
  `/api/kept` out of date (`dropCached`), because distances come from the ZIP code.
- `useLeaveGuard` while there are unsaved changes.
- Past studies are no longer on this page. One row link at the foot: "Waiting period ›" with its
  state, to `/waiting`.

### Waiting period (`/waiting`)

- `TopBar` back "You", title "Waiting period". Data: `/api/past-studies` through `Async`
  (what="your past studies"): a failed load says so and offers "Try again"; it never looks like
  having none.
- The period, first: "Your waiting period runs until December 18, 2026." (26px 800 for the date
  line is fine) or "No waiting period is running." Under it, 14px muted, the words the old page uses
  to say this is the Member's own reminder and that each study sets its own rule (take them from the
  inventory, unchanged).
- A primary button "Add a past study". It opens a `Sheet` ("Add a past study") with the form as
  today (every field, hint and default the inventory lists), its problems under their fields, and a
  pinned "Add" button. Added says on the Toast "Added <label>. Your waiting period runs until
  December 18, 2026." (or "… No waiting period is running."), and the new row takes focus.
- One row per study, newest ended first: its label, then "Ended November 18, 2026 · waiting 30
  days · free on December 18, 2026" in the words the old page uses. A row is a button named for the
  study; it opens a `Sheet` with the same form filled in, a pinned "Save changes", and a quiet
  "Remove <label>" that asks first with today's words. A failed change or removal says why in the
  sheet, beside the button pressed.
- With no study: `Empty`, "No past studies", "Add a study you took part in to see when its waiting
  period ends."
- One more control, only while a period runs: a quiet button "Only show Openings that start on or
  after December 18". It sets the Starts limit the Filters sheet uses (`STARTS_KEY` in
  `src/client/limits.ts`, the "from" day; the "to" day is left as it is) and says what that did:
  "Openings now start on or after December 18. That hides 2 of 161. 128 don't give a start day
  GuineaPing can read, and always show." (counted with `startsWithin` and `startDay` over the
  cached Openings that are not set aside and not at a Clinic off the list). When the limit is
  already that day, the control instead reads "Openings are limited to those starting on or after
  December 18." with a button "Clear that limit". It is a press, never automatic.
  When another first day is already set, the button says so ("Replace your first day, January 5, with December 18") and the Toast offers Undo.
- The Past study sheets are not routes, so Back leaves the screen and Cancel closes the sheet; Cancel, Escape and the scrim ask "Discard what you typed?" first when the form was changed.

## Group 3: Pushes

Files: `src/client/pages/DevicesPage.tsx` (the screen at `/devices`; the component may be renamed
`PushesPage` in the same file), `pushes.css` (prefix `pu-`), `src/client/push.ts` (add only; do
not change `subscribe`, `registration`, `currentSubscription` or what is posted to
`/api/devices`), `src/client/pushState.ts` with `pushState.test.ts` (new, pure).

- `TopBar` back "You", title "Pushes". The glossary's word is Push; "notification" is said only
  where the phone's or browser's own setting is meant.
- **This phone's state**, worked out before the Member presses anything, by one pure function
  `pushStateOf({ support, permission, hasKey, endpoint, devices })` in `pushState.ts`, tested as a
  table. The first that holds:

  | State | When | The block says | Its control |
  | --- | --- | --- | --- |
  | no-key | the server has no key | "Pushes aren't set up on the server yet." | none |
  | needs-home-screen | `pushSupport()` says so | "Add GuineaPing to your Home Screen first." and the steps the old page gives, word for word | none |
  | unsupported | `pushSupport()` says so | "This browser can't get Pushes. Every Alert is still in your Alert list." | none |
  | blocked | permission "denied" | "This device blocks Pushes from GuineaPing." and where to change it: for a Home Screen app, "To change it, open your phone's Settings, then Notifications, then GuineaPing, and allow notifications."; otherwise the old page's words | none |
  | here | this browser's subscription endpoint matches a Device | "Pushes are on for this device." | none (its row below has Send test and Remove) |
  | allowed | permission "granted", no Device for this browser | "This device allows Pushes but isn't set up yet." | "Set up this device" |
  | off | permission "default" | "Pushes are off for this device." | "Turn on Pushes" |

  While the endpoint is not yet known the block keeps its height and says "Checking this device…".
  Both buttons run exactly what "Turn on notifications here" runs today; every outcome the
  inventory lists for that (dismissed, denied, a failed save) keeps its words.
- "What you get Pushes for", three lines with counts from the cached lists: "Alerts from the 2
  Watches you follow" (to `/watches`); "New Openings at 2 Clinics" (to `/clinics/all`), with
  "These show the title, pay, dates and stay on your lock screen."; "The end of a waiting period"
  (to `/waiting`).
- "Your Devices": one row per Device: its label, "This device" when it is, "Added 3 days ago · Last Push sent 2 days
  ago" or "No Push sent yet"; and two 44px buttons named for it, "Send a test to <label>" and
  "Remove <label>" (asks first, today's words with "Pushes" for "notifications"). What each did,
  or why it failed, is said on the Toast. A failed list shows "Try again" and never "Loading…"
  under an error. None: "No Device gets your Pushes yet."
- Nothing here can be exercised in the builder's browser (permission cannot be granted there):
  say so in the report, and keep the state logic in the tested pure function.

## Group 4: Watches

Files: `src/client/pages/WatchesPage.tsx`, `watches.css` (prefix `wl-`); `src/client/pages/WatchPage.tsx`,
`watch.css` (prefix `wp-`); `src/client/pages/WatchEditorPage.tsx`, `watch-editor.css` (prefix
`we-`); `src/shared/criteria.ts` and its test (only to add the fill that leaves place alone);
`src/client/components/TrialCard.tsx` (kept for `TrialClinics`; `TrialCard`, `TrialList` and
`SortToggle` go once nothing uses them).

### Watches (`/watches`)

- `TopBar` large "Trials", `TrialsTabs`, the late-Check line only when late, as on Alerts.
- A primary "New Watch" button at the top right of the list's head, and one 14px line: "Follow a
  Watch to get an Alert when it finds a new Trial."
- One row per Watch: a link (the name, 16px 700, with quiet tags "Private", "Yours" and "Not
  checked lately" as today; then one 14px muted line of its Search criteria, `criteriaLine`) and,
  outside the link, a `Switch` named "Follow <name>" that only changes state. Following says
  "Following <name>."; unfollowing says "Stopped following <name>." with Undo (which follows
  again). A failed change flips back and says why.
- Empty: "No Watches yet" with "Make a Watch". Foot: the "last checked" line as on Alerts.

### A Watch (`/watches/<id>`)

- Back "Watches". Title the Watch's name (`h1`), with a "Private" tag when it is. For its Owner an
  action "Edit" in the top row, to `/watches/<id>/edit`.
- `SwitchRow` "Follow this Watch" with the same Toasts. For a Private watch: "This is a Private
  watch. Only you can see or follow it." When it is failing, the old page's sentence about not
  having been checked, unchanged.
- A closed `Disclosure` "What it looks for" holding the Search criteria as today's table has them
  (`criteriaRows`) and the sentence that says what this Watch alerts on (the three `knows` cases,
  word for word from the inventory).
- "Recent matches": the sentence the old page gives above them, then `TrialRow`s (each opens the
  Trial's listing on ClinicalTrials.gov in a new tab, as today's cards do), with "Nearest first" as
  a chip when there are distances and more than one, 25 at a time. Loading says "Asking
  ClinicalTrials.gov…"; none and failed say what the old page says.
- A Watch that is gone: `Empty` "That Watch is gone" with a button "See Watches". Delete is no
  longer here: it is at the foot of the editor.

### The Watch editor (`/watches/new`, `/watches/new?clinic=<id>`, `/watches/<id>/edit`)

- Back "Watches" (new) or the Watch's name (edit). Title "New Watch" or "Edit <name>".
- Fields, none folded except "More": Name; Conditions; Keywords; "Only trials that take healthy
  volunteers"; then "Where": ZIP code and distance; Clinics; then a closed `Disclosure` "More"
  (Phases, Kinds of study, Status, Age, Sex). Every field through `Field`: each hint tied to its
  field and never inside its label; each problem under its field, which takes focus on a failed
  save. Tick-box rows are 44px (`check-row`).
- A plain "New Watch" is filled in from the Profile when it opens (`withProfile`), and says so in
  one line: "Filled in from your Profile." with a button "Clear" that returns the form to its usual
  start. A Watch opened from a Clinic (`?clinic=`) holds the Clinic and the form's usual start and
  nothing from the Profile; its button "Fill in from my Profile" stays and fills age, sex and
  conditions only, leaving ZIP code, distance and the healthy-volunteers tick alone (a new pure
  function beside `withProfile`, tested). Editing never fills by itself; its "Fill in from my
  Profile" button asks before it overwrites a ZIP code, distance, age or sex that differ.
- "Private" keeps its label and gains, when the Watch has other followers or is being made private
  on an edit, the line "Anyone else following it will stop getting Alerts."
- A sticky `ActionBar`: the primary "Create and follow" or "Save", and a quiet button that says
  what the Watch finds now, "12 match now" ("Checking…" while it asks, "See what it finds" before
  there is enough to ask with), which opens a `Sheet` "Recent matches" with what the old preview
  shows, every sentence kept. On a wide screen the same: the sheet, not a second column.
- For the Owner on an edit, at the foot: a quiet "Delete this Watch", which asks first with today's
  words and then goes to `/watches`.
- `useLeaveGuard` while the form differs from how it opened; saving or deleting leaves without
  asking.

## What was built differently

A review on 30 November 2026 compared the build with this file. The lines above are left as they
were written. Where the build differs, this section says what was built and why.

Recorded when it was built:

- **The order of an Alert row's facts.** This file puts "4 points to check" after the short
  facts. Built: the points come straight after the status. The comment in
  `src/client/components/rowFacts.ts` says why: "The points come early so a line cut short loses
  the least important facts."
- **Which Push state holds first.** This file's table has no-key first. Built: the Home Screen
  steps, then an unsupported browser, then no key. The comment on `pushStateOf` in
  `src/client/pushState.ts` says why: it is the old Devices page's order.
- **Following a Watch that has gone.** Not in this file. It came in with the Watches screens
  (commit `7ea7478`, pull request #67): when the server answers a request to follow with 404, the
  list and the Watch are read again, so the gone Watch's row leaves.

Decided in the review (each can be reversed):

- **An Alert row's facts take up to two lines**, not "one line with an ellipsis". Kept as built:
  at phone width one line cuts off most of the facts.
- **"Save note" shows only while the note differs from what is saved**, and the row then says "Not
  saved". Kept as built: the button is there only when it would do something.
- **The line "The study team decides who can join. …" is at the foot of an Alert's page**, not
  inside "Entry criteria". Kept as built: Entry criteria is folded away, and this line has to stay
  on screen.
- **Profile.** "Every field through `Field`" holds for every field with a hint or a problem. The
  healthy-volunteer tick is a plain check row (it has neither), and Height is one `Field` around
  two boxes that share one problem. Kept as built.
- **Waiting period.** The Tip jar stays at the foot of this screen when there are Past studies, as
  item 39 of `inventory/profile.md` lists. The line near the top of this file, "the Tip jar (it
  stays at the foot of Openings)", is about the Openings Tip jar not moving; it does not take this
  one away. The line with the days left under the period is from the inventory too.
- **A blocked browser that is not a Home Screen app** is told the route: "To change it, tap the
  icon to the left of the web address, open Permissions or Site settings, and set Notifications to
  Allow." This is adapted from the old page's sentence for a question the browser never showed
  ("tap the icon to the left of the web address, open Permissions or Site settings, set
  Notifications to Allow, then tap the button again"), not its "denied" sentence. Kept as built:
  it says where to go.
- **New Watch.** Under the fill line: "A Watch that is not Private shows what it looks for to every
  Member." Not in this file. Kept as built: the fill copies facts from the Profile, which only the
  Member sees, into a Watch that others can read.
- **"50 or more match now"** on the editor's button, and under a full list "These are the 50
  newest. There may be more. Narrow the Watch to see fewer." Not in this file. Kept as built: the
  server gives at most 50, so a plain count would claim more than is known.
- **The Follow switch on the Watches list** drops a second press while the first is being saved
  and says "Still saving the last change to <name>." Not in this file. Kept as built: two changes
  on their way at once could leave the switch showing the wrong state.
- **Watch editor, for a Member who is not the Watch's Owner:** "Only the Watch's Owner can change
  it." Not in this file. Kept as built: it says before a save what the server would say after it.

Changed in the review to match this file:

- **A Watch's page** now has the Follow switch first, then the Private line, then the sentence
  about a Watch that is failing. It was built with the switch last.

## Left out of direction.md so far

`direction.md` asks for these. Neither `tonight.md` nor this file built them, and until this
review nothing said so. They are left out for now, not decided against.

- The dot on You when a Clinic Push is on and no Device can get it (`direction.md`, section 2).
- The Push row on the Openings home (section 3.1).
- "Not for me" on the Toast after "Not this time" (section 5).
- One shared Push state, `usePushState`, read by every switch row (section 5). Built instead:
  `pushStateOf` for the Pushes screen, and the line on the Clinics screen.
- Paging 25 at a time on a Clinic's page and on Set aside, and "· N left" on Kept's "Show more"
  (line 87).
- On Set aside: the label "Kept, and set aside", and a group line that names the Clinic (lines 179
  and 185).
- The count in Kept's foot link, "Set aside · 0 ›" (line 155).
