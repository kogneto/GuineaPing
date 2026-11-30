# My Clinics

Concept: "Places first". Written 2026-11-30 against the brief in `docs/research/ui-redesign-brief.md`.

Sizes used below: a 375×812 phone. The app bar is 52px at the top. The tab bar is 66px at the bottom,
so a screen with a tab bar has 694px of room between them (52 to 746). Heights are rough, to place
content, not to build from.

## 1. What it is

The app opens on your Clinics, nearest first, and each Clinic says what is new there and has its own Push switch.

Every Opening is seen inside its Clinic: the Clinic's name, place and distance are always on it, and Back
returns to the Clinic. The one thing that crosses Clinics, the best-paid Opening anywhere, is a single
row at the top of Home that opens a list of all Openings. Trials (Alerts and Watches) move to one
tab beside Clinics, and everything personal moves to a third. The reasoning: 7 Clinic Pushes are on, all by
one Member, while 0 Alerts have ever been created. The thing people use is "tell me when this
Clinic lists something", so the Clinic, not the Opening, is the unit the app is built around.

## 2. Navigation

Three tabs in the bottom bar. The tab names are the app's own nouns.

| Tab | What it is for |
| --- | --- |
| **Clinics** (opens here) | Your Clinics nearest first, what is new at each, the Push switch for each, and the way to every Opening: a Clinic's page, or "All Openings" for the cross-Clinic list. |
| **Trials** | Alerts and Watches, in one place, as two segments: "Alerts" (the Alert list) and "Watches". The late-Check line shows here only. A count of unread Alerts sits on the tab. |
| **You** | Your waiting period, Pushes (this phone, your Clinics, your Devices), your Profile and Past studies, Appearance, Members (Organiser only), Tips, Leave. |

Below the tabs:

- Clinics goes to a Clinic page, then to an Opening page. Back says where it goes ("← Clinics", "← Fortrea").
- Home also goes to All Openings, from the Best paid row or the "Beyond your distance" band.
- The tab bar stays on Home, Clinic page, All Openings and every list. It is replaced by a pinned action bar on an Opening page and on an Alert page, so the actions are always on screen.
- Old links keep working (`/alerts/:id`, `/watches`, `/settings`, `/clinics`) and go to the new place, so Home Screen installs and Pushes already sent still open.

## 3. Screens

Notation: `y0–y1 (height)` is where the block sits on the phone.

### 3.1 Clinics (Home), Member with a ZIP code

For: scanning what is new, where, and switching a Clinic's Push. Replaces the Openings page as the front door.

1. 0–52 (52) App bar. "Clinics" as the page title, left. "Read 12 min ago" right, small and grey (it replaces the late-Check banner, which is about ClinicalTrials.gov and is moved to Trials).
2. 52–100 (48) Two chips. "Within 100 mi ▾" is the distance limit; it opens a short list (25, 50, 100, 200, Any distance). "Waiting until Dec 18" is shown only when a Past study gives a waiting period, and opens it in You. With none, the chip is not there.
3. 100–198 (98) "Best paid anywhere" row. Small label, the pay in the Clinic's words in large type, then Clinic · place · miles, then the Opening's title on one line. Opens All Openings in Top pay order at Any distance (see 3.5).
4. 198–230 (32) Band label: "Within 100 miles · 2 Clinics · 3 Openings".
5. 230–376 (146) Clinic card, read Clinic. Name and a Push switch (44×44 target, labelled "Push for Fortrea, on"), place · miles, "2 Openings · 1 new today", then the newest Opening as a two-line snippet: its pay and title in the Clinic's words. The card opens the Clinic page; the snippet opens that Opening.
6. 382–528 (146) A second Clinic card, the same.
7. 534–574 (40) Band label: "Beyond 100 miles · 25 Clinics · 158 Openings". The count is the limit saying what it hides.
8. 574–638 (64) Clinic row, not read. Name, place · miles, and "Not read · open its list ↗". No Push switch, no snippet. Smaller on purpose.
9. 638–694 (56) "Show 24 more Clinics beyond 100 miles ›". Opens the rest of the band in place, nearest first, 64px each.
10. 746–812 (66) Tab bar.

First real content: the Best paid row at 100px. The first Clinic card is at 230px.

Below the first 812px, in order: more of the band, then "N Clinics taken off your list · Put back" (only when N is more than 0).

Conditional blocks, each shown only when it applies, each one line (40px), placed under the chips and pushing the rest down:
- "1 new Alert ›" when an Alert is unread. Live count today: 0.
- "Turn on Push for this phone ›" when the Member has a Clinic Push on or has just asked for one and this phone has no Device. Live: 1 of 2 Members has a Device.

### 3.2 Clinics (Home), Member with no ZIP code

For: starting with nothing set. 1 of 2 Members has a ZIP today, so this is half of the live Members.

1. 0–52 (52) App bar, same.
2. 52–242 (190) "Where are you?" card. One sentence: "Give a ZIP code and Clinics are put nearest first." A ZIP field and a Save button in one row (48). Under it a second row of distance choices as chips (25, 50, 100, 200, Any; 40) and a "Not now" link (40). Save needs only the ZIP. Distance is optional and can be set later from the chip that then appears.
3. 242–274 (32) Band label: "Your Clinics · 27 · 161 Openings". No limit is applied, so nothing is hidden.
4. 274–420 (146) Clinic card, a read Clinic with something new today, no miles.
5. 426–572 (146) The next card.
6. 578–724 (146) The next card. Cards run on below the fold.
7. 746–812 (66) Tab bar.

Order with no ZIP: Clinics with a new Opening today first, then the rest by name. The Best paid row is shown under the card (it needs no ZIP), without miles. Saving a ZIP writes the Profile's ZIP code and the page re-sorts at once and says "Sorted nearest first from 53703".

### 3.3 Clinic page

For: seeing one Clinic whole: its Push, what is new, what is on its list, and what is set aside. Same page for every Clinic.

1. 0–52 (52) Back "← Clinics".
2. 52–112 (60) Clinic name as the page title, with place · miles under it.
3. 112–184 (72) Push panel for a read Clinic: switch and the words "Push me when Fortrea lists a new Opening", with "On" or "Off" in text as well. When this phone has no Device, the switch asks for it right there (see job 4).
4. 184–224 (40) "Read 12 minutes ago · Open Fortrea's list ↗".
5. 224–264 (40) Order chips: "Newest first" (default), "Best deal".
6. 264–296 (32) Section label "New today · 1".
7. 296–452 (156) Opening row: pay (large), title (2 lines), one line for the stay (2 lines at most), who. A line is left out when the Clinic's list doesn't say it. No buttons on a row.
8. 452–484 (32) Section label "Earlier · 1".
9. 484–640 (156) Opening row.
10. 640–696 (56) "Set aside here: 0 · Take Fortrea off my list". Counts say how many are set aside and open them; "Take off" asks first as it does today.
11. 746–812 (66) Tab bar.

A Clinic that is **not read**: the Push panel and sections are replaced by a 96px block saying "GuineaPing doesn't visit this Clinic's site, so it can't say what is new or send a Push. Open its list yourself." with a primary "Open its list ↗" (48), then a 72px row "Watch for its Trials on ClinicalTrials.gov ›" which opens the Watch editor with this Clinic filled in as Search criteria (a Clinic is a valid narrowing). A Clinic with **no list address**: the same, but the button reads "No list address yet" and is off. A Clinic whose site **refused** GuineaPing: "Reading stopped. The Openings below were last read 3 days ago." above the sections.

### 3.4 Opening page

For: judging one Opening, in its Clinic's context, and acting on it. The pinned bar means no action sits at the foot of a long page.

1. 0–52 (52) Back "← Fortrea".
2. 52–108 (56) Clinic strip: name · place · miles, and the Clinic's Push switch at the right.
3. 108–176 (68) "Pays" label and the pay in large type.
4. 176–256 (80) Title, up to 3 lines.
5. 256–316 (60) "When", then the Clinic's words, or "Not listed on the Clinic's list."
6. 316–396 (80) "Stay", the same way.
7. 396–456 (60) "Who it's for", the same way.
8. 456–488 (32) "First seen today · Clinic code 781236 3" (small).
9. 488–552 (64) Waiting period line, when the Member has one: "Your waiting period ends December 18, 2026." Beside the "When" row, the Member's own fact next to the Clinic's words, with no verdict. Shown only when there is a Past study.
10. 688–812 (124) Pinned action bar: "Open at Clinic ↗" (primary, 48, says it opens a new tab), then "Keep" and "Set aside" side by side (44 each).

"Set aside" opens a short sheet with two plain choices and one line each: "Not this time — only this entry as it stands" and "Not for me — this study at this Clinic, now and later". An entry with no study code shows only "Not this time", with the line "This entry has no study code." No tab bar here. The sheet has Undo after.

### 3.5 All Openings

For: the cross-Clinic list: best paid anywhere, best deal, newest. Every row still names its Clinic, place and miles.

1. 0–52 (52) Back "← Clinics".
2. 52–108 (56) Title "All Openings".
3. 108–156 (48) Order chips: "Top pay", "Best deal", "Nearest", "Newest". Entered from the Best paid row: "Top pay" and Any distance, for this view only; the stored limit is not changed.
4. 156–196 (40) Limit line: "Any distance · 161 Openings" or, with the limit on, "Within 100 mi · 3 shown · 158 hidden · Show all". This line is the one that says how many a limit hides.
5. 196–240 (44) "Filters" fold: when it starts, follow-up visits (today's two limits, kept on this phone).
6. 240–368 (128) Opening row: pay, "Clinic · place · miles", title (2 lines), one fact line. First real content here.
7. 368–746 Further rows, 128 each.
8. 746–812 (66) Tab bar.

The list is long, so a "Back to the top" link is not needed: Back from an Opening returns to the same place (see section 6).

### 3.6 Trials: Alerts

For: the Alert list, with Updates visible. Same data as today.

1. 0–52 (52) App bar "Trials".
2. 52–100 (48) Segments "Alerts · 0 unread" and "Watches".
3. 100–140 (40) Late-Check line, only when Checks are late, with a Try again link. It is no longer on every page.
4. 140–260 (120) Alert row. Title two lines at most. A line "Update: started recruiting" first, in normal weight, when there is one. "Nearest site: Madison, Wisconsin, 3 mi". "Found by Drug studies near me". No Phase 1 explanation.
5. 260–746 More rows, 120 each. A note counts apart from Alerts in the heading.
6. 746–812 (66) Tab bar.

The Alert page (`/alerts/:id`): 0–52 Back "← Trials"; 52–136 (84) title; 136–192 (56) the line of facts; 192–216 (24) nearest site and distance, "Also Dallas, Texas"; 216–240 (24) found by and first-posted date; 240–456 (216) "4 Points to check" with two rows shown (92 each) and "Show all"; 688–812 pinned action bar: "Open on ClinicalTrials.gov ↗", "Interested", "Not for me" (the bar says what Not for me does: takes it out of the list and stops Updates). The note field is below the Points to check, and Back warns when it has unsaved text.

### 3.7 Trials: Watches

For: seeing, following and making Watches.

1. 0–52 (52) App bar "Trials". 52–100 (48) segments, "Watches" selected.
2. 100–196 (96) Watch row: name, criteria in one line, and a switch labelled with the Watch's name ("Follow Drug studies near me"). Unfollowing shows Undo.
3. 196–292 (96) Next Watch row. "New Watch" is a 48px button after the last row, and a "+" in the app bar.

The Watch page and Watch editor stay as they are in content. Changes: the editor's Save bar is pinned at the bottom with the error beside the field, the preview is a "Preview (12 Trials)" row that opens a sheet, and a new Watch opened from a Clinic page starts with that Clinic filled in.

### 3.8 You

For: everything personal, once.

1. 0–52 (52) App bar "You".
2. 52–148 (96) Waiting period card, only with a Past study: "Waiting until December 18, 2026" and "Past studies ›".
3. 148–236 (88) Row "Pushes · On at 2 Clinics · this phone on ›".
4. 236–324 (88) Row "Profile · ZIP 53703, 100 miles ›".
5. 324–400 (76) Row "Appearance", with Match this device / Light / Dark as chips.
6. 400–476 (76) Row "Members · 2" (Organiser only).
7. 476–552 (76) Row "Tips".
8. 552–608 (56) "Leave GuineaPing".
9. 746–812 (66) Tab bar.

Profile and Past studies are two screens, not one 2,959px page: Profile (the facts, with Save pinned) and Past studies (the list first, "Add a study" at its head, each study with its own Change and Remove naming the study).

### 3.9 Pushes (opened from You)

For: all the Push settings in one place; Clinic Pushes are the main thing on it.

1. 0–52 (52) Back "← You". 52–108 (56) title "Pushes".
2. 108–204 (96) "This phone" block: "Push is on for this phone" with a Send test button, or "Push is off" with "Turn on Push". It reads whether the browser has blocked Pushes and says so before the Member presses anything.
3. 204–236 (32) Label "Clinic Pushes · 2 on of 27".
4. 236–324 (88) Rows, Clinics with a Push on first, then nearest first, each with its switch. The not-read Clinics are in the list, greyed, with "Not read, so no Push".
5. After the Clinics: "Your Devices · 2" and one row per Device with Send test and Remove, each naming the Device.

### 3.10 Shared states (all screens)

- Loading: a grey outline of the screen's blocks in place, never the bare word "Loading…".
- Failed: one block with the reason in words, a "Try again" button, and the Back link kept. Offline says so.
- Empty: a sentence saying which list is empty, and what to do. Example: "Nothing set aside at Fortrea."
- A change that worked or failed is said once in a short bar with Undo where it can be undone, and is read out.
- Not signed in, removed, not found: each has its own heading.

## 4. The six jobs

Taps are counted from the app already opened on Home, for the Member in `mock/CONTENT.md` unless said otherwise. "0" means it is on Home already.

| Job | Steps | Taps |
| --- | --- | --- |
| 1. Scan what's new | Look at Home: each Clinic within your distance says how many Openings are new today and shows the newest one's pay and title. For what is new at far Clinics: Best paid row (1), then the "Newest" chip (2). | 0 for Clinics within your distance. 2 for all Clinics. |
| 2. Judge one | Tap the snippet on a Clinic card to open that Opening, in its Clinic, with pay, When, Stay, Who and the Member's waiting period beside it. From a Clinic's list instead: Clinic (1), Opening (2). To go on to the Clinic's page: "Open at Clinic". | 1 from a snippet. 2 from a Clinic list. 2 to be on the Clinic's own page. |
| 3. Keep track | On the Opening page, "Keep" (needs a new Member-only mark, see 7). Kept Openings show first on their Clinic's page, and as a "Kept" chip in All Openings. To set aside: "Set aside", then one of two choices. | Keep: 2 from a snippet. Set aside: 3 from a snippet. Today it is 1 or 2 on the row, so this is a cost. |
| 4. Be told | Turn a Clinic's Push on with the switch on its card. If this phone has no Device, the switch opens a short sheet "Turn on Push for this phone", then the phone's own Allow prompt. A Push for one new Opening opens that Opening. More than three at once make one Push, which opens Home. A Watch: Trials (1), Watches (2), its Follow switch (3). | Clinic Push, phone ready: 1. First time: 2, then the phone's Allow. Receiving: 1 tap on the Push. Watch Follow: 3. |
| 5. Know when they're free | The "Waiting until Dec 18" chip is on Home. Tapping it opens the Past studies. With no Past study there is no chip; You has a "Past studies" row to add one. | 0 to see. 1 for the Past studies. |
| 6. Set up once | ZIP: on the no-ZIP card, type it and Save (2). Distance: the chip (1) and a choice (2). Facts: You (1), Profile (2), then the fields. Past study: You (1), Past studies (2), Add (3). Device: You (1), Pushes (2), Turn on Push (3). | ZIP 2. Distance 2. Facts 2 to open. Past study 3 to open. Device 3. |

Uses of live counts: 1 Profile has a ZIP, so the no-ZIP card is the first thing half of the Members see. 0 Past studies are recorded, so the chip is not there for either live Member.

## 5. Openings that don't say

Nothing is hidden for not saying. Each gap is shown as "not listed" where the Member is judging, and is left out where a line would only repeat the gap.

**128 give no date (33 do).**
- The concept never orders or groups by date. "Newest first" is by when GuineaPing first saw it.
- Clinic page rows and snippets leave the date out when there is none.
- The Opening page's When row says "Not listed on the Clinic's list." and, with a Past study, shows the Member's waiting period under it.
- The time limit (today's "starts in a timeframe", under Filters) keeps its rule: an Opening with no sure date is always shown, and the Filters fold says "Includes 128 that give no date."

**92 give no stay (69 say something, about 65 of them nights or visits).**
- Rows leave out the stay line when there is none. The Opening page says "Not listed on the Clinic's list."
- In Best deal order, Openings at the same Clinic are ordered by shortest stay, then fewest follow-up visits, then highest pay. One without a stay goes after those that give one at that Clinic. It is only placed, never hidden, and the order line says so: "Openings that don't say how long come last at each Clinic."
- The numbers read from the words are used only to order or limit. They are not shown.

**15 give no pay (146 say something, a few only "TBD").**
- The pay slot of a row says "Pay not listed" in the small grey type, in the same place as the large figure, so rows line up. "TBD" is shown as the Clinic wrote it.
- In Top pay order they come last. They never take the Best paid row, which uses the highest figure read from the words and shows the Clinic's wording.
- An Opening with all of pay, when, stay and who missing (rows 6 and 12 in the sample) shows its title and code, "Pay not listed", and the "Open at Clinic" link. That is the truth of the entry, and the Opening page says nothing more.

Nothing leans on "healthy": 86 Openings say it and 75 don't, and "Who it's for" is only the Clinic's words.

## 6. Carried over

- **Distance limit.** The "Within 100 mi" chip on Home. It starts at the Profile's distance and is kept on this phone, like the two limits already there. It cuts Home into "Within" and "Beyond" bands with the Openings counted in each (Beyond is 25 Clinics and 158 Openings for the sample Member), and it applies in All Openings with the "N shown · M hidden · Show all" line. With no ZIP there is no limit and the chip is not shown. Entering All Openings from the Best paid row is at Any distance, for that view only.
- **Best deal order.** A chip in All Openings, and on the Clinic page. Nearest, then shortest stay, then fewest follow-up visits, then highest pay. Distance belongs to the Clinic, so across Clinics it puts the nearest Clinic first, and the other three decide order inside each Clinic. That is why the order is on the Clinic page too.
- **An Alert's actions on screen.** A bar pinned to the bottom of the Alert page: "Open on ClinicalTrials.gov ↗", "Interested", "Not for me", with a line saying what Not for me does and an Undo. An Opening page has the same kind of bar.
- **Titles, focus, Back.** Each screen sets its own page title: "Fortrea · Clinics · GuineaPing", "$22,524 to $23,132 · Fortrea · GuineaPing", "Alerts · Trials · GuineaPing". On a page change, focus goes to the page's heading, which is announced. Tab links carry `aria-current`. The back link names its parent and is at least 44px tall. List choices (distance, order, filters, segment) are kept in the page's address (for example `?within=100&order=pay`), so Back returns to the same view and the same place in the list. The Alert list no longer resets to "All, Newest first" on Back.

## 7. Rules it breaks

None of the decided rules.

- Clinic wording is shown as written. Snippets and rows may cut a line short on screen, and the full text is on the Opening page. The figures shown are counts (Openings, Clinics, hidden) and the Clinic's own wording. The "Best paid anywhere" row is chosen by the highest figure read from the words, which ADR 0003 allows for ordering, and it shows the words.
- Nothing is hidden silently: every limit and every collapsed band says how many it holds and how to open them.
- The waiting period under "When" is the Member's own date beside the Clinic's words. It never says whether they can join.
- Marks, Keeps, Pushes and the Clinics taken off are the Member's alone.
- No new source. Plain words: "Pushes" replaces "Notifications" and "Devices" as the name of the page.

Decisions that are not rule breaks, which the owner should still make:
1. "Keep" is a new Member-only mark on an Opening. Today there are only the two ways of setting aside, so "keep track" has no way to keep. This needs one new stored value.
2. The tab bar goes from four tabs to three, and Alerts and Watches share one. 0 Alerts have been created and 177 Checks in 7 days found nothing, so this gives them less room. They still reach Pushes and a count on the tab.
3. The tab bar is hidden on an Opening page and an Alert page.

## 8. What it takes away

From today's app, and who would miss each:

- The Openings page as the front door, with its long list of all Openings and the By Clinic, Nearest, Newest and Top pay chips. All of it is still there as "All Openings", one tap away. Missed by a Member who scans pay across every Clinic each day: they now start with 1 more tap.
- The greeting card "13 new Openings today" with its picture (128px). Replaced by "new today" on each Clinic card and by the Best paid row. The owner may miss the picture; it can stay on empty states.
- The "Top pay right now" line in that card. It is now the Best paid row.
- The late-Check banner on every page (88px). It stays on Trials, where it applies. A Member who relied on seeing it everywhere would miss it.
- The waiting-period card (98px) on Home. It is a chip (48px).
- "Not this time" and "Not for me" buttons on every row. They are on the Opening page, behind "Set aside", so setting aside costs 3 taps from a snippet and not 1 or 2. Missed by a Member who clears the list quickly. Today 0 Openings are set aside and 0 Clinics taken off, so the live loss is none.
- The separate Alerts and Watches tabs. Missed by anyone who reaches a Watch in one tap.
- The Settings tab and its name, and the avatar link in the top bar (it was labelled "Settings", like the tab).
- The words "Notifications" and "Devices" as a page name.

## 9. Shipping in slices

Each step can go live alone; the rest of the app keeps working. Old addresses stay.

1. **Shared pieces.** Page titles, focus on change, `aria-current`, the loading, failed and empty patterns, the pinned bar. No layout moves. Fix the manifest line, which still says "Alerts when a new clinical trial matches a Watch you follow." Fixes most of fault 4 and 6 at once.
2. **Move the late-Check banner and the waiting-period card.** The banner shows on the Alerts and Watches pages only; the card becomes a chip. The old Openings page gains about 300px of content at once.
3. **The Alert page's pinned action bar.** Independent of anything else.
4. **The Clinic page** (a new address). Link to it from each Clinic name on today's Openings page. It carries the Push switch, the sections and the set-aside counts. Today's page is untouched.
5. **Distance limit and Best deal order** on today's Openings page. This page becomes "All Openings" without changing again.
6. **The Opening page** with its pinned bar; rows link to it. "Set aside" moves behind it. Pushes for new Openings open it.
7. **The new Home** at the start address, with the no-ZIP card and Best paid row. The tab bar becomes Clinics, Trials, You in the same release. Old addresses redirect. This is the step the Member sees.
8. **Trials tab and You tab:** merge Alerts and Watches, move Profile and Past studies to two screens, add the Pushes screen with the Clinic switches and a read of whether Pushes are blocked.
9. **Keep** (the new mark), last, because it needs a stored value and an owner decision.

## 10. Risks

1. **Home looks empty.** With a 100-mile limit, the Member in the sample sees 3 of 161 Openings, in 2 Clinics, and the best-paid Openings are at Clinics 372 miles and more away (Medpace $27,350 at 372 miles). They may think nothing is on offer. Mitigation: the Beyond band says "25 Clinics · 158 Openings" on the first screen and the Best paid row ignores the limit. If Members still don't open it, the default for a Member with a distance should be Any distance, with the chip showing it.
2. **One more level for people who scan across Clinics.** An Opening is 1 or 2 taps from Home and not 0, and setting aside is 3 taps. The Member who uses the app most (7 Clinic Pushes on) probably benefits; one who reads the whole list each day loses. Mitigation: All Openings keeps the old list, with its order and limits, one tap away, and could become the default start for a Member who opens it more than Home.
3. **A Push switch that is on but sends nothing.** 1 of 2 Members has a Device. A Member without one can turn a Clinic's Push on and never receive it, and a blocked browser looks the same. The switch has to say what is true: "On, but this phone can't get Pushes" with a button to fix it, and the Pushes screen has to read the browser's block before the Member presses anything. If it is built as a plain switch this fails quietly, which is the fault the critique already found on Devices.

## 11. Three screens to draw

Draw each on a 375×812 phone. The tab bar is 746–812 where shown. Text is the Clinic's words from `mock/CONTENT.md`, word for word. Nothing may need scrolling.

### Screen 1: Clinics (Home), on opening the app

Member: Madison, 100 miles, waiting period to December 18, 2026. Rows are from the "Clinics, nearest first" table, the Openings table and "Small facts".

| y | Element | Content |
| --- | --- | --- |
| 0–52 | App bar | "Clinics". Right: "Read 12 min ago" (small facts: lists last read 12 minutes ago) |
| 52–100 | Chips | "Within 100 mi ▾". "Waiting until Dec 18" (the Member's waiting period to December 18, 2026) |
| 100–198 | Best paid anywhere | Label "Best paid anywhere". Opening 10: Pay "$44,900", Clinic "Fortrea", Place "San Antonio, TX", Miles "1070" shown as "1,070 miles", Title "Overweight Adults, age 18-65 needed" (one line). Chevron |
| 198–230 | Band label | "Within 100 miles · 2 Clinics · 3 Openings" (Clinics table: Fortrea 2, AbbVie 1) |
| 230–376 | Clinic card | Clinics table, Fortrea: Place "Madison, WI", Miles "1", Openings now "2". Push switch on (small facts: Push on at Fortrea). "2 Openings · 1 new today". Snippet from Opening 1 (first seen today): Pay "$22,524 to $23,132", Title "Clinical Research Study for Adults on GLP-1 Medication" (2 lines) |
| 382–528 | Clinic card | Clinics table, AbbVie: Place "Grayslake, IL", Miles "85", Openings now "1". Push switch on. "1 Opening · 1 new today". Snippet from Opening 3 (first seen today): Pay "$4,200", Title "Champagne", When "13 or 14 December 2026" |
| 534–574 | Band label | "Beyond 100 miles · 25 Clinics · 158 Openings" (27 Clinics and 161 Openings in small facts, less the 2 and 3 above) |
| 574–638 | Clinic row | Clinics table, Nucleus Network: Place "Saint Paul, MN", Miles "225", Read "no". "Not read · open its list ↗". No switch |
| 638–694 | Row | "Show 24 more Clinics beyond 100 miles ›" (QUEST Research Institute, 307 miles, is the first of these; it is not drawn) |
| 746–812 | Tab bar | Clinics (selected), Trials, You |

Line budget: bars 118, Best paid 98, bands 72, two cards 292, row 64, row 56, gaps 6+6 = 712 of 746 + the 66 tab bar = 778. 34px of slack.

### Screen 2: Clinic page, Fortrea (Madison)

Rows: Clinics table, Fortrea; Openings 1 and 2.

| y | Element | Content |
| --- | --- | --- |
| 0–52 | Back | "← Clinics" |
| 52–112 | Title | "Fortrea". Under it: Place "Madison, WI" · "1 mile" |
| 112–184 | Push panel | Switch on. "Push me when Fortrea lists a new Opening". "On" |
| 184–224 | Status line | "Read 12 minutes ago · Open Fortrea's list ↗" |
| 224–264 | Order chips | "Newest first" (selected), "Best deal" |
| 264–296 | Section | "New today · 1" |
| 296–452 | Opening row | Opening 1: Pay "$22,524 to $23,132"; Title "Clinical Research Study for Adults on GLP-1 Medication"; Stay "1 stay of 4 to 8 nights & 12 to 16 outpatient visits"; Who "Age 18-70". No When line, since it is "—" |
| 452–484 | Section | "Earlier · 1" |
| 484–640 | Opening row | Opening 2: Pay "$10,784"; Title "Healthy Men, age 18-55 needed"; When "Dec 03 2026 - Dec 29 2026" and Stay "1 stay of 20 nights & 1 follow-up visit" (one line pair, 2 lines); Who "Age 18-55" |
| 640–696 | Foot | "Set aside here: 0 · Take Fortrea off my list" |
| 746–812 | Tab bar | Clinics selected |

Line budget: bar 52, title 60, Push 72, status 40, chips 40, 2 sections 64, 2 rows 312, foot 56 = 696; tab bar to 812. Fits with 50px slack. The Code field is not shown on a row.

### Screen 3: Opening page, Fortrea's GLP-1 study, with the Member's waiting period

Row: Opening 1 (Fortrea, Madison), all fields; the Member's waiting period from the sample Member.

| y | Element | Content |
| --- | --- | --- |
| 0–52 | Back | "← Fortrea" |
| 52–108 | Clinic strip | "Fortrea · Madison, WI · 1 mile". Right: Push switch on |
| 108–176 | Pay | "Pays". "$22,524 to $23,132" in large type |
| 176–256 | Title | "Clinical Research Study for Adults on GLP-1 Medication" |
| 256–316 | When | Label "When". "Not listed on the Clinic's list." (the dash in the table) |
| 316–396 | Stay | Label "Stay". "1 stay of 4 to 8 nights & 12 to 16 outpatient visits" |
| 396–456 | Who | Label "Who it's for". "Age 18-70" |
| 456–488 | Small line | "First seen today · Clinic code 781236 3" (Code field and first seen today) |
| 488–552 | Waiting period | "Your waiting period ends December 18, 2026." (the Member's own date; no verdict) |
| 688–812 | Pinned bar | "Open at Clinic ↗" (primary). Below, "Keep" and "Set aside" side by side. No tab bar |

Line budget: 552 of content then 136px blank, then the pinned bar at 688–812. Fits, no scroll.
