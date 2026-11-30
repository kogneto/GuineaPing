# Concept: "Since you looked" (wildcard)

Heights are CSS px on a 375x812 phone. The top bar is 48 and the tab bar is 64, as today's app measures them (the baseline screenshot shows a 52px header and a 64px tab bar). The phone's bottom safe-area inset is not counted; the lowest, least important line on each screen is the one that may fall under it. Where a row's height depends on the Clinic's words, the budget uses a two-line worst case.

## 1. What it is

A page that ends: the app opens on what is new since the Member last looked, within the distance they would travel, and says when there is no more.

Today the app opens on a list of 161 Openings, of which 3 were first seen today, under three blocks of chrome (banner, greeting, waiting-period card). Two Members use it, one has a Device, and no Alert has ever been created, so the value is in "what appeared since I last looked". This concept makes that the home. The Member reads a handful of rows, taps "Caught up", and leaves. The full list, the Clinics, the Alerts and the Watches stay one tap further away. The Member's own waiting period sits on the home as one line, and can be used as a limit with one tap ("starts after December 18"). Nothing is worked out and shown that the Clinic did not say: the app only counts, orders and limits.

Considered and rejected, because they break a decided rule: "what a week of my time earns" (a figure GuineaPing worked out, not the Clinic's words), a calendar that draws each Opening's dates (dates are read only to apply a limit and are never shown), and a free-text "ask" box (it would need the app to read meaning out of the Clinic's words).

## 2. Navigation

Three tabs, in this order. The tab links carry `aria-current`. The avatar link in the top bar is removed.

1. **Since** (home). New Openings since the Member last looked, unread Alerts, and the one-line state of Pushes and sources. It is for scanning and for being caught up. The tab shows a number: new Openings plus unread Alerts.
2. **Openings**. Everything: the whole list with the distance limit, the Best deal order, filters, a "By Clinic" view, and set-aside Openings. It is for looking further than the home goes.
3. **You**. The Profile, Past studies and the Waiting period, Pushes (Devices), Watches, the Alert list, Members (Organiser only), Appearance, Tip, Leave. It is for setting up once and for the things used least.

Pages reached from these: the Opening page (a full page, not a pop-up, so Back closes it), the Alert list, an Alert, a Watch, the Watch editor, Profile, Past studies, Pushes, Members. Detail pages hide the tab bar and carry their own action bar at the foot.

## 3. Screens

### 3.1 Since (home)

For: what appeared since the last look, and the end of it. Order within it is Best deal (nearest, shortest stay, fewest follow-up visits, highest pay) unless the Member chose another order in Openings.

| y from top | Height | Block |
| --- | --- | --- |
| 0 | 48 | Top bar: "Since you looked" (the page title, the one H1) and, right, "Read 12 minutes ago" in small grey. |
| 48 | 44 | Waiting strip: "Waiting period until December 18, 2026" with a chevron; taps to Past studies. Absent when the Member has no Past study (none are recorded today), and then every block below moves up 44. |
| 92 | 36 | Count line: "2 new within 100 miles" at the left, "1 outside · Show" at the right. Without a ZIP code it reads "3 new" and the right side is empty. |
| 128 | 162 | **First real content.** Opening row 1 (worst case). |
| 298 | 140 | Opening row 2. |
| 446 | 96 | End block: "That's everything new within 100 miles." and a 44px "Caught up" button. A 64px guinea pig picture sits here only when nothing is new. |
| 550 | 56 | Alerts row: "Alerts · none unread" and a chevron. With unread Alerts this row is replaced by up to 2 Alert rows (see below) above the Opening rows. |
| 614 | 64 | Pushes row: "Pushes on at 2 Clinics" and the Clinic names on a second line. If this phone has no Device it reads "Pushes are off on this phone" with "Turn on". |
| 686 | 48 | Foot: "161 Openings at 27 Clinics · lists read 12 minutes ago". If ClinicalTrials.gov Checks are late (over a day) and the Member follows a Watch, a 36px amber line goes under the waiting strip, and it is on this page, Alerts and Watches only. |
| 748 | 64 | Tab bar. |

Opening row (shared piece, also used in Openings and in "Other Openings at this Clinic"): padding 12, pay line 28 (the Clinic's pay words, large), Clinic line 22 ("Fortrea · Madison, WI · 1 mile", with "New" in the same line for an Opening first seen after the last look), title up to 2 lines 44, one "facts" run up to 2 lines 44 (when, stay, who, in the Clinic's words, each only if the Clinic gave it), padding 12. The whole row is one 44px-or-taller tap target that opens the Opening page. There are no buttons on the row.

Alert row (only when unread Alerts exist; cap 2, then "N more Alerts" 48): 104 high. Update line first if the Alert has an Update (24), title 2 lines (44), "Nearest site Madison, WI, 3 mi · Phase 1" (22), Watch names (20). With 2 unread Alerts the first Opening row starts at 128 + 208 = 336.

First real content: 128px with a waiting strip, 84px without, at most 172px (waiting strip and a ZIP strip together, 44 each). Today it is 309px at best and 519px with the banner and cards.

Empty state (nothing new): the count line reads "Nothing new within 100 miles since Friday." and below it come "Nearest right now" and the top 2 Openings in Best deal order, so the first screen always has Openings on it. The same rows are never marked "New".

How "new" is decided: an Opening whose `firstSeenAt` is after the Member's last look, and not more than 7 days old. The last look moves when the Member taps "Caught up". It does not move by itself. Older ones are in Openings; the foot of the end block says "5 first seen earlier are in Openings", with the real count.

### 3.2 Opening page

For: judging one Opening, and acting on it. Reached from any Opening row, or from a Push for a new Opening (which opens this page, not the list).

| y | Height | Block |
| --- | --- | --- |
| 0 | 48 | Top bar: "Back" (restores the list and its place) and the small label "Opening". |
| 48 | 92 | H1: the Opening's title in the Clinic's words, up to 3 lines. |
| 140 | 28 | Clinic line: name · place · miles. |
| 168 | to 240 | The Clinic's fields in the Clinic's words, each with a small label: Pay, When, Stay, Who. Each present field is 44 to 66. A field the Clinic did not give is not drawn; one grouped line says so (section 5). |
| next | 56 | Push row: "Push me when {Clinic} lists a new Opening" with a switch. Not shown for a Clinic GuineaPing does not read; there a line says "You open this Clinic's list yourself". |
| next | 36 + rows | "Other Openings at {Clinic} · N" with the same rows, 2 shown and "N more" as a 44px row. |
| bottom bar | 108 | Sticky bar: "Open at Clinic ↗" (full width, 48, says it opens the Clinic's page in a new tab), under it "Keep" and "Not this time" and, when the entry has a study code, "Not for me" (44, equal widths). Pressing a set-aside action shows the shared Undo bar and returns to the list. |

### 3.3 Openings (everything)

For: looking past the home. The same rows as 3.1.

| y | Height | Block |
| --- | --- | --- |
| 0 | 48 | Top bar: "Openings". |
| 48 | 48 | Control row: "Best deal ▾" (opens a menu: Best deal, Top pay, Newest, Nearest; and the view: List, By Clinic), "Within 100 mi" (opens the distance choices, default is the Profile's travel distance), "Filters" (opens the existing start-date and follow-up-visit limits and "Healthy only"; today's folded filters, moved into a sheet). On a Member with a waiting period the sheet's first line is "Start after December 18, 2026". |
| 96 | 32 | Limit line: "Showing 3 of 161 · 158 are more than 100 miles away · Show". One line that always says how many are hidden by all limits together and a "Show" that lifts them. |
| 128 | 162 | **First real content.** Opening row 1, then rows as in 3.1. |

"By Clinic" view: a Clinic row is 64 (name, place, miles, "2 Openings", a Push switch). Under a Clinic: its rows, "2 set aside · Show" and "Take off my list". A Clinic that is not read shows "You open its list yourself ↗" and no rows. Clinics taken off are counted at the foot, with "Put back".

### 3.4 Alert list

Reached from the Alerts row on Since and from You. For: reading Alerts and notes (the Waiting period note arrives here).

| y | Height | Block |
| --- | --- | --- |
| 0 | 48 | Top bar: "Alerts". |
| 48 | 44 | Segmented control: "Unread" and "All". Newest first only; the "Nearest first" order is dropped (see section 8). |
| 92 | 104 each | **First real content.** Alert rows: Update line first, title 2 lines, one facts line, Watch names. A note is a 72px row with its own "OK" button, 44px high. |
| | 120 | Empty: guinea pig 64 and "No Alerts yet. Trials are checked for your 2 Watches; last checked 1 hour ago." |

The heading counts Alerts only. A note is not counted as an Alert.

### 3.5 Alert

For: judging one Trial. The actions never scroll away.

| y | Height | Block |
| --- | --- | --- |
| 0 | 48 | Top bar: "Back" and "Alert". |
| 48 | 56 | Update block, only if the Alert has an Update: what changed, in one line, tinted. |
| 48 | 88 | H1: the Trial's title, up to 3 lines. |
| 136 | 144 | Facts: kind, phase, ages and healthy volunteers; nearest site with distance and the others ("Also Dallas, Texas"); the Watch that found it, first posted date, NCT ID. |
| 280 | 32 | "Points to check" heading. |
| 312 | 80 to 100 each | Each Point to check: the study's line, then the Member's own fact. No verdict. |
| after | 56 | "Your note" field, under the Points. It is guarded: leaving with unsaved text asks first. |
| bottom bar | 108 | Sticky: "Open on ClinicalTrials.gov ↗" (48, says it opens in a new tab), and "Interested" and "Not for me" (44, toggles; pressing "Not for me" says it takes the Alert out of the list and stops its Updates, and shows Undo). |

### 3.6 Watches (from You)

Top bar 48 ("Watches", Back to You). "Following" heading 32, then rows 72: the Watch name, "12 Recent matches", and a Follow switch whose label is the Watch's name. Then "Other Members' Watches" 32 and rows. "New Watch" is a 48px button in a 64px sticky bar. First real content at 80. Unfollowing shows Undo. Failures show the shared failure line.

### 3.7 Watch

Top bar 48. H1 (the name) 40. Follow switch row 56, with "Edit" for the Owner. A folded "Search criteria" summary, 44. Then Recent matches, 88 each, first at 188. The three sentences of explanation go in a "How this works" fold at the foot. A stale or removed Watch shows a page with a heading and a "Back to Watches" button.

### 3.8 Watch editor

Top bar 48. Fields in this order, none folded: Name (80), Conditions (88), Keywords (88), ZIP code and distance (88), "Healthy volunteers only" (56), then a "More" fold for phase, kind, status, age, sex, Clinics. Hints are tied to their fields; an error shows under its field. "Fill in from my Profile" is run once, on a new Watch, as a visible line "Filled in from your Profile" that can be undone. A sticky 72px bar at the foot has the live count "12 Recent matches" and "Save". Leaving a changed form asks first. Ticking "Private" says in its label that it ends other Members' Follows.

### 3.9 You

Top bar 48 ("You"), the Member's email 28, then 64px rows, in this order: Profile ("ZIP 53703 · 100 miles"), Waiting period ("Until December 18, 2026"), Pushes ("1 Device · 2 Clinics"), Watches ("2 followed"), Alerts ("None unread"), Members (Organiser only), Appearance (an inline Light, Dark, Auto control), Tip, and at the foot a 56px "Leave GuineaPing" in plain text. The first row is at 76.

### 3.10 Profile

Top bar 48. Sections with a 32px heading each: "Where you'd go" (ZIP code, travel distance: 2 fields, 76 each), "About you" (birth year, sex), "Health" (conditions, healthy volunteer, height, weight, nicotine, last donation). A sticky 64px "Save" bar. A problem the server finds shows under its field. First real content at 80. Past studies are no longer on this page.

### 3.11 Past studies (the Waiting period)

Top bar 48. Waiting card 88: "Waiting period until December 18, 2026, from {study} ended {day}" and, under it, "Show only Openings that start after this" which sets the limit in Openings. Studies as 96px rows: the study's end day, last dose day, wait days; "Change" and "Remove" live in a menu named for the study. A sticky 64px "Add a past study" bar opens a sheet; a new entry appears at the top, scrolled into view and announced. With no Past study (0 today) the card is replaced by "Add a study to get a Waiting period" at 96.

### 3.12 Pushes (was Devices)

Top bar 48 ("Pushes"). State line 64, which looks at the browser's permission first: "On for this phone", "Off. Turn on", or "Blocked in this phone's settings" with where to change it. Device rows 88 ("Pixel · last sent …", with "Send test to Pixel" and "Remove Pixel"). "Clinics with a Push" list, 56 each with a switch. The name "Notifications" is not used; the page, the row and the title all say "Pushes".

### 3.13 Members (Organiser only)

Top bar 48. "Invite" field and button in a 112px block. Rows 64: email, since, "Remove {email}". What was done ("Invited x", "Removed y") shows in the shared bottom bar, not under the list.

### 3.14 Shared states (every screen)

- **Loading**: grey blocks the height of the rows to come, not the word "Loading…".
- **Failed**: one 88px block, "Couldn't load this. Check your connection." with "Try again" (44). Being offline says offline, not "You're not signed in". A signed-out page and a not-found page each have their own H1.
- **Feedback bar**: one 56px bar above the tab bar for "Set aside · Undo", "Kept · Undo", "Followed", and failures. It is announced.
- **Titles and focus**: each page sets `document.title` ("Since you looked · GuineaPing") and moves focus to its H1 on a route change.

## 4. The six jobs

Taps are counted from opening the app.

1. **Scan what's new.** Open the app: Since is the home, and the new Openings within the travel distance are the first content. **0 taps.** A look beyond the home: Openings tab, **1 tap**.
2. **Judge one.** Tap a row (1): the Opening page shows pay, when, stay, who, distance, and the Clinic's other Openings. "Open at Clinic" (2). **2 taps.** Points to check apply to a Trial, not an Opening, so they stay on the Alert page: Since, Alerts row (1), an Alert (2), then Open on ClinicalTrials.gov (3). The actions are on screen at once, so the step from judging to acting is 0 more taps.
3. **Keep track.** Tap a row (1), "Keep" (2); or "Not this time" or "Not for me" (2) with Undo. **2 taps.** Kept Openings are found in Openings with the "Kept" chip: **2 taps** (Openings, Kept). "Keep" is one new private mark beside the two set-aside marks; nothing else is stored.
4. **Be told.** Once, for this phone: the Pushes row on Since says "Pushes are off on this phone · Turn on" (1), "Turn on" (2). **2 taps.** Per Clinic: tap a row (1), the Push switch (2). **2 taps**, or "By Clinic" in Openings, the Clinic's switch: **2 taps**. When a Push comes, tapping it opens that Opening's page: **1 tap from the lock screen, 0 inside the app.** A Watch's Alert Push opens the Alert. With no Device, Since's Alerts row is where Alerts are read.
5. **Know when they're free.** The waiting strip on Since: **0 taps**. To change the dates or see which study: the strip (1). To use it as a limit: Openings, Filters, "Start after December 18, 2026": **3 taps**, or the same line on the Past studies page: **2 taps**.
6. **Set up once.** The ZIP strip on Since appears when there is no ZIP code (1 of the 2 Members is in that state): strip (1), type ZIP and miles, Save (2) = **2 taps**. From the tab bar: You (1), Profile (2), Save (3) = **3 taps**. A Past study: You (1), Past studies (2), "Add a past study" (3), Save (4) = **4 taps**.

## 5. Openings that don't say

The concept does not depend on dates, stays or pay, so no Opening is dropped for lacking them.

- **No date (128 of 161).** The digest and the list never need a date: "new" is `firstSeen`, which every Opening has. The "start after" limit (the one place a date is used) always shows an Opening with no date it can be sure of, as today, and the limit line says how many it hid ("Hiding 2 that start before December 18 · Show"). A date the app cannot read with a year (such as "1 to 5 Dec") is also always shown. The row simply has no "when" in its facts run. Nothing is drawn in its place.
- **No stay (92).** The facts run leaves the stay out. In the Best deal order an Opening with no stay words sorts after the ones that have them at the same distance (it does not count as short). The "no more than N follow-up visits" limit always shows an Opening that does not say. On the Opening page the Clinic's fields it did not give are named in one line.
- **No pay (15).** The pay line of the row reads "Pay not listed" in grey, not a dash and not "$0"; a pay of "TBD" is shown as the Clinic wrote it. In Best deal, pay is the last key, so no-pay Openings sort after the others at equal distance, stay and visits. In Top pay they come last.
- **The "Doesn't say" line.** On the Opening page one line under the Clinic line reads "The Clinic's list doesn't say: pay, when, stay, who it's for." and, below it, "Open it at the Clinic to find out." For an Opening that gives nothing but a title (Medpace's "Have You Previously Taken, or Are Currently Taking a GLP-1 Medication?" in CONTENT row 6), the page is that and the "Open at Clinic" button, which is the honest state.
- **No study code.** "Not for me" is not drawn; "Not this time" is. One line says why.
- **Who it's for.** 86 say "healthy"; the concept does not filter on it by default, and "Healthy only" in Filters keeps Openings that don't say, as today.

## 6. Carried over

- **Distance limit.** The "Within N mi" control on Openings, defaulting to the Profile's travel distance and kept on the device like the existing start-date and follow-up limits. It applies to Since as well. Both always say how many they hide and give "Show". With no ZIP code the control is absent and the ZIP strip is shown. A Clinic's distance exists for all 27 Clinics once there is a ZIP code.
- **Best deal order.** Nearest, shortest stay, fewest follow-up visits, highest pay. The default order of Since and of Openings, chosen from the "Best deal" menu there. The number of follow-up visits and the highest pay are read to order only and not shown, as the glossary says.
- **An Alert's actions on screen.** The sticky 108px bar on the Alert page (3.5): Open on ClinicalTrials.gov, Interested, Not for me, with Undo and the plain statement of what "Not for me" does. The same bar pattern serves the Opening page.
- **Titles, focus, Back.** One H1 and one `document.title` per screen; focus goes to the H1 on a route change and the change is announced; tab links carry `aria-current`; "Back" is the same word on every detail page. The Opening page and the Alert are routes, so Back returns to the list with its order, limits and scroll place kept (in router state, not reset to "All, Newest"). The Opening page and the Alert note guard unsaved text.

## 7. Rules it breaks

None.

Near misses and how they are kept inside the rules:
- The "last look" mark and the "Kept" mark are the Member's own and seen by no one else.
- The waiting strip shows the date the Waiting period ends, which the glossary says the app works out from the Member's own dates. It never says an Opening starts inside it. It only offers a limit ("start after December 18, 2026"), which hides Openings with a count, and the dates it reads are never shown.
- The "New" label and the counts are counts of what the app has seen, not claims about the study.
- "Pay not listed" and the "doesn't say" line are said about the Clinic's list, not about the study.
- No new source is read.

## 8. What it takes away

- **The greeting card (128px) and its "13 new Openings today" picture.** Its job is done by the count line (36px). The guinea pig remains, small, in the end block and empty states. Who would miss it: the Member who liked the picture; the "Top pay right now $44,900" line goes, and Top pay is one menu choice away.
- **The banner of late Checks on every page.** It shows only where Trials matter (Since when a Watch is followed, Alerts, Watches). The Member with no Watches will never see it. Who would miss it: a Member who followed no Watch and wanted to know the Checks were late; they don't use them.
- **The separate waiting-period card.** It is a 44px strip. Who would miss it: nobody; it has no Past studies behind it today.
- **Alerts and Watches as tabs.** Alerts moves to an Alerts row on Since (and a badge on the Since tab) and to You. Watches moves to You. A Member who opens the app to look at Alerts needs 1 tap more. Who would miss it: the 2 Members with 3 Watches and 4 Follows, who need 2 taps (You, Watches) where they needed 1. Once an Alert exists, the badge is on the first tab.
- **The "Nearest first" order of Alerts.** It dropped notes and no Alert has been created, so nobody has used it.
- **The Settings tab name and the avatar link.** Replaced by You; the avatar was a 36px target labelled "Settings", like the tab.
- **The four sort chips and "Filters" as separate pills on the Openings page.** One "Best deal ▾" menu holds the orders and the view.
- **Past studies on the Profile page.** They move to their own page, so Save isn't 1,542px down.
- **"Notifications" and "Devices" as names.** Both become "Pushes".

## 9. Shipping in slices

Each step goes live alone; the app has its four tabs until slice 7.

1. **Shared pieces and chrome.** Titles, focus, `aria-current`, Back keeping place, the loading blocks, the failure line with "Try again", the feedback bar, type and spacing tokens, "Pushes" naming. No layout change. Fixes faults 4, 5 and 6 of the critique.
2. **Clear the top of Openings.** Late-Check banner only where Trials matter; waiting-period card becomes the 44px strip; greeting becomes the count line; Alert actions move to the sticky bar. First Opening moves from 309 or 519px to 128px. Still four tabs.
3. **The planned limits.** The distance limit and the Best deal order in Openings, with the "hiding N · Show" line. Reads no new data.
4. **The Opening page.** A route per Opening, opened by tapping a row; the row loses its buttons; Back keeps place; the Push-per-Clinic switch is on the page; "doesn't say" line.
5. **Since.** A new first tab: new Openings from `firstSeenAt` after the Member's last look. First version keeps the last look on the device (no server change), the second moves it to the Member's row so a second Device agrees. The app opens on it for the Organiser first, then everyone.
6. **Keep.** One new private mark and the "Kept" chip. Optional and independent.
7. **Move Alerts and Watches under You.** The tab bar becomes Since, Openings, You, with the unread badge on Since. Profile, Past studies and Pushes split into their own pages in the same step. The manifest description changes from "Alerts when a new clinical trial matches a Watch you follow" to words that fit.

## 10. Risks

1. **A quiet home.** With 2 Members and 3 Openings first seen today across 161, the home may be one row, or none, most days, and limits stacked on it (distance, start date, follow-up visits) can empty it. A Member could read an empty page as a broken app. Guards: the count line always says how many are hidden and how to show them; the empty state fills with the 2 best Openings right now; the end block says when the Clinic lists were last read.
2. **The "last look" mark.** If it moves by itself, a Member who opens the app and puts the phone down loses what was new. If it moves only on "Caught up", a Member who never taps it sees the same rows every day. The cap of 7 days, the "first seen earlier" count and a tap that is easy to find are the only guards; whether it is held per Device or per Member is open until slice 5.2 shows how often a second Device is used (today 1 Member has 2 Devices).
3. **Burying Trials.** Alerts and Watches are what the app was made for and the manifest still says so, but there have been 0 Alerts from 177 Checks, so the tab space is not earned yet. If Trials begin to produce Alerts, Members must still find them at once: the badge on Since and the Alert rows above the Opening rows are meant to do that, and are the first thing to test with the 2 Members after slice 7.

## 11. Three screens to draw

Member in all three: Madison, WI (ZIP 53703), 100 miles, healthy volunteer, in a waiting period until December 18, 2026, Push on at Fortrea Madison and AbbVie, 2 Watches, no unread Alerts.

### Screen 1: Since (what a Member sees on opening the app)

From CONTENT.md rows 1 and 3, and the small facts. Budget (sums to 734 of the 748 above the tab bar):

1. Top bar, 0 to 48: "Since you looked"; at the right "Read 12 minutes ago".
2. Waiting strip, 48 to 92: "Waiting period until December 18, 2026" and a chevron.
3. Count line, 92 to 128: "2 new within 100 miles" at the left; "1 outside · Show" at the right.
4. Row 1, 128 to 290, **row 1 (Fortrea, Madison, WI)**: pay "$22,524 to $23,132"; Clinic line "Fortrea · Madison, WI · 1 mile" with the label "New"; title "Clinical Research Study for Adults on GLP-1 Medication" (2 lines); facts run "1 stay of 4 to 8 nights & 12 to 16 outpatient visits · Age 18-70" (2 lines). The row's When field is empty, so nothing is drawn for it. The study code is not shown.
5. Row 2, 298 to 438, **row 3 (AbbVie, Grayslake, IL)**: pay "$4,200"; Clinic line "AbbVie · Grayslake, IL · 85 miles" with "New"; title "Champagne"; facts run "13 or 14 December 2026 · Overnight · Men and Women, Age 18-45, BMI 18-32" (2 lines). Best deal puts row 1 first because it is nearer (1 mile against 85).
6. End block, 446 to 542: "That's everything new within 100 miles." and a "Caught up" button. No "first seen earlier" count line is drawn, because the content pack gives no such count.
7. Alerts row, 550 to 606: "Alerts · none unread" and a chevron.
8. Pushes row, 614 to 678: "Pushes on at 2 Clinics" and, under it, "Fortrea, AbbVie" (small grey).
9. Foot, 686 to 734: "161 Openings at 27 Clinics · lists read 12 minutes ago".
10. Tab bar, 748 to 812: "Since" (selected, no number), "Openings", "You".

### Screen 2: Opening page for CONTENT row 6 (nothing the Clinic says but a title)

This shows the "doesn't say" state, a Clinic with other Openings (rows 4 and 5), and a read Clinic whose Push is off. Budget: 796 of 812, the bar included.

1. Top bar, 0 to 48: "Back", and the small label "Opening".
2. H1, 48 to 140: "Have You Previously Taken, or Are Currently Taking a GLP-1 Medication?" (row 6 title, 3 lines).
3. Clinic line, 140 to 168: "Medpace · Cincinnati, OH · 372 miles" (row 6: Clinic, place, miles).
4. Doesn't-say block, 176 to 264: "The Clinic's list doesn't say: pay, when, stay, who it's for." and "Open it at the Clinic to find out." Row 6 has a dash in Pay, When, Stay, Who and Code, so none of them is drawn. Leave out "first seen" (the pack only says 4 to 37 days ago for this row).
5. Push row, 272 to 328: "Push me when Medpace lists a new Opening", switch off.
6. Heading, 336 to 372: "Other Openings at Medpace · 5".
7. Row 4, 372 to 484 (112): pay "$27,350 - Study Calendars Available"; title "Healthy Adults, Ages 18-65, $27,350" (the Clinic line is left out here, as it is the same Clinic).
8. Row 5, 492 to 604 (112): pay "$11,750 - Study Calendars Available"; title "Healthy Men and Women, Ages 21-60, $11,750".
9. "3 more" row, 612 to 656: "3 more at Medpace" with a chevron. The 5 is 6 Medpace Openings minus this one; 3 is 5 minus the 2 shown.
10. Note, 664 to 688 (drop this first if the drawing is tight): "No study code on this entry, so it can only be set aside this time."
11. Bar, 688 to 796: "Open at Clinic ↗" (full width, primary); under it "Keep" and "Not this time" (two buttons; no "Not for me" because row 6's Code is a dash).

### Screen 3: Alert (the One Alert in CONTENT.md)

The Alert's actions on screen. Budget: 784 of 812, the bar included; if it does not fit, the bar is cut to 96 and the Points' gaps to 6.

1. Top bar, 0 to 48: "Back" and "Alert".
2. H1, 48 to 136: "A Study of the Safety and Blood Levels of XR-204 in Healthy Adults After Single and Repeated Doses" (3 lines).
3. Facts, 136 to 280, three short blocks of 2 lines each: "Recruiting now · Phase 1 · Tests a drug · Ages 18–55 · Healthy volunteers welcome"; "Nearest site: Madison, Wisconsin, 3 mi. Also Dallas, Texas."; "Found by the Watch "Drug studies near me". First posted November 20, 2026. NCT07990001."
4. Heading, 280 to 312: "Points to check".
5. Point 1, 312 to 392: the study's line "Body mass index (BMI) between 18.5 and 32.0 kg/m2"; the Member's fact "Your BMI: 25.8".
6. Point 2, 400 to 480: "Non-smokers who have not used nicotine-containing products for at least 3 months"; "You said you don't use nicotine".
7. Point 3, 488 to 588 (100): "Donation of blood or plasma within 56 days before the first dose"; "Your last donation: October 20, 2026, 40 days ago".
8. Point 4, 596 to 676: "Participation in another clinical study within 30 days before the first dose"; "Your last study ended November 18, 2026". No verdict on any point.
9. Bar, 676 to 784: "Open on ClinicalTrials.gov ↗" (full width, primary), and under it "Interested" and "Not for me" (two buttons, neither pressed).

Rows of CONTENT.md used across the three screens: Openings 1, 3 (screen 1), 4, 5, 6 (screen 2); the One Alert (screen 3); the small facts (screens 1 and 2).
