# Concept: Same structure, tightened

Angle: keep the four tabs and today's screens; fix the six repeating faults once, with shared pieces.

## 1. What it is

GuineaPing keeps its four tabs and its screens, and gets one set of shared pieces that fix the six faults in `ui-critique-2026-11.md`: a 52px top bar in place of the banner, greeting and card; summary rows with the detail one tap away; actions that stay on screen; one loading and failure pattern; one type and spacing scale; one name for each thing.

Today the first Opening starts at 519px. In this concept it starts at 204px, and the Member sees at most a screenful of Openings they could drive to, with a plain line saying how many are hidden and how to show them. The long lists are cut down three ways: a distance limit that starts from the Profile, rows about half as tall as today's, and 25 rows at a time with a count of what is left. The long Alert page becomes a short page with a bar of actions that never scrolls away. Nothing is rebuilt. Every change can go live on its own.

## 2. Navigation

Four tabs in a 64px bar at the foot, as today. The tab for the current page has `aria-current="page"`. Alerts carries the unread count.

| Tab | What it is for |
| --- | --- |
| Openings | Scan and judge what Clinics list. Where the content is: 161 Openings at 27 Clinics. Two views: Openings, and By Clinic (where the Push switch for each Clinic is). |
| Alerts | The Alert list: Trials a Watch found, Updates, and notes. 0 Alerts have ever been created, so this tab is mostly an empty state today. |
| Watches | The Watches a Member can follow (3 Watches, 4 Follows, 2 Members), and the editor. |
| Settings | Pushes (was "Notifications" and "Devices"), Profile, Past studies, Members (Organiser only), Leave GuineaPing, Appearance last. |

What this concept does not fix: Alerts and Watches still take half the tab bar and have produced nothing yet. They get compact empty states so they cost the Member less when empty (see Risks).

Words used everywhere: Pushes (the Settings row and its page), Device, Watch, Alert, Opening, Clinic. "Notifications" appears only in the line that tells a Member to allow them in the phone's or browser's settings. The back link is always an arrow and the name of the page it returns to ("← Alerts", "← Watches", "← Settings"). A row's first line is always its "title".

## 3. Screens

### Shared pieces (every screen below uses these)

Sizes are for a 375px-wide phone. The viewport is 812px: 52px top bar, 64px tab bar, so 696px between.

1. **Top bar, 52px, sticky.** Back link (when on a child page), the page title as the one `h1` (20px, 600), and at most one action on the right (44px target). It replaces the "GuineaPing" wordmark, the 36px avatar link (the Settings tab does that job) and the Back line above the title (about 36px). The browser tab title becomes "Openings · GuineaPing", and so on.
2. **Status strip, 36px, one line, only when it matters.** The late-Check notice is shown only on Alerts and Watches, because only they depend on ClinicalTrials.gov. It reads "Last checked ClinicalTrials.gov 3 days ago" with a "Details" button that opens the rest of the sentence. It does not show on Openings, which come from Clinics, or on Settings. Today it is 88px on every page.
3. **Row.** One surface (12px radius, 1px edge, no shadow), at least 44px tall, 16px side padding, 8px between rows. It shows the facts that decide whether to open it, in 2 to 4 lines. Tapping the row opens the detail (inline for an Opening, a page for an Alert or Watch). It replaces the seven card styles written out today (`.opening`, `.trial`, `.clinic-row`, `.settings-list a`, `.points li`, `.callout`, `.filters`).
4. **Action bar, 56px, sticky just above the tab bar,** on pages where the actions are the point (the Alert page, the Watch editor, Profile). The primary action is always inside it.
5. **Sheet.** A bottom sheet for pickers (order, Filters, a Past study). Its confirm button is pinned at its foot and says what it will do ("Show 3 Openings").
6. **Async block.** One pattern for every load. Loading shows 2 skeleton rows of the real row's shape after 200ms, never the bare word "Loading…". Failing shows a row with one plain sentence ("Couldn't load your Alerts.") and a "Try again" button (44px). Being offline says so ("You're offline. Showing what was saved.") and keeps the last data on screen. Only a 403 from `/api/me` says "You're not signed in"; any other failure of `/api/me` uses the same "Try again" block (fixes `App.tsx:58`).
7. **Toast, 48px, above the action bar or tab bar.** One live region (`role="status"`). Every action that changes something says what it did and offers Undo where it can ("Set aside. Undo"). Every action that fails says so, names the thing, and offers "Try again" ("Couldn't unfollow Drug studies near me."). The Undo bar the Openings page has today is this piece, made shared.
8. **Scale.** Font sizes 12, 14, 16, 20 and 26 (26 only on first-open and empty states). Weights 400 and 600. Spacing 4, 8, 12, 16, 24. Radii 12 and pill. The 16 colour tokens stay as they are, light and dark. Today: 17 sizes, 5 weights, 19 gaps, 6 extra radii. Buttons come in three kinds: primary, plain (the default; today a bare `button` is the main button and every other kind undoes it), and quiet. All have hover, pressed and focus-visible states. Tick rows and switches are 44px tall.
9. **Page change.** Focus moves to the new page's `h1`; the new title is announced. Failure never drops the back link.
10. **Back keeps the place.** Lists keep their data, order, filters and scroll position in memory for the session, so Back from an Alert shows the list as left, with no "Loading…" and no reset to "All" and "Newest first". Data is refreshed behind the rows (a quiet re-fetch). A page with typed-but-unsaved text (a note, the Watch editor, Profile) asks "Leave without saving?" when the Member goes back or taps a tab.

### Openings (the home screen)

For: scanning, judging, setting aside, and Push by Clinic.

Today the page is 98 Openings at 24,500px, about 250px per Opening. Here a row is 108 to 148px, and by default only the Openings within the Member's distance show.

First 812px, top to bottom:

| Y | Height | Block |
| --- | --- | --- |
| 0 | 52 | Top bar: "Openings"; on the right "Read 12 min ago" (12px grey). No avatar. |
| 52 | 44 | Waiting-period line, only when a waiting period is running: "By your dates, you wait until Dec 18, 2026 ›". It opens Past studies. It uses the Member's own dates and does not say whether they can join. Hidden when there are no Past studies (0 recorded today). |
| 96 | 44 | Controls: a two-part switch "Openings / By Clinic" (about 150px), an order button "Best deal ▾" (about 100px), and "Filters" (about 70px; "Filters · 2" when two limits are set). |
| 140 | 56 | Result lines. Line 1: "3 within 100 mi · 2 new today". Line 2: "158 farther hidden (1 new today). Show all". "Show all" is a button. These two lines are the "says how many it hides and how to see them" rule. |
| 196 | 8 | Space. |
| **204** | | **First Opening row. First real content at 204px.** Today 519px (309px without the banner and the card). |
| 204 | 148 | Row 1. |
| 360 | 128 | Row 2. |
| 496 | 108 | Row 3. |
| 612 | 96 | End of list: "That is all within 100 mi. 158 farther Openings are hidden." Buttons "Show all" and "Change distance". |
| 748 | 64 | Tab bar. |

**An Opening row** (from the top): the pay in the Clinic's words (16px, 600, one line; a "New" pill on the right when first seen today); the title (15px, up to 2 lines, "…" if cut); "Clinic · Place · 85 mi" (14px grey; thousands with a comma, "1,070 mi"); then one line of 14px text, up to 2 lines, made of the Clinic's own "When" and "Stay" words joined by " · ", or, when it gives neither, its "Who" words. A line the Clinic doesn't give is left out of the row. No Phase 1-style explanations, no first-seen date and no code on the row.

**An Opening opened** (tap the row; it opens in place, the others stay where they are, tap again to close): the row's text in full, then a two-column list of When, Stay, Who and "Study code · first seen" (a missing one reads "The Clinic's list doesn't say."), then a switch row "Push me new Openings at Fortrea", then "Open at Clinic ↗" (primary, full width), then "Not this time" and "Not for me" side by side (the second only when the Opening has a study code, as today). The actions are inside the opened row, so they are never more than one screen away. Setting aside shows the shared toast with Undo and closes the row.

**Order** ("Best deal ▾" opens a sheet with five choices, one line of what each does under it): Best deal (the default), Top pay, Newest, Nearest. By Clinic is not in this list; it is the other half of the switch. Best deal is the Clinics nearest first and, inside each Clinic, shortest stay, then fewest Follow-up visits, then highest pay. Nothing worked out is shown; the numbers are read from the Clinic's words only to order.

**Filters** (a sheet, with "Show N Openings" pinned at its foot): Distance (Any, 25, 50, 100, 250, 500 miles), Follow-up visits, Starts. Each limit says what it cannot narrow: "128 of 161 Openings give no date and always show." The Distance limit starts at the miles in the Profile when there is a ZIP code and a distance; otherwise there is no limit, and the result lines say "161 Openings · 3 new today". The limit is kept on this phone, as the other two are.

**Long list.** With the limit lifted, Openings show 25 at a time, then "Show 25 more · 136 left" (a 44px button). A Member who wants the whole of one Clinic uses By Clinic.

**No ZIP code.** One row replaces the Distance limit: "Add your ZIP code to see distances and limit by them ›" (56px). It opens a sheet with ZIP and distance and Save.

### Openings, By Clinic

For: Push by Clinic, and finding one Clinic's Openings. Same top 204px as above; the result lines read "2 within 100 mi · 25 farther hidden. Show all".

- Clinic row, 64px: name, "Place · miles", "2 Openings", and the Push switch (44px target, labelled "Push me new Openings at Fortrea"). The switch sits on the row and not inside it. A Clinic that GuineaPing doesn't read says "You open its list yourself" and has a link and no switch.
- Tap a row: it opens in place to its Openings (the same rows), then "Take off my list" as a quiet button. When none is taken off nothing is shown about it; "N taken off · Put back" sits at the foot, as today.
- 27 Clinics collapsed is about 1,730px; with the limit on, 2.

### Alerts (the Alert list)

For: reading what Watches found and what changed.

| Y | Height | Block |
| --- | --- | --- |
| 0 | 52 | Top bar: "Alerts". |
| 52 | 36 | Status strip, only when Checks are late. |
| 52 (88) | 44 | Chips: "All", "Interested 2", "Not for me 1" (one row; today two rows, 170px). |
| 96 (132) | 36 | "1 new Alert · 1 note" on the left, "Newest ▾" (a sort button: Newest, Nearest) on the right. Notes are counted apart from Alerts (fixes the heading). |
| **140 (176)** | | **First Alert row. Today 401px.** |

**Alert row**, 110px (134px with an Update); today 236px. Top to bottom: title, up to 2 lines (16px, 600), with an unread dot; if the Alert has an Update, a line first in the accent colour with what changed ("Update: now recruiting", 14px); "Madison, WI · 3 mi · Phase 1 · 4 points to check" (14px, one line; "Phase 1" is not explained here); "Drug studies near me · 18 hours ago" (12px grey, one line; "+1" when more Watches found it). The Phase 1 explanation appears once, on the Alert page.

**Notes** are 56px rows ("OK" is a 44px button; a failed OK says so in the toast). They stay in the list under "Nearest" (fixes the dropped notes).

**Long list.** Unread first under a "New" label, then "Earlier". 25 rows at a time, then "Show 25 more · N left". Back keeps the chip, the sort and the scroll place.

**Empty.** The guinea pig picture (96px), "No Alerts yet.", "A Trial that matches a Watch you follow shows up here." and a "See your Watches" button. When the chip is "Interested" and it is empty: "Nothing marked Interested yet."

### Alert page

For: judging one Trial and acting on it. Today 3,710px with the actions at 2,932 and 3,008px. Here the actions are in a bar that does not scroll.

First 812px:

| Y | Height | Block |
| --- | --- | --- |
| 0 | 52 | Top bar: "← Alerts"; "Alert" as the title. |
| 52 | 100 | Title in full (18px, 600, up to 4 lines). The first-open picture is not on this page. |
| 152 | 44 | Facts: "Recruiting now · Phase 1 · Tests a drug · Ages 18–55 · Healthy volunteers welcome" (14px, 2 lines). A tap on "Phase 1" opens its one-line explanation. |
| 196 | 44 | "Nearest site: Madison, Wisconsin, 3 mi. Also Dallas, Texas." |
| 240 | 40 | "Found by the Watch “Drug studies near me” · first posted November 20, 2026 · NCT07990001" (12px grey). An Update, if there is one, sits above the title in the accent colour (+40px). |
| 280 | 52 | Points to check heading, and "Compare each yourself. The study team decides." |
| 332 | 284 | The four Points to check: the study's line, then the Member's own fact (56 + 76 + 76 + 76). |
| 616 | 44 | Collapsed row "Where · 2 sites ›". |
| 660 | | Below the fold, in order: Conditions, Entry criteria in full, Your note, Send to another Member. Each is a collapsed 44px row. |
| 692 | 56 | **Action bar, sticky:** "Interested", "Not for me" (both toggles, `aria-pressed`), and "ClinicalTrials.gov ↗" (primary; its label is "Open NCT07990001 on ClinicalTrials.gov (new tab)"). |
| 748 | 64 | Tab bar. |

"Not for me" shows a toast that says what it did: "Set aside. No more Updates for this Trial. Undo." Pressing it again undoes it, and the toast says so. The pressed button keeps focus while the request runs; only it shows a pending state. "Your note" shows "Save note" once the text changes and the Leave-without-saving guard. A failed Profile load shows a "Try again" block in place of Points to check, not a promise with nothing under it. "Where" lists the nearest site first with its distance.

### Watches (the Watch list)

For: see, follow and unfollow Watches.

- Top bar 52: "Watches"; right: "+ New Watch" (44px).
- Status strip 36 when late.
- Rows from 60px (96 with the strip). Each is 76px: the name (16px, 600), a summary of its Search criteria in one line ("Healthy volunteers · 100 mi of 53703 · Drug studies"), and the Follow switch (44px, labelled "Follow Drug studies near me"; the switch changes state only, never its words). Tap the row for the Watch page.
- Unfollowing shows "Stopped following Drug studies near me. Undo." (today: one tap and no undo; following again counts only from then, and the toast says that when it is the Undo).
- Empty: "No Watches yet." and a "New Watch" button.

### Watch page

For: one Watch, and its Recent matches.

- Top bar 52: "← Watches"; right: "Edit" (Owner only).
- Name (20px, 600, up to 2 lines) 52, the criteria summary (2 lines) 44, then a Follow row ("You follow this Watch" and the switch) 56.
- "Recent matches · last 30 days" heading 36. First Recent match at about 244px. The three sentences of explanation are one "What is this?" row (44) at the foot of the heading, closed.
- Recent match rows are Alert rows without the unread dot (110px).
- Delete is in the editor, not here. A stale link to a Watch that is gone shows "That Watch is gone." with a "← Watches" button.

### Watch editor

For: making or changing a Watch. Today 3,939px with the preview at 2,570px.

- Top bar 52: "← Watches" (or "Cancel"); title "New Watch" or the name.
- Fields in this order, each with its hint tied to it and its error under it: Name, Conditions, Keywords, "Only trials that take healthy volunteers" (tick, 44px), ZIP code and distance. Then a closed "More" row (Phases, Kinds, Statuses, Clinics, Age, Sex). Conditions and Keywords are no longer under "More".
- A new Watch is filled in from the Profile when it opens, with a line "Filled in from your profile · Clear" (nothing is overwritten later without a question).
- "Private" says: "Private. Anyone following it will stop getting Alerts." Delete is a quiet red row at the foot and asks first.
- Action bar 56, sticky: "Save" and, beside it, "12 match now" (a button that opens the preview in a sheet). First fields start at 104px (52 + the "Filled in" line 44).
- A half-filled form asks before leaving.

### Settings

For: the few things set once. Today the Profile and Pushes are second, under Appearance.

- Top bar 52: "Settings". Rows start at 60px.
- Rows, each 72px: "Pushes · On for this phone · 2 Devices ›"; "Profile · 53703 · 100 mi ›"; "Past studies · Waiting until Dec 18, 2026 ›".
- Organiser only: "Members · 2 ›" (72px; it is a page of its own; today the whole list is inline).
- Foot: "Appearance" (Match this device, Light, Dark; 44px chips), then "Leave GuineaPing" as a quiet row at the very end, asking first (for every Member, Organiser included; today the Organiser's is a red button beside their email). One name for it everywhere.
- All of this fits on one screen: 52 + 4 × 72 + about 120 + 56 = about 520px.

### Profile

- Top bar 52: "← Settings", "Profile".
- Five section rows (64px each, 320px in all), each with its current answer: "Where you live · 53703, 100 mi", "About you" (year born, sex, height, weight, nicotine), "What you'd join · healthy volunteer", "Last donation · October 20, 2026", and so on. "Where you live" is open when the page opens, because ZIP and distance are what a visit is for; the others open on tap.
- Action bar 56, sticky: "Save", shown only once a field changes. A problem the server finds is under its field, and the field takes focus.
- Past studies are no longer on this page (they were under 15 fields and Save).

### Past studies

- Top bar 52: "← Settings", "Past studies"; right: "+ Add".
- Waiting-period line 44 ("By your dates, you wait until Dec 18, 2026"), from the later of the end day and the last-dose day, plus the days the Member set.
- One row per study (72px): name, "Ended November 18, 2026 · waiting 30 days". Tap it for a sheet with the fields and "Remove" labelled "Remove Fortrea, October" (asks first). A failed Remove is a toast naming the study.
- Adding a study: a sheet; on Save the toast says "Added. Waiting period runs until …", and the new row is at the top with a short highlight. A failed load shows "Try again", not an empty list.

### Pushes (was "Devices")

- Top bar 52: "← Settings", "Pushes".
- State block 88: "This phone: Pushes on." or "off" (with "Turn on", 44px primary) or "blocked in your browser settings" with the steps (the page now looks at the browser's permission first). On an iPhone not on the Home Screen: "Add GuineaPing to your Home Screen first" and the steps. A "Try again" if the list fails (no "Loading…" under an error).
- "You get Pushes for": Alerts from 2 Watches; new Openings at 2 Clinics ("Change in By Clinic ›"); "Waiting period ends".
- Device rows (72px): label, "This device" tag, "last sent …", "Send test to Pixel" and "Remove Pixel" as 44px buttons, named. A failed Remove is a toast.

### Members (Organiser only)

- Top bar 52: "← Settings", "Members"; right: "+ Invite" (opens a sheet).
- Rows 64px: email, "since …", "Remove" labelled with the email, asks first. What an Invite or a Remove did is a toast at once, not a line below the list.

### System pages

Not signed in, removed, not found, and "Try again" for `/api/me`: each has its own `h1` ("You're not signed in", "You've left GuineaPing", "Page not found"), the guinea pig picture, and one 44px button. First-open (no Devices, no ZIP code): the Openings page with the greeting picture once (a 104px card at the top, dismissible, never back after) and the "Add your ZIP code" row.

## 4. The six jobs

Taps are counted from opening the app, which opens on Openings. A tap on a row to open it counts. Typing is not counted.

| Job | Steps | Taps |
| --- | --- | --- |
| 1. Scan what's new | Open the app. The first Opening is at 204px; the result lines say "3 within 100 mi · 2 new today"; "New" pills mark them. To see farther ones, "Show all". | **0** (1 to lift the limit) |
| 2. Judge one | The row already shows pay, title, Clinic, miles, and the stay or date. Tap it for When, Stay, Who and the code. "Open at Clinic ↗" is in the opened row. | **1** to see everything; **2** to open at the Clinic |
| 3. Keep track | Setting aside: tap the row, tap "Not this time" or "Not for me", "Undo" in the toast if wrong. Remembering the ones worth a call: the app has no such mark for an Opening today (0 Openings set aside; an Alert has "Interested", an Opening does not), and this concept does not add one. The Member leaves them in the list. This is the concept's weakest job. | **2** to set aside. "Keep" is not solved (see Shipping, last slice) |
| 4. Be told | Read what you are told about: Settings, Pushes. Turn this phone on: Settings, Pushes, "Turn on" (then the phone's own prompt). A Push for a Clinic: By Clinic, then the switch; or open any Opening, then the switch row. An Alert from a Push: the Push opens the Alert page, whose actions are already on screen. | **2** to read; **3** to turn on; **2** for one Clinic; **0** from a Push |
| 5. Know when they're free | The line under the title on Openings says the date. Tap it for the study list. To add a study: Settings, Past studies, "+ Add". | **0** to read; **1** to see studies; **3** to add one |
| 6. Set up once | No ZIP yet: the "Add your ZIP code" row on Openings, then Save. Otherwise Settings, Profile ("Where you live" is already open), Save. Devices: Settings, Pushes, "Turn on". | **2** (first-open); **3**; **3** |

Taps today for comparison: job 1 needs a scroll past 519px; job 2 needs a scroll through a 250px card to its actions; job 5 and job 6 need a long scroll to reach Past studies (1,618px) and Save (1,542px).

## 5. Openings that don't say

The brief's counts (of 161): 128 give no date, 92 say nothing about the stay, 15 say nothing about pay. No Opening is hidden for not saying. A figure read from the words is used only to order or limit, and never shown.

- **The 128 with no date.** The row leaves out "When" and shows the stay, or the "Who" words, on its fourth line. The opened row says "The Clinic's list doesn't say." The Starts limit always shows them, as decided, and the Filters sheet says how many: "128 of 161 give no date and always show." "Newest" uses the day GuineaPing first saw the Opening, which every Opening has, so it is unaffected. The 33 that do give a date are the ones the Starts limit can narrow.
- **The 92 with no stay.** The row leaves out the stay line. Best deal puts, inside a Clinic, those that give a stay first, shortest first, then those that don't. The Follow-up limit always shows them (about 65 of the 69 that say anything give a figure; the other 4 give words only and sort with the 92). The opened row says "The Clinic's list doesn't say."
- **The 15 with no pay.** The pay line reads "Pay not listed" in grey (GuineaPing's words about a gap, not the Clinic's). Under Top pay they come last; under Best deal they come last inside their stay and follow-up step. A pay that is only "TBD" shows as the Clinic wrote it and sorts as having no figure. The sample has rows 6 and 12 with almost nothing: row 6 shows its title and the Clinic line; row 12 shows "Pay not listed", "V4" and the Clinic line, about 80px tall.
- **"Healthy".** 86 say it somewhere; 75 do not or are patient studies. The concept adds no filter on it.

## 6. Carried over

- **Distance limit.** In the Filters sheet, "Distance". It starts at the Profile's distance when there is a ZIP code, and says how many it hides (line 2 of the result block) with a "Show all" beside it. Kept on this phone. By Clinic uses it for Clinics.
- **Best deal order.** The default in the "Best deal ▾" sheet: Clinics nearest first, and inside each Clinic shortest stay, fewest Follow-up visits, highest pay. "Top pay", "Newest" and "Nearest" stay.
- **An Alert's actions on screen.** The sticky 56px bar on the Alert page: Interested, Not for me, ClinicalTrials.gov. Each says what it did in a toast.
- **Titles, focus, Back.** Shared pieces 1, 9 and 10. Each page has its own `<title>` and `h1`; focus goes to the `h1` on a page change; the tab for the page is `aria-current`; Back returns to the list as it was left.

## 7. Rules it breaks

None. Three places come close, and the case that each keeps the rule:

- **A default Distance limit hides 158 of 161 Openings at first open.** The rule is that nothing is hidden silently: a limit says how many it hides and how to see them. The result block says "158 farther hidden. Show all" in the first 200px and again at the foot of the list. It is the Member's own distance from the Profile, and it is the limit they already asked for. See Risks.
- **Rows cut the Clinic's words with "…".** The Clinic's words are not rewritten or replaced; the opened row shows them whole, one tap away. Title, pay, miles and the stay or date are on the row, and the stay shows over 2 lines.
- **"Pay not listed" and "The Clinic's list doesn't say."** These are GuineaPing's words about an absence, not a rewrite of the Clinic's. No figure is worked out or shown.

## 8. What it takes away

- **The greeting card with the picture on Openings (128px)** and "Top pay right now $44,900". Someone who likes the guinea pig would miss it; the picture stays on first-open and empty states. The best pay is no longer a headline; Top pay is one tap away in the order sheet.
- **The late-Check banner on Openings and Settings.** A Member who looks only at Openings won't see that ClinicalTrials.gov Checks are late; it still shows on Alerts and Watches, where it matters.
- **The "GuineaPing" wordmark and the avatar link.** The wordmark identifies the app in the browser tab title only. Whoever used the avatar to get to Settings uses the tab.
- **The four order chips and the Filters chip on their own two rows.** "Top pay" as the first and default order goes; Best deal replaces it.
- **First-seen date, study code and the Phase 1 explanation on every row.** One tap, or the Alert page, shows them. A Member who scans Openings for a study code would miss the code on the row.
- **Appearance at the top of Settings, the inline Members list, the red "Leave" next to the Organiser's email.**
- **"Notifications" and "Devices" as names.** They become "Pushes".
- **The Phase 1 explanation, "Take off my list" and the Undo bar as separate styles.** They become the shared Row, quiet button and Toast.
- The tab bar is unchanged and its half-empty tabs stay.

## 9. Shipping in slices

Each step can go live while the rest of the app works as today. Steps 1 and 2 change nothing a Member would notice; later steps use them.

1. **Tokens and page titles.** The scale (sizes, weights, spacing, radii), the one Row surface, the three button kinds with hover/pressed/focus-visible, per-page `<title>`, focus to `h1`, `aria-current`. No layout change. Wins: faults 5 and the titles/focus item.
2. **Async block and Toast.** Replace "Loading…" and bare red errors page by page, starting with Alerts and Alert page (the two with silent failures). Wins: fault 4.
3. **Compact top.** The 52px bar with the page title, the avatar dropped, the banner as a 36px strip on Alerts and Watches only, the greeting card gone from phones, the waiting-period card as a 44px line. First Opening goes from 519px to about 204px once step 5 is in (roughly 300px after this step alone, since the chips and Filters still take about 170px). Wins: fault 1.
4. **Alerts list and Alert page.** The 110px row with the Update first, the count fix, notes kept under Nearest, Back keeps the place, the sticky action bar, the sections that open in place, the toast on "Not for me". Wins: faults 2 and 3 on the Alert side.
5. **Openings rows and limits.** The summary row with detail in place, the Distance limit and its result lines, Best deal, "Show 25 more", the "Add your ZIP code" row. Wins: faults 2 and 3 on Openings, and the two items already asked for.
6. **Watches and the editor.** Rows with named switches and Undo, the criteria summary, Conditions and Keywords out from under "More", fill from the Profile on open, inline errors, the sticky Save with the match count, the leave guard.
7. **Settings, Profile, Past studies, Pushes, Members.** Reorder, rename, split Past studies off the Profile, sticky Save, check the browser's permission first, named buttons, the toast for Invite and Remove.
8. **Optional, the owner's call:** a "Keep" mark for an Opening (a Member's own, set aside's twin, shown in a chip "Kept 2"). It adds data, so it is outside this concept's promise. It is the only thing that finishes job 3.

## 10. Risks

1. **The default Distance limit makes the app look empty.** At first open a Member in Madison sees 3 of 161 Openings (1 and 2 at Fortrea, 3 at AbbVie; the next Clinic, Nucleus Network at 225 miles, is not read). If the line "158 farther hidden. Show all" is read as noise, Members may think the app is broken or lose faith in it. Guard: the line is in the first 200px, says how many, and "Show all" is one tap; the limit starts only when the Profile has both a ZIP code and a distance (1 Profile of 2 Members has a ZIP code today). If it still reads as empty, start with no limit and a "Within 100 mi: 3" chip.
2. **Rows that hide detail turn one glance into one tap each.** Today the page shows everything about an Opening, at 250px. Here the Member must tap to see Who and the code, and a Clinic's long stay text (row 4 is about 140 characters) is cut on the row. With the limit lifted, judging 25 Openings could be 25 taps. Guard: the row keeps the facts that decide (pay, title, miles, stay or date, over 2 lines), and the limit keeps the list short. If it is not enough, a "show details on all rows" setting could come later; it is not in this concept.
3. **Shared pieces that touch every page can break pages nobody looked at.** The scale change, the Row, the Async block and the "Back keeps the place" cache each reach all screens, and a stale cache can show an Alert as unread after it was read, or an Opening still set aside after Undo. Only 2 Members use the app and nothing has been tested in a real screen reader. Guard: slices 1 and 2 ship with no layout change, each page moves over on its own, the cache is refreshed behind the rows, and every action's result is read from the server and not assumed.

## 11. Three screens to draw

Each fits in 812px with no scroll. Common: 375px wide; top bar 52 at the top, tab bar 64 at the foot (748 to 812).

### Screen 1. Openings, as a Member sees it on opening the app

Member: Madison, WI 53703, 100 miles, waiting period until Dec 18, 2026, Push on at Fortrea (Madison) and AbbVie. Tab "Openings" selected; "Alerts" with no badge (no unread Alerts).

| Y | Height | Element (and CONTENT fields) |
| --- | --- | --- |
| 0 | 52 | Top bar: "Openings" at left; "Read 12 min ago" at right (CONTENT, small facts). |
| 52 | 44 | Waiting line: "By your dates, you wait until Dec 18, 2026 ›". |
| 96 | 44 | Controls: "Openings / By Clinic" (Openings selected), "Best deal ▾", "Filters". |
| 140 | 56 | Result lines: "3 within 100 mi · 2 new today"; "158 farther hidden (1 new today). Show all" (161 Openings in CONTENT, minus 3). |
| 204 | 148 | **Opening 1** (Fortrea, Madison): pay "$22,524 to $23,132" with the "New" pill (first seen today); title "Clinical Research Study for Adults on GLP-1 Medication" (2 lines); "Fortrea · Madison, WI · 1 mi"; Stay "1 stay of 4 to 8 nights & 12 to 16 outpatient visits" (2 lines). No When (it is "—"). |
| 360 | 128 | **Opening 2** (Fortrea): pay "$10,784"; title "Healthy Men, age 18-55 needed"; "Fortrea · Madison, WI · 1 mi"; When "Dec 03 2026 - Dec 29 2026" · Stay "1 stay of 20 nights & 1 follow-up visit" (2 lines). |
| 496 | 108 | **Opening 3** (AbbVie, Grayslake): pay "$4,200" with "New"; title "Champagne"; "AbbVie · Grayslake, IL · 85 mi"; When "13 or 14 December 2026" · Stay "Overnight" (1 line). |
| 612 | 96 | End block: "That is all within 100 mi. 158 farther Openings are hidden." Buttons "Show all" and "Change distance". |
| 708 | 40 | Space. |
| 748 | 64 | Tab bar: Openings (selected), Alerts, Watches, Settings. |

Rows used: CONTENT 1, 2 and 3. Order is Best deal: Fortrea first (1 mi), then inside it row 1 (4 to 8 nights) before row 2 (20 nights), then AbbVie (85 mi).

### Screen 2. An Opening opened, in place (judging one)

Same top 204px as Screen 1. The Member has tapped Opening 1.

| Y | Height | Element (and CONTENT fields) |
| --- | --- | --- |
| 0 to 204 | 204 | As in Screen 1 (top bar, waiting line, controls, result lines). |
| 204 | 384 | **Opening 1 opened** (CONTENT 1), one row: pay "$22,524 to $23,132" + "New" (24); title in full (2 lines, 40); "Fortrea · Madison, WI · 1 mi" (20); a two-column list: When "The Clinic's list doesn't say." (24), Stay "1 stay of 4 to 8 nights & 12 to 16 outpatient visits" (44), Who "Age 18-70" (24), "Study code 781236 3 · first seen today" (24); switch row "Push me new Openings at Fortrea" with the switch on (44); "Open at Clinic ↗" primary, full width (44); "Not this time" and "Not for me" side by side (40; both shown, since the Opening has a code). Padding and gaps make up the rest. |
| 596 | 128 | **Opening 2** (CONTENT 2), collapsed as in Screen 1: "$10,784"; title; "Fortrea · Madison, WI · 1 mi"; When · Stay (2 lines). |
| 724 | 24 | Space. |
| 748 | 64 | Tab bar. |

Rows used: CONTENT 1 (all fields: Pay, Title, Clinic, Place, Miles, When shown as "doesn't say", Stay, Who, Code, first seen today) and 2 (Pay, Title, Clinic, Place, Miles, When, Stay).

### Screen 3. The Alert page (the One Alert), with its actions on screen

Tab "Alerts" selected. The Alert is read; the Member has not marked it.

| Y | Height | Element (and CONTENT fields) |
| --- | --- | --- |
| 0 | 52 | Top bar: "← Alerts" at left, "Alert" as the title. |
| 52 | 100 | Title in full, 4 lines: "A Study of the Safety and Blood Levels of XR-204 in Healthy Adults After Single and Repeated Doses". |
| 152 | 44 | "Recruiting now · Phase 1 · Tests a drug · Ages 18–55 · Healthy volunteers welcome" (2 lines). |
| 196 | 44 | "Nearest site: Madison, Wisconsin, 3 mi. Also Dallas, Texas." (2 lines). |
| 240 | 40 | "Found by the Watch “Drug studies near me” · First posted November 20, 2026 · NCT07990001" (2 lines of 12px). |
| 280 | 52 | "Points to check" heading; "Compare each yourself. The study team decides." |
| 332 | 56 | Point 1: "Body mass index (BMI) between 18.5 and 32.0 kg/m2"; then "Your BMI: 25.8". |
| 388 | 76 | Point 2: "Non-smokers who have not used nicotine-containing products for at least 3 months"; then "You said you don't use nicotine". |
| 464 | 76 | Point 3: "Donation of blood or plasma within 56 days before the first dose"; then "Your last donation: October 20, 2026, 40 days ago". |
| 540 | 76 | Point 4: "Participation in another clinical study within 30 days before the first dose"; then "Your last study ended November 18, 2026". |
| 616 | 44 | Collapsed row "Where · 2 sites ›". |
| 660 | 32 | Space (more rows lie below the fold: Conditions, Entry criteria in full, Your note, Send to another Member). |
| 692 | 56 | Action bar: "Interested" and "Not for me" (outline toggles), "ClinicalTrials.gov ↗" (primary). |
| 748 | 64 | Tab bar. |

Rows used: the One Alert in CONTENT, all fields (title, status, phase, kind, ages, healthy volunteers, nearest site and the other site, Watch name, first posted, NCT ID, all four Points to check with the Member's fact). Rows 1 to 12 of the Openings table are not used on this screen.
