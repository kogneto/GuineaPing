# Direction: Openings first, on a tight kit

Numbers are the brief's live counts of 2026-11-30. Heights are CSS px on a 375x812 phone. Words are the glossary's words. Sample content is `mock/CONTENT.md`, cited by row number. Where this file says what the code does today, it was read from the code at `09a8b22`.

## 1. The direction

**Openings first, on a tight kit.** The app opens on the Openings a Member could drive to, shows each in two to four lines, and gives every Opening its own page with a Keep star, so the app can finally remember the ones worth a call.

It is not a rebuild. The base is "Same structure, tightened": its shared kit, its result lines and its slice habit (each slice ships alone). Three things come from "Openings first": the Opening as a page of its own, Keep, and the counted "158 farther" row. Everything else is a graft, listed below. The judges' evidence says a full rebuild would lose more than it gains, so this is the middle path: keep today's screens where they work, change the shape of Openings and the tab bar, and leave Trials as a small, working place.

Why this and not the runners-up. The three judges' overall scores were: tighten 7, 7.3, 7.4; openings-first 8, 7.1, 6.8; shortlist 6.4, 7.6, 4.6; wildcard 6.7, 6.2, 5.2; my-clinics 5.5, 5.7, 6.2. Openings-first and tighten are level on the mean (about 7.3 and 7.2), so the mean does not decide. What decides is that all three verdicts build on tighten: it tops rules fit and buildability with every judge (9, 9, 9; 9, 9, 9), and the refute judge "could not break it". Openings-first has the best usefulness (8, 7, 7.5) and is the only concept that covers all five working days of the week with few taps, but it carries two risks the refute judge named: a rename of "Interested", and Alerts and Watches 3 taps away behind only a dot. Shortlist has the best one-handed row (five 100px rows) but the refute judge found a fatal flaw: it ends the Alert list, which ADR 0002 and the glossary make the record when a Push is missed, to serve a behaviour nobody has shown (0 Openings set aside, 0 Clinics taken off). Wildcard's home would hold 0 to 2 rows on most days (3 Openings first seen today of 161). My-clinics opens on "Best paid anywhere" ($44,900 at 1,070 miles for a Member in Madison) and shows two Openings on the first screen; setting aside costs 3 taps. Each of them still gives parts: Clinic switches that tell the truth (my-clinics), the "doesn't say" line (wildcard), and a way to see what changed on a kept Opening (shortlist).

Grafts, one line each:

- tighten: the whole kit (one type scale, one spacing scale, one Row, Sheet, Async block, Toast with Undo), result lines in the first 200px, "Show 25 more", the Alert page's sticky action bar, the 110px Alert row. Its slice order is changed in section 10 so that nothing a Member uses today goes missing between slices.
- openings-first: the Opening page with a 72px sticky bar, Keep star and Kept list, the "158 farther" group row that names the nearest far Clinic, a Clinic Push opening that Opening.
- shortlist: the "Changed" group on Kept (a kept Opening that left the list, came back, changed its dates or its study code, or a kept Trial with an Update) with a dot; "Not for me" offered on the toast that follows "Not this time" (3 taps from the row, 2 from the page).
- wildcard: "Pay, when, stay, who it's for: the Clinic's list doesn't say" as one line on an Opening that gives little; the "Nearest right now" fill so the first screen is never empty; a one-press shortcut from the Waiting period page to the existing Starts limit.
- my-clinics: a Push switch named for its Clinic that says what is true, a Pushes screen that reads the browser's block before the Member presses, and "Watch for its Trials" on every Clinic.

New here, not in any concept: **previous and next on the Opening page** ("2 of 3" with two 44px arrows in the top bar). It fixes the weakest point the week judge found in openings-first ("judging is by page, not in place: three Openings means three page opens and three Backs"). The Member walks the list they came from, 1 tap per Opening, and Back is one tap to the list because the arrows replace the page in history and do not stack it. It replaces the in-place open that tighten used, so there is one way to look at an Opening and not two to build and keep in step.

## 2. Navigation

Three tabs in a 64px bar. The app opens on the first. Tabs carry `aria-current`. (Until slice 8 the bar still has today's four tabs; section 10.)

- **Openings**. The list of Openings, with a "Clinics" button and a "Kept" button in its title row. Also holds the Opening page, the Kept list, the Set aside list, the Clinics screen and a Clinic.
- **Trials**. Alerts and Watches, as two segments ("Alerts | Watches"); it opens on Alerts. The tab shows the count of unread Alerts and unread notes, as `unread.ts` counts them today (an Alert with an Update counts; an Alert marked "Not for me" does not), and an amber dot when ClinicalTrials.gov Checks are over a day late. The end of a Waiting period is a note with its own Push, so it counts: when that Push is missed, the tab still carries a mark. The Alert list stays one tap from the bar, so ADR 0002's "record of truth when a Push is missed" stays true.
- **You**. Profile, Waiting period, Pushes, Appearance, The group (Members for the Organiser, Tip, Leave). A dot shows when a Clinic Push is on and no Device can get it, this phone or another (the Push state, section 5).

Why Kept is not a tab: it holds 0 Openings today, and an empty tab is the fault the refute judge found in openings-first. It is a button in the Openings title row (with a dot when something changed). Not tabs: the avatar link, the Settings tab, Alerts and Watches as two tabs.

**Addresses.** The router reads `location.pathname` only (`router.tsx`), and `App.tsx` matches ids with `[\w-]+`. Every address below fits that, and none carries a slash or colon inside an id. The full list after the last slice:

| Address | Screen | Note |
| --- | --- | --- |
| `/` and `/clinics` | Openings | `/clinics` stays the Openings list, and a typed or linked `/clinics` opens it as it is. Every Push for a new Opening sent so far links to `/clinics`, so old Pushes still land on Openings; a click on one is opened as the Newest view in the next row (`public/sw.js`, slice 5). |
| `/clinics?sort=newest&far=1` | Openings, Newest order, the "farther" group open, for this visit | The link of every Push for new Openings from slice 5: the summary Push (more than three at once) for good, and the single-Opening Push until slice 6 gives it a page of its own. A Member chose that Clinic's Push whatever its distance, so the landing must not hide the Opening behind "158 farther". The address wins for that visit and does not overwrite the order or the distance limit the phone remembers. The Starts and Follow-up limits still apply, and the status line says how many they hide. Pushes already delivered carry a bare `/clinics`: on a notification click only, `public/sw.js` opens it as this address. |
| `/openings/<ref>` | Opening page | `<ref>` is a short stored reference, section 3.2. The link of the single-Opening Push. |
| `/aside` | Set aside | |
| `/kept` | Kept | |
| `/clinics/all` | Clinics screen | |
| `/clinics/all?off=1` | Clinics screen, the taken-off list open | The link of the Openings row "Taken off your list · N" (3.1) and of the line on Kept about a kept Opening at a taken-off Clinic (3.4). View state only, like `far=1`. |
| `/clinics/<clinic id>` | A Clinic | Clinic ids such as `fortrea-madison` fit `[\w-]+`. |
| `/alerts`, `/alerts/<id>` | Trials, Alerts segment; an Alert | Unchanged. |
| `/watches`, `/watches/new`, `/watches/<id>`, `/watches/<id>/edit` | Trials, Watches segment; the Watch editor and a Watch | Unchanged. `/watches/new?clinic=<clinic id>` keeps working. |
| `/settings` | You | Today's Settings address. |
| `/profile` | Profile | Today it holds Past studies too; they move to `/waiting`. |
| `/waiting` | Waiting period | New, slice 9. |
| `/devices` | Pushes | The address of today's Devices page. The test Push (`push.ts`) links to `/devices`, so it still lands on Pushes. |
| `/members` | The group | Today it lands on Settings, where the Organiser's Members list lives. |

Old addresses keep working, with one rule: an address that names a screen that moved lands on that screen's new home, never on a blank page. A Push sent before the change opens a real place. A stale or cold Opening link that no longer finds its Opening shows "That Opening is gone." with a button to Openings.

**What is kept where.** The order, the distance limit, the Starts limit and the Follow-up limit are kept on the phone, as the glossary says of the limits ("kept on the phone or computer they made it on") and as today's `localStorage` keys do. They are not in the address. The address holds view state only: the opened "158 farther" group (`far=1`), how many rows are shown (`n=50`), which sheet is open (`sheet=filters`), the Alert list's segment (`show=kept`), the Clinics screen's taken-off list (`off=1`), and the order of a Push landing (`sort=newest`, always with `far=1`). Scroll has its own rule in section 7.

## 3. Screens

### Common to every screen

- Top bar 52px: back control (a chevron and the name of where it goes, 44px high, never the bare word "Back"), the one `h1` (20px), and at most two actions. Openings has two ("Clinics", "Kept 3"). The Opening page has a count and a previous and next pair, which is one control group. No wordmark, no avatar. The browser tab title is per screen ("Clinics - GuineaPing").
- Focus moves to the `h1` on a page change and the change is announced. A failed load never removes the back control or the tab bar.
- Tab bar 64px on list screens. On the Opening page and the Alert page it is replaced by a 72px sticky action bar.
- State and failure use the shared pieces in section 5.
- Width. On a screen wider than 600px the content is a column 560px wide, centred. The tab bar and the action bar sit in the same column. This ends the 977px Alert list and the 186-character line the critique measured at 1024px.

### 3.1 Openings (home)

For: scanning what is new and within reach (job 1), and keeping one in a tap (job 3).

First 812px:

- 0, 52: top bar. "Openings" (20px); at the right two 44px text buttons, "Clinics" and "Kept 3" (a dot on it when something changed). The number and the dot come from `GET /api/kept` (3.4), read behind the cache beside `/api/clinics`; until it arrives the button says "Kept" with no number. (The Kept button arrives in slice 7; before it the title row has "Clinics" only.)
- 52, 52: status. Line 1 (16px): "3 within 100 miles · 2 new today". Line 2 (14px): "Your waiting period runs until Dec 18 ›" (a link to Waiting period) only while a period runs; otherwise "Lists read 12 minutes ago". With no ZIP code: line 1 "161 Openings · 3 new today", line 2 "Add your ZIP to see distances ›". When a Starts or Follow-up limit hides Openings the block grows by one 14px line (20px): "Your limits hide 12 · Show all". Nothing is hidden without a line that says so.
- 104, 52: chips (44px): "Best deal ▾", "100 mi ▾", "Filters" ("Filters · 2" when a Starts or Follow-up limit is set). Each opens the order list or the Filters sheet.
- 156: first Opening row. This is the first real content (today 519px).
- Rows, 108 to 130px each, flat, a hairline between. Left column (303px wide): line 1 pay in the Clinic's words (16px, 600) and a "New" tag; line 2 title (16px, up to 2 lines); line 3 "Clinic · place · miles" (14px); line 4 "when · stay" in the Clinic's words, one line, ellipsis (14px). A line the Clinic does not give is left out. Pay is the one exception: "Pay not listed" in grey. Right column, 56px wide, the whole row height, with a hairline on its left: the Keep star and the word "Keep" (12px). The star is a 56px-wide column, not a 44px corner target, so it is hard to miss and hard to hit by mistake. It is outside the row's tap area. (Before slice 7 the right column is not drawn and the text column is full width.)
- The "New" tag is today's mark: an Opening is New for 7 days after GuineaPing first sees it, and again when a Clinic read finds it back or finds its study code or dates changed (those move the first-seen moment). The tag is not shown on an Opening that is set aside. "2 new today" in the status is a separate count of Openings first seen on the Member's own day.
- Rows for `CONTENT.md` 1, 2 and 3: 130, 108 and 108, ending at y502. Rows 1 and 3 carry "New" because `CONTENT.md` says they were first seen today. Row 2 carries none: `CONTENT.md` gives it only "between 4 and 37 days ago", so the mock assumes it is older than 7.
- y502, 60: group row "158 farther than 100 miles ›" and, under it, "Nearest: Medpace, Cincinnati, 372 miles". When some of the 158 are New, line 1 ends "· 2 new", so a Member who follows an old Push's link, which lands on the ordinary list, sees that what it told them of is behind the row. The 158 counts Openings that pass every other limit and are farther than the distance limit. One tap opens them in place (`far=1`), in the order of the visit: Best deal, or the order the phone remembers, or the one a Push link names (`sort=newest`). When the page loads with `far=1` the group is already open and the row stays above it as its header (`⌄`; one tap closes it).
- y562, 52: Push row "Push is on at Fortrea Madison and AbbVie ›" (opens Clinics) when a Clinic Push is on and a Device can get it, this phone or another. When a Clinic Push is on and no Device can get it, the row says why, in the words of the Push state (section 5), and opens Pushes: "Turn on Push for this phone ›", "This phone blocks Pushes ›", "Add GuineaPing to your Home Screen to get Pushes ›" or "This browser can't get Pushes ›".
- When the Member has set Openings aside, a 44px row "Set aside · 2 ›" follows (opens the Set aside list, section 3.4). With none set aside the row is not drawn.
- When the Member has taken a Clinic off their list, a 44px row "Taken off your list · 1 ›" follows. It opens the Clinics screen with the taken-off list open (`/clinics/all?off=1`). Those Clinics' Openings are not in the list, so the page says so, and a Clinic is put back in 2 taps from Openings (the row, "Put back"), as it is today. With none taken off the row is not drawn.
- y614, 32: foot "161 Openings at 27 Clinics · lists read 12 minutes ago".
- 748, 64: tab bar.

**Every list is paged, 25 rows at a time**, not only the far group: the home list, the far group, Kept, a Clinic, and the Set aside list. The foot of a list that has more reads "Show 25 more · 133 left", and the count of rows shown is in the address (`n=50`) so Back returns to the same rows. With no ZIP code, or with the distance set to "Any", all 161 are one list and the first screen shows 25.

**Order.** "Best deal ▾" opens a four-item list (Best deal, Newest, Highest pay, Nearest), each with a line of what it does and what comes last. The order list holds the explanations "How this page works" holds today (section 5, Status line). "By Clinic" is no longer an order; it is the Clinics screen. The order is kept on the phone. Back returns to the same row (section 7).

**Best deal.** Section 7.

**Empty.** Nothing within the limit: "Nothing within 100 miles right now", the guinea pig (96px, here and in other empty states only), the "158 farther" row, and under it "Nearest right now" with the top two Openings in Best deal order. The first screen is never empty.

**No ZIP code.** Rows show no miles. The chip reads "Add ZIP" and nothing is limited. "Nearest" is off. Best deal has no distance, so it starts with the stay (section 7).

### 3.2 Opening (a page)

For: judging one (job 2), keeping or setting it aside (job 3), asking for a Push at its Clinic (job 4), seeing the Member's waiting period beside its dates (job 5). A page at its own address, `/openings/<ref>`: Back works and a Push for a new Opening opens it.

**The address.** An Opening's id is `<source>:<key>`, and for Fortrea the key is the path of the Opening's page (`new URL(url).pathname`), so ids hold colons and slashes. `app.ts` already carries them in a request body for that reason. The page therefore does not use the id in its address. Each Opening gets a short stored reference, `ref`: a column on `clinic_openings`, ten lowercase hex characters, unique, never changed. The database makes it, not the upsert, so that old code and new code both work and the order of a deploy cannot leave an Opening without one. Migration `0017_opening_refs.sql`, in this order: (1) `ALTER TABLE clinic_openings ADD COLUMN ref TEXT` (SQLite cannot add a column with a random default); (2) an `AFTER INSERT` trigger, `WHEN NEW.ref IS NULL`, that sets `ref = lower(hex(randomblob(5)))` on the new row; (3) the same expression to fill every existing row (`randomblob` is worked out per row); (4) the unique index. The trigger fires for a row that is inserted and never on the upsert's `DO UPDATE` path, so a returning entry (gone and back, new code, new dates) keeps its first `ref` and a link still works. A clash of two refs (about one in a trillion per pair) fails that hour's batch whole, so nothing is half saved, and the next hourly read draws again.

**Deploy order.** The README's: `npx wrangler d1 migrations apply guineaping --remote`, then `npm run deploy` (the `deploy` script runs only `wrangler deploy`). The migration alone is safe for the code that is running: its queries name their columns, and a row its old read inserts gets a `ref` from the trigger. The new code needs the column, so it ships second. If a D1 trigger does not fire, the fallback is one statement at the end of `readDueSource`'s batch: `UPDATE clinic_openings SET ref = lower(hex(randomblob(5))) WHERE source = ? AND ref IS NULL`. `src/test/worker-env.ts` splits every migration on `;`, which would cut the trigger body in two: slice 6 changes it to split only at a `;` outside `BEGIN ... END`, and tests that a new row gets a `ref` and a returning one keeps its own.

**The Push and the `ref`.** `readDueSource` looks up each fresh entry's `ref` after its batch is saved (an entry that came back keeps its old one, so the Push cannot guess it) and returns it on `FreshOpening`, with a test for an entry that is new and one that went and came back. The single-Opening Push links to `/openings/<ref>`, and to `/clinics?sort=newest&far=1` if the `ref` is somehow null. The API treats a null `ref` as "not ready": that row is not a link to a page, and its tap opens its Clinic's page. The `ref` is in every Opening the API sends. Marks, Keeps and Pushes still use the id, in the body, as they do now.

**The data.** `GET /api/openings/<ref>` (a `ref` is ten hex characters; anything else is a 404) serves one Opening in the Clinic's words, with its Clinic fields (id, name, place, link, miles, whether this Member's Push is on, whether they took the Clinic off their list, whether the Clinic is read, when it was last read, whether its site refused, and `limited`, true when the Clinic's terms limit what GuineaPing copies: today Pfizer, told from the Opening's source), the Member's mark, `kept` and `change` (3.4), and `goneAt`. It reads `clinic_openings` without the `gone_at IS NULL` that `listClinics` has, so it serves an Opening that has left the list, and it returns a 404 only when the `ref` is unknown. No rows are ever deleted from `clinic_openings`, so a kept link does not go dead. For Pfizer it holds only what its reader stores: the title, pay, who it is for, the study code and the link, and never dates or stay (decision 3 in section 8 is about the code). The cold open of a Push uses this call.

**Previous and next.** The arrows walk the list the Member came from: Openings (the rows loaded, the far group included once opened), Kept (its Openings, not its Trials), or a Clinic (its listed Openings). That list is saved, as a list of `ref`s and a name for where it came from, in `sessionStorage` when a row is opened (inside try/catch, as the rest of the app treats browser storage), so a reload keeps it. It is gone when the page is opened cold from a Push or a link: then the count and the arrows are not drawn, and the top bar is "‹ Openings" and the `h1`. The arrows replace the page in history, so Back is always one tap to the list, and the list scrolls to the row of the Opening last viewed. Row 1 shows "1 of 3"; at the end, next is off.

**Setting aside from the page.** After "Not this time" or "Not for me" the page replaces itself with the next Opening in the walk, or goes back to the list at the end; the toast with Undo is on that screen and says what was set aside. The Opening is dropped from the saved walk, so the count and the toast do not disagree. Undo puts the mark back and returns to that Opening's page.

First 812px (for `CONTENT.md` 2):

- 0, 52: top bar. "‹ Openings" (44px), "2 of 3" (14px), and two 44px arrows (previous, next).
- 52, 40: pay (26px, 600): "$10,784". "New" tag when it is.
- 92, 36: title (20px, up to 3 lines).
- 128, 28: "Fortrea · Madison, WI · 1 mile".
- 156, 20: "First seen 12 days ago" (14px; "First seen today" on the day: the words of today's card). It is the day the Newest order goes by. It moves when a Clinic read finds the Opening back, or its study code or dates changed, which is also when the "New" tag returns.
- 176, 92: Dates (label 12px, value 16px): "Dec 03 2026 - Dec 29 2026", and under it (14px) "Your waiting period runs until December 18, 2026". The waiting line shows only beside a date the Clinic gives, and says no verdict.
- Stay 64 (80 when its value takes two lines), Who 64, Study code 64.
- Push row 112: "Push me when Fortrea lists a new Opening" (16px, may take two lines), "On for this phone" (14px), a 48px switch, and under them one 14px line: "The Push shows the title, pay, dates and stay on your lock screen." (ADR 0003: the Member is told where they choose.) The switch says what is true (section 5).
- "Set aside" 36 (the heading), then two 64px rows: "Not this time: shows again if the Clinic lists it with new dates or a new group." and "Not for me: hides this study at Fortrea, every group, now and later." An Opening with no study code shows only "Not this time" and "No study code on this entry, so it can't be set aside for good."
- Content ends y736 for `CONTENT.md` 2, whose stay takes one line. Sticky bar, 740 to 812: "Keep" (quiet; becomes "Kept") and "Open at Clinic ↗" (primary, says it opens a new tab).

A longer stay (rows 4 and 5, 120 characters) adds about 40px, so the "Set aside" rows fall below the fold; the page scrolls and the sticky bar stays.

**States of the page.**

- **Set aside.** A 56px line at the top, under the top bar: "Set aside: Not this time. It shows again if the Clinic lists it with new dates or a new group." (or "Set aside: Not for me. Every group of this study at Fortrea stays hidden."). The "Set aside" rows are replaced by this line, and the sticky bar's "Keep" is replaced by "Put back". A Member who got here from a Push or from Kept can always put it back. Set aside wins over Keep: a set-aside Opening cannot be kept, and a kept one that is set aside shows as set aside.
- **Gone from the list.** A line under the top bar: "Gone from the Clinic's list on Nov 28." The page shows the Opening as GuineaPing stored it. "Open at Clinic ↗" stays, and the Push row is left out.
- **Clinic taken off the Member's list.** The Push row is replaced by "You took Fortrea, Madison off your list. Put it back" (a button). This page still opens: the Member asked for it.
- **Cold open.** No count, no arrows (above).
- **A kept Opening that changed.** A line under the top bar, in the words of 3.4, for the `change` the page was opened with ("Dates changed. Now: ...", "Study code changed. Now: ...", "Back on the Clinic's list."). The page saves `seen` when it opens and keeps showing the line it was opened with until the Member leaves it.
- **A Clinic whose terms limit the copy (Pfizer).** Dates and Stay are not drawn. One line under the Clinic line says "For this Clinic GuineaPing keeps only the title, pay, who it's for and its study code. Open its page for dates and stay." The page never says the Clinic's list "doesn't give" what GuineaPing does not copy (section 6). The page knows from `limited` in its data.

### 3.3 Filters (bottom sheet)

For: the distance limit, the Starts and Follow-up limits, and what is set aside. The sheet is a route (`?sheet=filters`), so Back closes it and focus returns to the chip. 560px sheet, scrim above. Title and Done 56; "Distance" 140 (chips 10, 25, 50, 100, 250, Any: the distances the Profile offers, plus "Any"); "Starts between" 120 (two date fields, then one line: "N of 161 don't give a date GuineaPing can use. They always show."); "Follow-up visits, at most" 96 ("Openings that don't say always show"); "Set aside" 56 ("Show the 0 I set aside"); pinned 72px bar "Show 3 Openings" (the count updates) and "Clear". The Starts, Follow-up and distance limits are kept on the phone as today. The sheet carries the explanations that "How this page works" holds today: what each limit does, that GuineaPing reads the number or the day from the Clinic's words and the Member should check the Clinic's page, and that a Push about a new Opening is sent whatever the limits are.

**The count on the Starts line.** It is the number of Openings, not set aside, for which `startDay(when, firstSeen)` returns null, as the limit itself lets through. That is the same test `limitedTo` already uses for its "don't say" count. It is more than the 128 that give no date, because it also holds an Opening that gives a date GuineaPing will not read: `CONTENT.md` row 3, "13 or 14 December 2026", has a date and `startDay` returns null for it ("or" is not a joiner). The sheet works the number out live and does not quote 128.

### 3.4 Kept, and Set aside

**Kept.** For: remembering the ones worth a call (job 3). Reached from the "Kept" button at `/kept`.

First 812px: top bar "‹ Openings" and "Kept" 52. If anything changed, a group "Changed" first (32 + rows). It has five kinds, each in the Clinic's words where it quotes them. Which kind an Opening shows is decided by the order under "How the kind is found" below:

- "Gone from the Clinic's list on Nov 28" (faded, its page still opens);
- "Dates changed. Now: Dec 05 2026 - Dec 30 2026", or "Now: the Clinic's list doesn't give dates" when the words are gone;
- "Study code changed. Now: 782641 1", or "Now: no study code given";
- "Back on the Clinic's list";
- a kept Trial with an Update (the Update first, bold).

Then "Kept · 3" 32 and the same Opening rows as home with a filled star (tap to un-keep, Undo on the toast; rows paged 25 at a time). Then "Trials you kept" (only when there are any; Alert rows). Foot: "Set aside · 0 ›" 52, which opens the Set aside list; and a line "Kept Openings show whatever your limits are" 32. Empty: "Nothing kept yet. Tap the star on an Opening.", with a "See Openings" button. Kept Openings ignore the three limits.

**What a Keep stores.** A Keep is a row of its own table, `keeps` (migration `0018_keeps.sql`; primary key the Member and the Opening's id): the Opening's id, `created_at`, `unkept_at` (null while kept), and `seen`, how the Opening stood when the Member last looked at it. `seen` is JSON of four values kept apart, `[listed or gone, code, dates words, first-seen moment]`, built beside `asItStood` in `shared/openings.ts` (`keptSeen`) from the stored row, so that a change can be named and not only noticed. It holds nothing of the Clinic's words that the Clinic read has not already stored; for Pfizer that is its code (decision 3 in section 8) and the first-seen moment.

**How the kind is found.** One pure function, `changeSince(seen, now)` in `shared/openings.ts`, compares `seen` with the stored Opening now. The first test that holds names the kind, in this order. Dates and codes are compared as the Clinic's words and never read as dates (ADR 0003).

1. Gone now, and `seen` held listed: "Gone from the Clinic's list on (day)". Gone in both: nothing new, so no Changed row; the Opening shows faded in Kept.
2. Listed now, and the dates words differ (a missing value counts as different): "Dates changed. Now: ...". A Clinic read moves `first_seen_at` for every change of dates (`read.ts` calls it news), so first-seen is never tested before this one. If `seen` held gone, the line adds "Back on the Clinic's list."
3. Listed now, and the study code differs: "Study code changed. Now: ...", with the same "Back" addition. A change of code alone also moves first-seen; it is named here for what it is and is never "Back".
4. Listed now, and `seen` held gone, or first-seen moved while the dates words and the code are the same: "Back on the Clinic's list". That is an Opening that left and returned between two looks.
5. Otherwise nothing. A change of title, pay, stay or who is not news to a Clinic read, so it is not a kind. Dates or a code that go to nothing are not news to the read either (first-seen stays), which tests 2 and 3 still catch because they compare words.

Tests, one case each, in `openings.test.ts`: gone; gone in both; unchanged; first-seen moved alone ("Back"); gone then back with the same words ("Back"); gone then back with new dates ("Dates changed" with the Back line); dates changed with first-seen moved, as the read leaves it (never "Back"); dates words removed; code changed with first-seen moved ("Study code changed", never "Back"); dates and code both changed ("Dates changed"); title or pay only (nothing). A Worker test keeps an Opening, runs `readDueSource` with only its dates changed, and checks that `first_seen_at` moved and `GET /api/kept` still says "dates"; a second does the same with only the code.

**What the API gives.** Kept needs rows that `GET /api/clinics` cannot give: `listClinics` reads `gone_at IS NULL` only, and holds no `seen`.

- `GET /api/kept` returns the Member's Keeps that are kept, not set aside and at a Clinic still on their list, newest kept first, each as an Opening with its `ref`, `goneAt`, the Clinic fields the rows show (id, name, place, link, miles), `canMarkStudy`, `kept: true` and `change` (a kind and its words, or null); and two counts, `changed` (rows with a `change`) and `offList` (kept Openings at a Clinic the Member took off, for the line below). It serves gone Openings from their stored rows, and it is the list the arrows walk from Kept. Home reads it, behind the cache, for the "Kept 3" number and the dot.
- The Openings in `GET /api/clinics` gain `ref` (slice 6) and `kept: boolean` (slice 7), so the star on every row and the "Kept, and set aside" line are drawn from data the page already has. It still lists only what is on a Clinic's list. `GET /api/openings/<ref>` gains `kept` and `change` (3.2).
- `POST /api/openings/keep` `{ id, kept }` keeps or un-keeps. Keeping inserts the row, or clears `unkept_at`, and saves `seen` as the Opening now stands; un-keeping sets `unkept_at` and keeps the row. A set-aside Opening is refused (400, "Put it back before you keep it").
- `POST /api/openings/seen` `{ id }` saves `seen` as the Opening now stands, for a Keep that is kept. The Opening's page sends it when it opens, and "OK" on a row in Changed sends it.
- Each write goes through the cache: a Keep sets `kept` on the cached `/api/clinics` row and adds the row to the cached `/api/kept`; an un-keep takes it out; "OK" sets that row's `change` to null and lowers `changed`; Undo of an un-keep keeps again, which saves `seen` as it stands (a Member who un-keeps a row that showed a change has seen the change).

**When a change clears.** A change clears when the Member opens that Opening's page (the page saves a new `seen`) or presses "OK" on its row in Changed. The dot on the "Kept" button goes when nothing is left in Changed. A kept Trial's Update clears as it does today, when the Alert is opened.

**Keep with the other marks.** Set aside wins over Keep. A kept Opening that is set aside leaves Kept and shows in Set aside as "Kept, and set aside: Not this time". Put back, and it is kept again. If a "Not this time" lapses (its code, dates or first-seen moment no longer stand as they did, `readMarks`), the Opening is back in Kept with the kind the same order finds: "Dates changed" for new dates, "Study code changed" for a new code, "Back on the Clinic's list" only when it left and returned unchanged. A kept Opening at a Clinic the Member took off their list leaves Kept, as the glossary says that Clinic's Openings no longer show, and Kept says so in one line: "1 kept Opening is at a Clinic you took off your list. Put the Clinic back to see it ›" (opens `/clinics/all?off=1`). Nothing is hidden without a line that says so.

**Un-keep and the two-week count.** Un-keep sets `unkept_at`; it does not delete the row. Keeping again clears it. After two weeks the count of Keeps made, kept now and un-kept is a query on that table. The set-aside count reads `opening_marks.created_at`; a mark that was put back is deleted, so that count is a floor, which is enough to tell whether anyone uses it. **A Member who leaves.** `removeMember` (`src/worker/members.ts`) deletes a leaving Member's `opening_marks`, `clinic_pushes` and `clinics_off_list` rows. Slice 7 adds `keeps` to that list, with a test that a removed Member's Keeps and their `seen` are gone, because what a Member keeps is theirs alone (section 8). The two-week count is read at two weeks, so it is a floor if a Member has left by then; to count exactly, run the count query before a leave is run.

"Gone" is shown only for an Opening whose row has a `gone_at` day. A failed read changes nothing (ADR 0003).

**Set aside.** For: seeing and putting back what was set aside (job 3). Reached from the foot row "Set aside · N ›" of Openings (when N is above 0) and of Kept, at `/aside`. Top bar "‹ Openings" and "Set aside" 52. Two groups, "Not this time" and "Not for me", each a list of Opening rows named for their Clinic, each with a 44px "Put back" button named for the Opening ("Put back Champagne"). A "Not for me" mark covers a whole study, so its group says "Hides this study at Fortrea, every group" and putting one back brings back every entry of it. Empty: "Nothing set aside." This screen ships in the same slice as the Opening page (slice 6), the slice that takes the buttons off the rows.

### 3.5 Clinics

For: Push by Clinic (job 4) and finding a Clinic's own list. Reached from the "Clinics" button, the Push row and You, at `/clinics/all`.

First 812px: top bar "‹ Openings" and "Clinics" 52; status 32 ("27 Clinics · Push on at 2 · to this phone", where the last words are line 1 of the Push state, section 5: "to this phone", "to your other Devices" or "no Device can get them yet"); when the state has a button or a link (turn on, unblock, add to the Home Screen) a 44px row under the status carries it, and only then (the drawn state has none). A 72px row has no room for the state per row, so this screen says it once. One 14px line, 40: "A Push for a new Opening shows the title, pay, dates and stay on your lock screen." (ADR 0003: the Member is told where they choose.) Then one 72px row per Clinic, nearest first: name and place (16px), a 14px line of states, and at the right a 48px switch named for the Clinic ("Push for Fortrea Madison"). The 8 Clinics of `CONTENT.md` fill 576px. Foot 44: "Taken off your list: 0" (Show opens it in place and puts `off=1` in the address; each taken-off Clinic has a "Put back" named for it, and the foot is where a Clinic that is off the list is found again; Openings has a row that opens this list too, 3.1).

**The states of a row**, from `ClinicRow` today. Each is one short phrase after the miles, and the long form is on the Clinic's own page. The distance limit is not applied here: the Member is looking at Clinics, not at a list that the distance narrows. The Starts and Follow-up limits are.

| The Clinic | Second line | Right slot |
| --- | --- | --- |
| Read, list read | "1 mile · 2 Openings", then "· 1 new" when some are New, then "· 2 hidden" when the Starts or Follow-up limit hides some | Switch |
| Read, not yet read once | "miles · not read yet" | Switch |
| Read, its site refused | "miles · stopped by its site" (ADR 0003: a no is final) | Switch only if the Member's Push is on, so they can turn it off; otherwise "Open its list ↗" |
| Not read, has a list address | "miles · not read" | "Open its list ↗" |
| Not read, no address | "miles · no link yet" | None |

A Clinic page (`/clinics/<id>`) opens from a row. It has the Clinic's name as the `h1`; the states in full words ("GuineaPing doesn't read this Clinic's list. Open it yourself." and so on); "Read 12 minutes ago" when it is read; the switch with the same disclosure line; its Openings (the same rows, 25 at a time, the Starts and Follow-up limits applied, "2 hidden by your limits · Show all" when they hide some); "Open its list ↗"; **"Watch for its Trials ›" on every Clinic**, as today, which opens the Watch editor with that Clinic filled in; and "Take off my list", which is in this one place. A line beside it says what it does: "Takes this Clinic and its Openings off your lists and turns its Push off. Put it back from the foot of Clinics." Taking a Clinic off asks for no confirmation and offers Undo, as it does today.

### 3.6 Trials: Alerts and Watches

For: the Alert list and Watches (jobs 4, 6). Top bar "Trials" 52; segmented control "Alerts · 0 unread | Watches" 52; the late-Check line 44 only when late ("ClinicalTrials.gov was last checked 3 days ago", Details); then rows.

- **Alerts**: rows of about 112px (today 236). Line 1, the Update when there is one (accent, 14px, 600); title (16px, 2 lines) with an unread dot; "Madison, WI · 3 miles · Phase 1 · 4 points to check" (14px, one line; the Phase 1 explanation is not repeated); line 4 (12px): "Sent by name" when another Member sent it, otherwise the Watch names ("+1" if more). Unread under "New", then "Earlier", 25 at a time. A note (such as the end of a waiting period) is a 56px row with a 44px "OK", kept under every order, counted apart from Alerts in the list and counted with them in the tab's number. A chip row "All | Interested | Not for me" sits under the control, each with its count as today ("Keep" for "Interested" from slice 7). "Nearest first" stays, as a fourth chip, shown when the list has distances and more than one Alert; with it on, notes stay in the list (today the toggle drops them, unread ones too). The segment is `show=` in the address, set with replace, so Back keeps the view. Empty: the guinea pig, "No Alerts yet.", "ClinicalTrials.gov has been checked 177 times in 7 days with no match.", and a "See your Watches" button.
- **Watches**: "New Watch" 48 at the top; rows of 76px: name with today's "Private" and "Yours" tags, one line of Search criteria, and a 44px Follow switch named for the Watch ("Follow Drug studies near me"). The switch changes state only, never its words. Unfollowing says "Stopped following Drug studies near me. Undo."

### 3.7 Alert

For: judging a Trial and acting on it (jobs 2, 3). The page has the 72px sticky bar and no tab bar. Not redrawn in section 12: it is tighten's screen 3 with this bar.

First 812px: "‹ Alerts" ("‹ Trials" once the tabs are three) 52; Update line 40 when there is one; title (20px, 4 lines) 112; "Recruiting now · Phase 1 · Tests a drug · Ages 18–55 · Healthy volunteers welcome" 48; "Nearest site: Madison, Wisconsin, 3 miles. Also Dallas, Texas." 44; "Found by the Watch "Drug studies near me" · first posted November 20, 2026 · NCT07990001" 40; "Points to check" 52; four points, 56 to 76 each (the study's line, then the Member's own fact, no verdict); closed 44px rows below the fold: Where, Conditions, Entry criteria, Your note, Send to a Member. The sticky bar: "Interested" ("Keep" from slice 7) and "Not for me" (toggles, `aria-pressed`, 44px) and "ClinicalTrials.gov ↗" (primary; its name is "Open NCT07990001 on ClinicalTrials.gov (new tab)"). "Not for me" says in its toast what it did ("Set aside. No more Updates for this Trial. Undo.") and pressing it again undoes it, and says so. The pressed button keeps focus while the request runs. Unsaved note text asks before leaving. A failed Profile load shows a "Try again" block where the Points would be.

### 3.8 Watch and Watch editor

- **Watch**: top bar "‹ Trials" 52 with, for the Owner only (`isOwner`), a 44px "Edit" action that opens `/watches/<id>/edit` (nothing else links to the editor); name with a "Private" tag when it is, and a Follow switch row 72; for a Private watch one 14px line, 20, "This is a Private watch. Only you can see or follow it."; when `failing`, a 56px line "GuineaPing hasn't been able to check this Watch for over a day. It keeps trying every hour and will catch up on anything it missed." (to the Owner it adds "If this goes on, try editing its conditions or keywords."); one line "Trials first posted in the last 30 days that match. They don't make an Alert." 40; a closed 44px row "What it looks for ›", which opens the Search criteria as today's table has them (`criteriaRows`) and the one sentence about what this Watch alerts on that today's page prints under Recent matches; then Recent matches from about y210, rows as Alert rows without the dot. A stale link says "That Watch is gone." with a button back. Delete is not on this page: it is a row at the foot of the editor (below), one tap further than today's button (section 4).
- **Editor**: fields in this order, none folded away: Name, Conditions, Keywords, "Only trials that take healthy volunteers", then "Where": ZIP code and distance, and Clinics (it leaves "More" so a Watch for a Clinic shows what it is for); then a closed "More" (Phases, Kinds, Statuses, Age, Sex). A Watch opened from "New Watch" is filled from the Profile when it opens, with a line "Filled in from your profile · Clear".
  A Watch opened from a Clinic (`/watches/new?clinic=<id>`) is different. It holds the Clinic, the form's usual start (healthy volunteers ticked, recruiting and not yet recruiting) and nothing from the Profile, so a Watch for Nucleus Network, 225 miles away, is not limited to 100 miles of the Member's ZIP code and "12 match now" does not read 0. There is no "Filled in" line. The button "Fill in from my profile" stays; for this Watch it fills age, sex and conditions and leaves ZIP code and distance alone. (Today `?clinic=` sets only the Clinic and the fill is a button; the new fill-on-open applies to a plain "New Watch" only.)
  A hint is tied to its field and an error sits under its field. A sticky 72px bar: "Save" and "12 match now" (opens the preview in a sheet). "Private" says "Anyone following it will stop getting Alerts." Delete (today a button on the Watch page) is a quiet row at the foot, for the Owner only, and asks first. A half-filled form asks before leaving.

### 3.9 You

For: setup (job 6) and the things used least. Top bar "You" 52; "Signed in as" and the Member's email 32 (14px; the avatar link that showed the email goes); "Your setup" 32 and four 64px rows with the Member's own state as the second line: "Profile · ZIP 53703 · up to 100 miles", "Waiting period · Runs until December 18, 2026", "Pushes · On at 2 Clinics · this phone on", "Clinics · 2 with Push · 0 taken off"; "App" 32; "Appearance" (three 44px choices: Match this device, Light, Dark) 72; "The group" 64 (Members for the Organiser, Tip, Leave); foot "GuineaPing" with one line saying what it is.

### 3.10 Profile

Top bar "‹ You" and "Profile" 52. "Where you are" first and open (ZIP, "How far you'd travel (miles)"), then "About you", "What you'd join", "Last donation", closed rows each showing its answer. A sticky 72px "Save" bar appears once a field has changed; a problem the server finds sits under its field and the field takes focus. Past studies are not on this page.

### 3.11 Waiting period (Past studies)

Top bar "‹ You" and "Waiting period" 52; "Add a Past study" 48 at the top; the period 76 ("Runs until December 18, 2026" and "Your own reminder, from what you wrote down. Each study sets its own rule."); one 72px row per study (name, "Ended November 18, 2026 · waiting 30 days"); tap opens a sheet with the fields and "Change" and "Remove", named for the study. A new study appears at the top with a toast ("Added. Waiting period runs until ..."). A failed load says so and offers "Try again" (it does not look like having none). With no study: "Add a study to get a Waiting period." One button, "Only Openings that start after Dec 18", sets the existing Starts limit (it writes the same phone-kept value the Filters sheet does) and says how many it hides ("Hides 2. N don't give a date GuineaPing can use and always show"). It is a press, never automatic, and the page says each study sets its own rule.

### 3.12 Pushes (replaces "Notifications" and "Devices")

Top bar "‹ You" and "Pushes" 52. State block 96, from the same Push state as every Switch row (section 5) and read before the Member presses: "On for this phone"; "Off" with a 44px "Turn on" (permission not asked); "Allowed, but this phone isn't set up yet" with a 44px "Set up this phone" (permission granted, no Device stored for this browser; it registers without asking again); "Blocked in this phone's settings" with where to change it (from `Notification.permission`); "Add GuineaPing to your Home Screen first" and the steps (an iPhone or iPad not on the Home Screen: `pushSupport()` says `needs-home-screen`); "This browser can't get Pushes. Every Alert is still in your Alert list." (`unsupported`); "Pushes aren't set up on the server yet." (no key from `/api/push/key`). When other Devices exist and this phone is blocked or not on the Home Screen, the block says this phone's state and the list below shows the others. "Clinics with Push: 2 ›" 56. "You get Pushes for": Alerts from 2 Watches; new Openings at 2 Clinics (with the line "These show the title, pay, dates and stay on your lock screen."); the end of a Waiting period. Device rows 72: label, "This device", "last sent ...", and "Send test to Pixel" and "Remove Pixel" as 44px buttons named for the Device. A failed list shows "Try again", never "Loading..." under an error.

### 3.13 The group (Members, Tip, Leave)

Top bar "‹ You" and "The group" 52. Members (Organiser only): "+ Invite" opens a sheet; rows 64: email, "since ...", "Remove (email)" asks first. What an Invite or Remove did is a toast at once. The Tip, with its lead "Did an Opening here work out?" (it leaves the foot of Openings). "Leave GuineaPing" is one word, one place (a quiet row at the foot) for every Member, and asks first.

### 3.14 Sign-in, removed, not found, offline

Each has its own `h1`, the guinea pig and one 44px button. A failed `/api/me` that is not a 403 (offline included) says "Can't reach GuineaPing" with "Try again", not "You're not signed in".

## 4. The six jobs

Taps are counted from opening the app, which opens on Openings. "Today" is the app as it is at `09a8b22`.

1. **Scan what's new: 0 taps.** Three rows, "2 new today" in the status, and a "New" tag. The far ones: 1 tap ("158 farther"). A different order: 2 taps (chip, choice).
2. **Judge one: 1 tap** (the row opens its page). The next Opening: 1 tap (the arrow, no Back). Open it at the Clinic: 2 taps. Back to the list at the row last viewed: 1 tap. A Push for a new Opening opens its page: 0 taps in the app.
3. **Keep track.** Keep: 1 tap (the star on the row), or 1 tap on the page. See what was kept: 1 tap (Kept button). What changed: 0 taps (the dot) and 1 to read. Set aside: 2 taps (row, "Not this time" or "Not for me"), Undo on the toast. "Not for me" after "Not this time" through the toast: 3 taps from the row (row, "Not this time", the toast's "Not for me"); a Member who already knows they want it takes 2 (row, the page's "Not for me"). Put back an Opening: 2 taps (the "Set aside" row on Openings, "Put back") or, from Kept, 3 (Kept, "Set aside", "Put back"). Put back a Clinic: 2 taps (the "Taken off your list" row on Openings, "Put back").
4. **Be told.** To receive: 0 taps (the Push opens the Opening or the Alert; a summary Push opens the list with the far group open). A Clinic's Push: 2 taps (open an Opening, the switch) or 2 (Clinics, the switch). A phone that is not a Device: the same switch says so and, where the phone could be one, offers "Turn on Push for this phone" (1 more tap, then the phone's own prompt); where it cannot (an iPhone not on the Home Screen, a browser with no Push, a block in the phone's settings) it says why and links to Pushes, and offers no button that cannot work. A Watch: 2 taps to the list (Trials, Watches), 3 to follow. An Alert read: 1 tap (Trials), 2 (the Alert). Keep an Alert: 2 taps (Trials, the Alert), then the bar's "Keep" (3), with no scroll.
5. **Know when they're free: 0 taps** while a period runs (line 2 of the status on Openings), and again beside any Opening's dates (1 tap). Change it: 2 taps (You, Waiting period). Add a study: 3 taps (You, Waiting period, "Add a Past study"). The limit shortcut: 3 taps.
6. **Set up once.** ZIP and distance: 1 tap from "Add your ZIP to see distances", or 2 (You, Profile). Pushes: 2 taps. Appearance: 2 taps.

**Against today, plainly.** These cost one tap more than they do now:

- **Open at Clinic** (1 tap on the row today, 2 here: row, button).
- **Set aside** (1 on the row today, 2 here), and "Not for me" by the toast after "Not this time" (3 from the row).
- **Who it's for, the study code, the first-seen day and a stay the row cuts** (0 taps today, since the card shows them; 1 here, on the page).
- **Changing the order** (1 today, 2 here: the chip, then the choice) and **changing a limit** (the sheet's "Done" is one more press than today's open-and-choose).
- **The far Openings** (0 today, since the list shows all 161; 1 here, because the distance limit starts on, which is decision 3 in section 11).
- **Watches** (1 tap on the tab today, 2 here: Trials, then Watches) and **following a Watch** (2 today, 3 here).
- **Editing a Watch** (3 taps today: Watches, the Watch, Edit; 4 here: Trials, Watches, the Watch, Edit) and **deleting one** (3 today: Watches, the Watch, Delete; 5 here: Trials, Watches, the Watch, Edit, the editor's foot row).

These cost the same or fewer: Alerts (1), Clinic Push (2), Take off my list (3: Clinics, the Clinic, the button), the Clinic's own list (2 for a Clinic GuineaPing doesn't read, 3 for one it does, as today), Put back a Clinic (2: the "Taken off your list" row on Openings, "Put back", as the foot of Openings is today), Pushes (2), the Profile (2), Appearance (2), the Waiting period (0 on Openings, down from a scroll on Profile) and everything an Alert page asks (no scroll to 3,000px).

If the owner minds the extra tap on "Not this time", the alternative is to keep it on the row, in the Keep column's foot. It is not drawn.

## 5. The system

One kit, built from slice 1, used by every screen. Each piece is built in the first slice that uses it (section 10).

**Type scale, five sizes, two weights (400, 600):** 12 (small labels, tags, 16 line), 14 (second lines, 20 line), 16 (body, row pay and title, 22 line), 20 (page title, Opening title, 28 line), 26 (the pay on an Opening page and empty-state headlines, 32 line). Today: 17 sizes, 5 weights.

**Spacing scale:** 4, 8, 12, 16, 24. Page side gutter 16. **Radii:** 12 and pill (today 2 tokens plus 6 typed values). The 16 colour tokens stay, light and dark. Every touch target is 44px or more (the Keep column is 56 wide). Every control has a hover, pressed and visible focus state. **Width:** a 560px column on a wide screen (section 3).

**Components** (each says what it replaces):

- **Top bar** (52px): back control, `h1`, at most two actions. Replaces the wordmark, the avatar link, the "← Back" line above titles. A screen that draws its own Top bar hides the app's wordmark and avatar; until slice 8 the old header stays on screens that have not moved.
- **Row**: one flat surface, 44px or more, hairline between. Opening row, Alert row, Clinic row and settings row are the same piece with different lines. Replaces seven card styles (`.opening`, `.trial`, `.clinic-row`, `.settings-list a`, `.points li`, `.callout`, `.filters`).
- **Chip**: filter and order button, 44px high. Replaces the order pills on two rows.
- **Switch row**: a 48px switch labelled with the thing's name ("Push for Fortrea Madison"). It changes state only. It says what is true, from one shared reading, the **Push state** (`usePushState` in `src/client/push.ts`), which the Clinics screen, the Clinic page, the Opening page, the home Push row, the dot on You and Pushes all read, once per screen and not once per row. The app can tell which phone is a Device only by asking the browser, so the state has four inputs:
  - `pushSupport()`: `ok`, `needs-home-screen` or `unsupported` (synchronous);
  - `Notification.permission`: `default`, `granted` or `denied`;
  - this browser's own subscription endpoint, from `currentSubscription()` (asynchronous, different on every browser);
  - the Member's Devices, from `GET /api/devices?endpoint=<endpoint>`. Only a request that sends the endpoint gets `thisDevice` set, so the cache keys `/api/devices` by its whole address, one entry per browser (section 7), and subscribing or removing a Device writes through to that entry. Until the endpoint is known the line's slot keeps its height and says nothing: the row never guesses "On for this phone".

  This phone's state is the first of these that holds: `needs-home-screen`; `unsupported`; permission `denied` (it beats a Device stored for this browser, because the browser cannot show a Push it blocks); the endpoint matches a Device (`here`); permission `granted` with no Device stored for this browser (`granted`); permission `default` (`not asked`). A server with no key from `/api/push/key` is a state of its own. With the Push on at the Clinic, line 1 follows the Member's Devices and line 2 follows this phone:

  | This phone | Other Devices | Line 1 | Line 2 |
  | --- | --- | --- | --- |
  | `here` | any | "On for this phone" | none |
  | `not asked` or `granted` | yes | "On for your other Devices" | 44px "Turn on Push for this phone" |
  | `not asked` or `granted` | none | "On, but no Device can get it yet" | 44px "Turn on Push for this phone" |
  | `denied` | yes | "On for your other Devices" | "This phone blocks Pushes. How to unblock ›" |
  | `denied` | none | "On, but this phone blocks Pushes" | "How to unblock ›" |
  | `needs-home-screen` | yes | "On for your other Devices" | "Add GuineaPing to your Home Screen to get it here ›" |
  | `needs-home-screen` | none | "On, but this phone can't get Pushes yet" | "Add GuineaPing to your Home Screen first ›" |
  | `unsupported` | yes | "On for your other Devices" | "This browser can't get Pushes." |
  | `unsupported` | none | "On, but this browser can't get Pushes" | none |
  | no server key | any | "Pushes aren't set up on the server yet" | none |
  | Push off at the Clinic | any | "Off" | none |

  For `not asked` the button asks the phone for permission (it follows the Member's tap). For `granted` it registers this browser as a Device and asks nothing, since the permission is already given. The links open Pushes, where the steps are. When permission is blocked and other Devices exist, the others win line 1, because the Push is delivered, and line 2 says this phone cannot get it. On the Clinics screen, where a 72px row has no room, line 1 is said once in the status line and line 2 once under it (3.5). The home Push row, the dot on You (a Clinic Push is on and the state is one of the "none" rows) and the Pushes screen use the same state and the same words. Replaces the per-Clinic buttons, the Follow button whose words change, and "Notifications". The Push switch rows always carry the one 14px line of ADR 0003 beside them: "The Push shows the title, pay, dates and stay on your lock screen."
- **Sheet**: a bottom sheet, a route, so Back closes it and focus returns to what opened it (Done, the scrim and Escape close it the same way, section 7). Its confirm button is pinned and says what it will do ("Show 3 Openings"). Replaces the folded Filters, the Past study form below Save.
- **Action bar**: 72px, sticky, replaces the tab bar on the Opening and Alert pages. Primary action inside it. Replaces actions at the foot of long pages (Alert primary actions at 2,932 and 3,008px).
- **Status line**: one 14px line under the title: counts and what a limit hides, with a button to lift it. Replaces the banner, greeting and waiting-period card. The late-Check line is this piece, on Trials only. Where "How this page works" explained something, the piece it was about now explains itself: the order list says what each order does and what comes last; the Filters sheet says what each limit does and that the Clinic's words are what is read; the Clinic page says what "Take off my list" and "Watch for its Trials" do; a limit that hides Openings says how many and offers "Show all". The "How this page works" block goes in slice 5, when the last of these is in place.
- **Async block** (loading and failure): loading shows two grey rows of the real row's shape after 200ms, never the bare word "Loading...". Failure shows one block: a plain sentence naming what did not load ("Couldn't load your Alerts."), the reason if known, and a 44px "Try again". The back control and tab bar stay. Offline says offline and keeps the last data on screen. Replaces six "Loading..." pages and bare red lines. It reads data from the shared cache (section 7), so a page that was shown before shows at once and refreshes behind.
- **Toast with Undo** ("done"): a 48px bar above the tab bar or action bar, one `role="status"` region. Says what was done to what ("Set aside: Fortrea, Madison. Undo."). A failed action says so, names the thing and offers "Try again". After "Not this time" on an Opening with a study code it adds "Not for me". It keeps every rule of today's Undo bar on the Openings page (`ClinicsPage.tsx`) and applies them to every screen that uses it:
  - it lasts 10 seconds and waits while a mouse rests on it or focus is in it;
  - when the change was made from the keyboard or a screen reader (not within a second of a pointer or touch), focus moves to "Undo"; a pointer change takes no focus;
  - Tab or Escape from "Undo" returns focus to the place in the list the Member was in, and Escape also closes the bar;
  - what was done is also in a hidden `role="status"` line that stays after the bar has gone.
  Replaces the Undo bar that only the Openings page had and the silent failures.
- **Leave-without-saving guard**: for the Alert note, Watch editor and Profile.
- **Empty state**: one sentence that says which list is empty and what to do, with the guinea pig only here.

## 6. Openings that don't say

Of 161 Openings: 128 give no date, 92 say nothing about the stay, 15 say nothing about pay. Nothing is hidden for not saying. Nothing is given a made-up value. A figure read from the words is used only to order or limit and never shown.

- **No date (128, and a few more).** The row has no date; its fourth line shows the stay, or is left out. On the page, Dates reads "The Clinic's list doesn't give dates." (not for an Opening whose Clinic limits the copy, below) and the waiting line is left out (nothing to put it beside). The Starts limit always shows these. It also always shows an Opening that gives a date GuineaPing will not read, such as row 3, "13 or 14 December 2026": that row shows the Clinic's words, and the sheet's count (section 3.3) is of every Opening `startDay` cannot read, so it is higher than 128. "Newest" means first seen, which every Opening has, so no order is affected. A date with no year ("1 to 5 Dec", row 7) is shown as the Clinic wrote it, and the waiting line sits beside it.
- **No stay (92).** The row leaves the stay out. The page says "The Clinic's list doesn't say how long the stay is." (not for such an Opening, below) In Best deal, an Opening whose stay gives no nights comes after those that do (section 7). The Follow-up limit always shows an Opening that doesn't say. The order list says "Openings that don't say come last". Never a zero.
- **No pay (15).** Where the pay goes the row says "Pay not listed" in grey, so rows line up and a gap is not read as "free". "TBD" is shown as the Clinic wrote it and ranks as no figure. In Highest pay they come last, and the list says so. The page says "The Clinic's list doesn't give the pay."
- **A title and little else (rows 6 and 12).** The row is title, Clinic line, "Pay not listed". The page is the title, one line "The Clinic's list doesn't say: pay, when, stay, who it's for.", and "Open at Clinic ↗" as the way forward. Row 12's only other word is its code, "V4", shown in the Study code row.
- **A Clinic whose terms limit the copy (Pfizer).** Its reader never stores dates or stay (ADR 0003's Pfizer line), so its Openings' page does not say that the Clinic's list doesn't give them, which would be untrue of the list. Dates and Stay are not drawn, and one line says "For this Clinic GuineaPing keeps only the title, pay, who it's for and its study code. Open its page for dates and stay." The row leaves out its when and stay line as for any Opening. The Starts limit always shows it, the Follow-up limit always shows it, and Best deal ranks its stay as "doesn't say". The page chooses the line by the Opening's `limited` flag (3.2).
- **No study code (rows 3, 4, 5, 6, 11, 12).** Only "Not this time" is offered, with one line why.
- **"Healthy".** 86 say it, 75 do not. It is not used to order or hide. "Who" is on the page in the Clinic's words. There is no "healthy only" filter.

## 7. Carried over

- **Distance limit.** A chip on home ("100 mi ▾") and the first section of the Filters sheet. The choices are the Profile's own: 10, 25, 50, 100, 250, and "Any". With a ZIP code the chip follows the Profile's "how far you'd travel" until the Member chooses on the sheet; that choice is then kept on the phone like the Starts and Follow-up limits, and the Profile's distance does not move it again. A Profile with a ZIP code always has a distance: the app saves 50 when none is given (`profile.ts`, and `withProfile` uses the same 50). If a Profile row somehow has a ZIP and no distance, the limit starts at 50. The Profile's distance is read from `/api/profile`; the Clinics list need not carry it. All 27 Clinics have a distance once there is a ZIP. What it hides is said three times: in the status ("3 within 100 miles"), in the "158 farther" row, and on the sheet's pinned button. With no ZIP the chip reads "Add ZIP" and nothing is limited; the home status says "161 Openings", rows show no miles, and "Nearest" is off.
- **Best deal.** The default order, as asked: nearest Clinic first, then within a Clinic the shortest stay, then fewest follow-up visits, then highest pay. Every Opening at a Clinic shares its distance, so the first key ranks Clinics; two Clinics at the same distance (Altasciences and Dr. Vince, both 395 miles) tie on it and their Openings are ordered together by the keys that follow. After the stay: an Opening whose stay gives no nights comes after those that do; one that doesn't say a follow-up count (`followUpVisits` returns null) after those that do; one with no pay figure (none, "TBD") last. Ties go to the newest first seen, then the title. Numbers are read only to order and never shown. It replaces "Top pay" as the default; Highest pay stays as a choice. **With no ZIP code, or no distance on a Clinic**, the first key drops, the Clinics are not ranked, and the order is stay, follow-ups, pay, newest across every Clinic; the order list says "Best deal needs a ZIP code for distance, so it starts with the shortest stay".
- **How the stay is read for Best deal** (a fourth figure, decision 2 in section 8). A new reader, `stayNights(stay)` in `shared/openings.ts`, next to `followUpVisits`, with a test for each of these cases from `mock/CONTENT.md`:
  - it counts nights, and adds stays together: "4 separate 3-night stays" is 12, "2 separate 8-night stays" is 16, "1 in-house stay of 4 days/3 nights, 1 in-house stay of 3 days/2 nights" is 5;
  - a range counts its lowest, as the follow-up reader does, so no Opening is ranked worse than it might be: "1 stay of 4 to 8 nights" is 4;
  - when the Clinic gives a total, the total is the figure: "7 stays totaling 58 nights" is 58;
  - "8 Days / 7 Nights" is 7 (the nights), "1 Stay of 7 nights" is 7, "1 stay of 20 nights" is 20;
  - "Overnight" is 1;
  - visits are not nights: "5 return visits" (row 7) names no night, so it is "doesn't say", not zero; so are "—" and any wording the reader does not understand. A doubt is "doesn't say", which comes last, as `startDay` does.
  Rows 1 to 12 of `CONTENT.md` read: 4, 20, 1, 12, 16, none, none, 7, 7, 58, none, none.
- **Pushes and the far Openings.** A Push for a new Opening is sent whatever the limits are, and the Filters sheet says so (as "How this page works" does today). It also lands whatever the distance limit is: the links of Pushes for new Openings open the far group (section 2). The Starts and Follow-up limits still apply there, and the status line says how many they hide.
- **An Alert's actions on screen.** The 72px sticky bar on the Alert page (3.7): Keep (Interested until slice 7), Not for me, ClinicalTrials.gov. The same bar pattern on the Opening page.
- **Titles, focus.** A title and `h1` per screen, focus to the `h1`, an announcement on change, `aria-current` on tabs, one back control that names its place.
- **The router.** Today `usePath` returns `location.pathname` and `navigate` always calls `window.scrollTo(0,0)`. The work, in slice 1, so that later slices have a base:
  - `useLocation()` returns the path and the query, and a page reads and writes its own view state through it. `navigate(to, { replace })` can replace an entry (the Opening page's arrows, the Alert segment and its chips).
  - A sheet is a route (`?sheet=filters`): opening it pushes an entry and marks it in `history.state` (`{ sheet: true }`), so Back closes it. Done, the scrim and Escape close it with `history.back()` when the current entry carries that mark, which means this session opened it from the list (a reload keeps `history.state`). History then holds the one list entry, and the Member's next Back leaves the list as they expect. Only when the mark is absent, because the page was opened cold at `?sheet=filters` from a link or a restored tab and no earlier entry of the app exists, does Done replace the entry with the bare list address.
  - Scroll is kept per history entry (in `history.state`) and restored on Back and forward; a push to a new screen still starts at the top. Coming back to a list also scrolls the row last viewed into view, which beats the pixel position when the list is paged.
  - A small shared cache keeps the last data of `/api/clinics`, `/api/alerts`, `/api/profile` and `/api/devices` in memory, keyed by the whole request address, query included (`/api/devices?endpoint=...` is one entry per browser, section 5; from slice 7 `/api/kept` too). A page that mounts with cached data shows it at once and fetches behind it, then swaps; only a first visit shows the Async block's loading state. This is what stops "Loading..." on Back for the Openings page (which refetches `/api/clinics` on every mount today) and for the Alert list, and it keeps the Alert list's view because that view is in the address.
  - A change made on the page (a mark, a Push, a Keep) writes through to the cache, as today's page does by fetching `/api/clinics` again.
- **Failed actions** say so, beside the action.

## 8. Rules it changes

Three decisions for the owner. Each has a default, so the build can start.

- **The word "Interested".** The glossary has an Alert marked "Interested" or "Not for me". An Opening needs a way to be remembered (job 3), and it has only the two ways of being set aside. "Keep" on Openings and "Interested" on Alerts would be two names for one thing, a fault the critique already lists. This direction uses "Keep" for both, keeps "Not for me" for both, and puts both on one list (Kept). `CONTEXT.md` changes (Alert: "Keep" or "Not for me"; Opening gains Keep, a Member's own mark, seen by no one else). Only the label changes: the stored value for an Alert stays `interested` (`MARKS` in `shared/api.ts`; migration 0005 has no check on it), so there is no data migration. The rename ships in the Keep slice (slice 7) and not before: until then Alerts say "Interested" everywhere, including the Alert page's bar and the chips. **Default if the owner says no:** Openings get Keep; an Alert keeps "Interested"; the Kept list labels each in its own word; the two names stay.
- **A fourth figure read from the Clinic's words: nights of stay.** ADR 0003 ("The Clinic's words") allows exactly three figures read out of the words and never shown: the highest pay figure, the number of Follow-up visits and the day an Opening starts. Best deal's "shortest stay" needs a fourth. `shared/openings.ts` has no reader for nights, and the stays in the sample are written many ways (section 7). **Default: yes, add it**, used only to order, never shown, with the reading in section 7 and a test per sample wording. In slice 5, ADR 0003's rule gains "the nights of the stay, to order by it", and the glossary entry for Opening gains the same clause as it holds for pay, Follow-up visits and the start day. **If the owner says no:** Best deal drops its stay key and runs nearest, fewest follow-ups, highest pay, and the order list says so. **Sub-choice:** a study that names only visits and no nights (row 7, "5 return visits") is "doesn't say" and ranks after studies that name nights. The alternative is to treat it as no overnight stay and rank it first. Default: "doesn't say".
- **Pfizer's study code.** ADR 0003 says of Pfizer that "only the title, pay, who it is for, and the link are kept." Pfizer's reader (`pfizer.ts`) also stores the study code, and cannot work without it (it skips an entry that has none). The code is what "Not for me" and the Clinic read's change test work from, and this direction shows it on the Opening page and stores it in a Keep's `seen`. **Default: yes, keep it**, and ADR 0003's Pfizer line is changed to "the title, pay, who it is for, the study code and the link" (slice 6). **If the owner says no:** the Pfizer reader drops the code, a Pfizer Opening can only be set aside "Not this time", the Study code row is not drawn for it, and the Clinic read cannot tell a new group from the same study there.

Not changes, and why:

- **The Push disclosure stays.** ADR 0003 says the Member is told, where they choose, that a Push shows the title, pay, dates and stay on the lock screen. Today that text sits in "How this page works" and in the By Clinic paragraph, both of which go. The line moves with the switch: it is under the switch on the Opening page (3.2), above the rows on the Clinics screen and on a Clinic page (3.5), and in "You get Pushes for" on Pushes (3.12). It is part of the Switch row (section 5), so no screen can draw the switch without it.
- **The 7-day "New" mark stays.** `announce.ts` calls it the record for a missed Push ("an Opening that was not pushed is still there, marked New"). It is kept at 7 days, with "2 new today" as a separate count in the status (3.1).
- **A kept Opening at a Clinic taken off the list.** It leaves Kept and a line says so (3.4). The glossary's "its Openings no longer show" holds.
- The distance limit starts on, from the Profile. It hides 158 of 161 for the sample Member and says so on every screen of the list. That is the rule's pattern.
- A Push lands past the distance limit. The limit is a view, and a Member chose a Clinic's Push whatever its distance, so the links of Pushes for new Openings open the far group (section 2). A Push is still sent whatever the limits are.
- The waiting period is shown beside a Clinic's dates. It is the Member's own fact beside the study's, with no verdict. The shortcut on the Waiting period page sets a limit the Member already has, on their press, and says it hides N.
- A kept Opening that leaves the list is shown from the row GuineaPing already stored (`clinic_openings` keeps a row with a `gone_at` day, and no code deletes one). The Keep row stores only how the Opening stood, built the way `opening_marks.seen` is; for Pfizer still only what its reader stores (decision 3).
- Rows cut the Clinic's stay with an ellipsis. The words are on the page, whole, one tap away.

## 9. What goes

- The late-Check banner on every page (88px). It stays on Trials only, and as a dot on the Trials tab. A Member who follows no Watch never hears of it, and nothing they see depends on it.
- The greeting card (128px) with its picture and "Top pay right now $44,900". The picture stays in empty states. Its counts move to the Status line in the same slice.
- The waiting-period card (98px) on Openings. It is one line while a period runs.
- "Top pay" as the default order. "By Clinic" as an order (it is the Clinics screen).
- The four-tab bar and the Settings tab; the avatar link (the email moves to You); the "GuineaPing" wordmark in the top bar.
- The Opening row's buttons ("Open at Clinic", "Not this time", "Not for me"), the first-seen date, the study code and the Phase 1 explanation on every row. They move to the Opening page.
- "Notifications" and "Devices" as names. One word, Pushes.
- The word "Interested" (if the owner agrees).
- Past studies below the Profile's fields; the inline Members list on Settings; the Organiser's red "Leave" next to their email.
- The 236px Alert row, the Alert page's long scroll to its actions, and the "Nearest first" toggle that dropped notes (the toggle stays as a chip, 3.6).
- "How this page works" on Openings (its words move to the order list, the Filters sheet and the Clinic page, section 5). The Tip jar's lead at the foot of Openings (it moves to The group).
- On the Watch page: the Delete button (it moves to the editor's foot), and the open Search criteria table, the Private line and the "alerts on" sentence (they move under the name and behind "What it looks for"; none goes).

## 10. Build in slices

Each slice ships alone while the live app keeps working. Old addresses stay. Each piece of the kit is built in the first slice that uses it. Before the grid, one rule: a slice may remove a way of doing something only in the slice that adds its replacement.

1. **Router, tokens and the base pieces, no layout change.** The router work (section 7: query, replace, scroll per entry, sheets as routes with the `history.state` mark that decides whether Done goes back or replaces, the shared cache keyed by the whole address). Tokens (type, spacing, radii, the 560px column), three button kinds with hover, pressed and focus states, the Async block, the Toast with Undo (with today's focus, hold and 10-second rules, replacing the Undo bar), per-page titles, focus to the `h1`, `aria-current`, "Pushes" for "Notifications" and "Devices", the manifest line ("New paid studies at research Clinics, in the Clinics' own words."). The Openings page and the Alert list show cached data on Back. A Member sees: no bare "Loading...", "Try again" on failures, a toast that says what happened, sharper focus, one name for Pushes, Back that keeps its place on Openings and the Alert list.
2. **Clear the top.** The Status line and Chip pieces. The greeting goes in this slice, with its counts moving into the Status line; the waiting-period card becomes the status line's second line (linking to `/profile`, where Past studies are today); the late-Check line on Alerts and Watches only. The order pills and Filters stay as they are. A Member sees: Openings start well under 300px instead of 519px (the critique measured 309 with the banner and the waiting card gone and the 128px greeting still there; measure it), and no banner on pages that don't use ClinicalTrials.gov.
3. **Alert list and Alert page.** The Row and Action bar pieces, and the Leave guard. The 110px row with the Update first, "Sent by" kept, notes kept under every order, the count fixed (notes counted apart in the list), Back keeping its place, "Nearest first" as a chip, the 72px sticky bar with "Interested" and "Not for me", closed rows below the points, the toast on "Not for me". The word stays "Interested" until slice 7. A Member sees: the Alert's actions without scrolling 3,000px, and an Alert list that stays as left.
4. **Clinics screen.** The Top bar and Switch row pieces, with the Push state of section 5 (`pushSupport()`, permission, this browser's endpoint and `/api/devices?endpoint=`; the home Push row and the dot on You use it too) and a test for each row of its table. `/clinics/all` and `/clinics/<id>`: the per-row Push switch that tells the truth, the states of a Clinic row, the disclosure line, a Clinic page with "Take off my list" and "Watch for its Trials" on every Clinic, the taken-off list with "Put back" at its foot. A "Clinics" button joins the Openings page, and in the same slice the "By Clinic" chip and its rows go, and the Openings foot's "Taken off your list" becomes a row that opens `/clinics/all?off=1` (drawn only when a Clinic is off). The "How this page works" paragraphs about By Clinic are rewritten here. The Watch editor opens from a Clinic with only the Clinic filled in. The Clinic page lists Openings as today's cards, with their buttons, until slice 6. A Member sees: one place for Pushes by Clinic, and a switch that says when no phone can get them.
5. **Openings rows and limits.** The Sheet piece and the Empty state. `sort` and `far` in the address; `announce.ts` pointing both kinds of Push for new Openings at `/clinics?sort=newest&far=1` (a test on `openingMessages`); the far row's "· N new"; and `public/sw.js` opening a notification's bare `/clinics` as that address, so a Push already delivered lands on the new Opening too. Flat rows, "1,070 miles" with its comma, "Pay not listed", the "New" tag as today, the distance limit, Best deal as default with the nights reader (and the ADR 0003 and glossary changes if the owner agrees), paging 25 at a time, the "158 farther" row, the Filters sheet with its counts, the "Add your ZIP" row, "Nearest right now" when empty, the order list with its explanations. "How this page works" goes. **The row keeps its old buttons in a quiet foot** ("Open at Clinic", "Not this time", "Not for me", and "Put back" on a set-aside row), and today's "N set aside by you · Show" foot stays, so nothing is lost until slice 6. A Member sees: first Opening at about 160px, three rows within reach, and a count of what is hidden.
6. **The Opening page and Set aside.** The `ref` column in two deploys: the migration alone first (3.2: trigger, backfill, index, the `worker-env.ts` change, the `ref` lookup in `readDueSource`), then the code. `GET /api/openings/<ref>` (with `limited`), the page at `/openings/<ref>` with the sticky bar, previous and next, the first-seen line, the Push switch with its disclosure line, the two set-aside rows, the waiting line beside a date, the "doesn't say" line or the limited-Clinic line, and the states of the page (set aside, gone, Clinic taken off). `/aside` with "Put back", reached from the "Set aside · N" row on Openings. The single-Opening Push links to the page (the summary Push, and a null `ref`, keep `/clinics?sort=newest&far=1`). ADR 0003's Pfizer line gains the study code, if the owner agrees (decision 3). Rows lose their buttons, in this slice, because "Put back" and the way to find what was set aside are in it. A Member sees: tap a row to a page, walk the list with arrows, a Push that lands on the Opening, and the same ways to open, set aside and put back as before, one tap further.
7. **Keep.** In this order. The data: migration `0018_keeps.sql` and the `keeps` table (`created_at`, `unkept_at`, `seen`); `keeps` added to `removeMember`, with a test; `keptSeen` and `changeSince` in `shared/openings.ts` with the tests of 3.4; `GET /api/kept`, `POST /api/openings/keep` and `POST /api/openings/seen`; `kept` and `change` on `/api/clinics` and `/api/openings/<ref>`; the cache write-through for Keep, un-keep and "OK". Then the screens: the star column, the Kept button with its number and dot, `/kept`, "Changed" with its five kinds, set aside winning over Keep, Set aside reached also from Kept, "Not for me" on the toast, the rename of "Interested" to "Keep" on Alerts (if the owner agrees) and `CONTEXT.md` in the same slice. A Member sees: a star on every row and a Kept button. Count Keeps and set-asides for two weeks before building more on them; if nobody uses Keep, slices 1 to 6 still stand, and slices 8 to 10 do not need this one.
8. **Three tabs, You and The group.** Openings, Trials (Alerts | Watches, unread-and-notes badge, late-Check dot), You with the email, the Push-state dot and Appearance. `/members` becomes The group with the Members list, the Tip (and its lead) and Leave. The rows of You open today's Profile and Devices pages until slice 9. The Settings tab and the avatar go. A Member sees: three tabs, one tap more to reach Watches, and a You page that opens on Profile and Pushes, not Appearance.
9. **Profile, Waiting period and Pushes.** The Profile on its own, the Waiting period at `/waiting` (with the Starts shortcut, and the status line's link moves there), and Pushes at `/devices` with the permission read before the press. A Member sees: Past studies no longer under 15 fields, and a Pushes page that says what is blocked.
10. **Watches and the rest.** The Watch page (Edit for the Owner in the top bar, the Private and failing-Check lines, "What it looks for"; Delete moves to the editor's foot in this same slice, so an Owner can always edit and delete), the Watch row with a named switch, its tags and Undo, the editor (fields unfolded, "Where" with the Clinics criterion, fill from the Profile on open for a plain New Watch, errors under fields, sticky Save with the match count, the leave guard), Members as a sheet with a toast, the system pages with their own headings and "Try again". A Member sees: a shorter editor and no silent failures.

**What a Member uses today, and where it is in every slice.** No cell is empty.

| Today | Slices 1 to 3 | Slice 4 | Slice 5 | Slice 6 | Slice 7 and after |
| --- | --- | --- | --- | --- | --- |
| Clinic Push switches | By Clinic chip | Clinics screen, Clinic page | Clinics screen | Also on the Opening page | Same |
| "Take off my list", and putting a Clinic back | In a Clinic's row under By Clinic; "taken off" at the foot of Openings | Clinic page; foot of Clinics, and a row on Openings that opens it | Same | Same | Same |
| "Put back" for an Opening | On the set-aside card, from "N set aside · Show" | Same | Same, in the quiet foot | `/aside` | `/aside`, and from Kept |
| The 7-day "New" mark | Row | Row, and "N new" on a Clinic row | Row | Row, and on the page | Same |
| The Push disclosure | In "How this page works" and the By Clinic paragraph | Above the Clinics rows, beside each switch | Same (the block goes; the line stays) | Beside the Opening page's switch | Same, and on Pushes (slice 9) |
| Undo that keyboard users can reach | Today's bar in slice 1 becomes the Toast with the same rules | Toast | Toast | Toast, with the page's moves | Toast |
| A Push for a new Opening lands on it | `/clinics`, the whole list | Same | `/clinics?sort=newest&far=1`; `sw.js` opens a delivered Push's bare `/clinics` that way | The single-Opening Push opens `/openings/<ref>`; the summary Push keeps the slice 5 address | Same |
| Edit and Delete a Watch | Buttons on the Watch page | Same | Same | Same | Slice 10: Edit in the Watch page's top bar (Owner), Delete at the editor's foot |

## 11. For the owner

1. **Keep instead of "Interested".** One word for the mark on both Openings and Alerts. Default: yes, rename the label (section 8); the stored value stays. If no, Openings get Keep and Alerts keep "Interested".
2. **Nights of stay as a fourth figure read from the Clinic's words, for Best deal.** Default: yes (section 8), with a visits-only study counted as "doesn't say". If no, Best deal has no stay key.
3. **The default limit and order.** A Member with a ZIP code and a distance opens on "within 100 miles" in Best deal order, and sees 3 of 161 with the 158 one tap away; a Push for a new Opening opens past the limit. Default: yes. The alternative is to start with no limit and a "Within 100 mi: 3" chip, if the home looks empty.
4. **When the tab bar becomes three.** Openings, Trials, You. Default: in slice 8, after the Opening page, Keep and Clinics exist, because Trials stays one tap with an unread badge and a dot. The alternative is to keep four tabs until the first Alert arrives.
5. **Pfizer's study code.** ADR 0003 names the title, pay, who it's for and the link for Pfizer. Its reader also keeps the code, and this direction shows it, stores it in a Keep's `seen` and offers "Not for me" from it. Default: yes, keep it, and the ADR's Pfizer line says so (section 8). If no, the Pfizer reader drops the code.

## 12. Four screens to draw

Draw each at 375x812 with `mock/kit.css`, using only `mock/CONTENT.md` text, word for word. Sizes from section 5. None may scroll. The Member: Madison, WI (ZIP 53703), 100 miles, waiting period until December 18, 2026, Push on at Fortrea Madison and AbbVie, one Device on this phone, no unread Alerts. In the drawings Openings 2, 3 and 6 are kept (filled stars); the rest are not. A "New" tag is drawn only on rows 1 and 3, the two `CONTENT.md` says were first seen today; for every other drawn row `CONTENT.md` gives only "between 4 and 37 days ago", and the drawing assumes more than 7.

### Screen 1: Openings (what a Member sees on opening the app)

Rows used: 1, 2, 3, and the small facts and Clinics table. Sum: content ends y646; tab bar 748 to 812.

1. y0, 52: top bar. "Openings"; buttons "Clinics" and "Kept 3".
2. y52, 52: status. "3 within 100 miles · 2 new today" (small facts: 3 first seen today, rows 1 and 3 are today); "Your waiting period runs until Dec 18 ›".
3. y104, 52: chips "Best deal ▾", "100 mi ▾", "Filters".
4. y156, 130: row 1. Pay "$22,524 to $23,132" with "New"; title "Clinical Research Study for Adults on GLP-1 Medication" (2 lines); "Fortrea · Madison, WI · 1 mile"; stay "1 stay of 4 to 8 nights & 12 to 16 outpatient visits" (one line, cut). No When line (a dash). Keep column: empty star, "Keep". Who and Code are not drawn.
5. y286, 108: row 2. Pay "$10,784"; title "Healthy Men, age 18-55 needed"; "Fortrea · Madison, WI · 1 mile"; "Dec 03 2026 - Dec 29 2026 · 1 stay of 20 nights & 1 follow-up visit" (one line, cut). Filled star, "Kept". No tag.
6. y394, 108: row 3. Pay "$4,200" with "New"; title "Champagne"; "AbbVie · Grayslake, IL · 85 miles"; "13 or 14 December 2026 · Overnight". Filled star, "Kept".
7. y502, 60: group row "158 farther than 100 miles ›"; "Nearest: Medpace, Cincinnati, 372 miles" (rows 4 to 6 are Medpace; 161 minus 3 is 158). No "· N new" is drawn: `CONTENT.md` names none of the far Openings as first seen today.
8. y562, 52: "Push is on at Fortrea Madison and AbbVie ›".
9. y614, 32: "161 Openings at 27 Clinics · lists read 12 minutes ago".
10. y748, 64: tab bar "Openings" (selected), "Trials" (no badge), "You".

### Screen 2: Opening page (judging one Opening)

Row used: 2 (Fortrea, Madison), all fields. No tab bar. Sum: content ends y736; sticky bar 740 to 812.

1. y0, 52: top bar. "‹ Openings"; "2 of 3"; previous and next arrows.
2. y52, 40: pay "$10,784" (26px). No tag.
3. y92, 36: title "Healthy Men, age 18-55 needed" (20px).
4. y128, 28: "Fortrea · Madison, WI · 1 mile".
5. y156, 20: "First seen between 4 and 37 days ago" (14px). The app words it "First seen 12 days ago"; `CONTENT.md` gives row 2 only the range, so the drawing quotes the range.
6. y176, 92: label "Dates", value "Dec 03 2026 - Dec 29 2026"; under it "Your waiting period runs until December 18, 2026".
7. y268, 64: label "Stay", value "1 stay of 20 nights & 1 follow-up visit" (one line).
8. y332, 64: label "Who", value "Age 18-55".
9. y396, 64: label "Study code", value "782640 1".
10. y460, 112: "Push me when Fortrea lists a new Opening" (two lines); "On for this phone"; switch on (small facts: Push on at Fortrea); under them, "The Push shows the title, pay, dates and stay on your lock screen." (two lines, 14px).
11. y572, 36: "Set aside".
12. y608, 128: two rows: "Not this time" with "Shows again if the Clinic lists it with new dates or a new group."; "Not for me" with "Hides this study at Fortrea, every group, now and later."
13. y740, 72: sticky bar. "Kept" (quiet, pressed) and "Open at Clinic ↗" (primary).

### Screen 3: Kept

Rows used: 3, 2, 6 (newest kept first). Sum: content ends y494; tab bar 748 to 812. No "Changed" group (the sample has no Opening that left a list, came back or changed its dates). No "taken off" line (no Clinic is off the list).

1. y0, 52: top bar. "‹ Openings"; "Kept".
2. y52, 32: "Kept · 3".
3. y84, 108: row 3. Pay "$4,200" with "New"; "Champagne"; "AbbVie · Grayslake, IL · 85 miles"; "13 or 14 December 2026 · Overnight". Filled star.
4. y192, 108: row 2. Pay "$10,784"; "Healthy Men, age 18-55 needed"; "Fortrea · Madison, WI · 1 mile"; "Dec 03 2026 - Dec 29 2026 · 1 stay of 20 nights & 1 follow-up visit" (cut). Filled star.
5. y300, 110: row 6. "Pay not listed" (grey); title "Have You Previously Taken, or Are Currently Taking a GLP-1 Medication?" (2 lines); "Medpace · Cincinnati, OH · 372 miles". No facts line. Filled star. (A row beyond the 100-mile limit: Kept ignores limits.)
6. y410, 32: "Kept Openings show whatever your limits are."
7. y442, 52: "Set aside · 0 ›".
8. y748, 64: tab bar, "Openings" selected.

### Screen 4: Clinics

Rows used: the Clinics table (8 Clinics), the small facts. Sum: content ends y744; tab bar 748 to 812.

1. y0, 52: top bar. "‹ Openings"; "Clinics".
2. y52, 32: "27 Clinics · Push on at 2 · to this phone" (the Member has one Device, this phone, so there is no action row).
3. y84, 40: "A Push for a new Opening shows the title, pay, dates and stay on your lock screen." (14px, two lines).
4. y124 to y700, 8 rows of 72, nearest first. Each: name; place; second line; right slot. "N new" only where `CONTENT.md` says an Opening was first seen today (Fortrea and AbbVie); the other rows show none, since `CONTENT.md` gives no first-seen day for them.
   - Fortrea, Madison, WI, "1 mile · 2 Openings · 1 new", switch on ("Push for Fortrea Madison").
   - AbbVie, Grayslake, IL, "85 miles · 1 Opening · 1 new", switch on.
   - Nucleus Network, Saint Paul, MN, "225 miles · not read", "Open its list ↗".
   - QUEST Research Institute, Farmington Hills, MI, "307 miles · not read", "Open its list ↗".
   - Medpace, Cincinnati, OH, "372 miles · 6 Openings", switch off.
   - Altasciences, Overland Park, KS, "395 miles · 1 Opening", switch off.
   - Dr. Vince Clinical Research, Overland Park, KS, "395 miles · 5 Openings", switch off.
   - ICON, Lenexa, KS, "399 miles · not read", "Open its list ↗".
5. y700, 44: "Taken off your list: 0".
6. y748, 64: tab bar, "Openings" selected.

## 13. Changes after the gap check

**First check**, numbered as in `mock/specs/direction-gaps.md`:

1. Router: section 7 now lists the work (query-aware `useLocation`, `replace`, scroll kept per history entry, sheets as routes, a shared in-memory cache for Openings, Alerts, Profile and Devices) and puts it in slice 1; only view state (far group, rows shown, sheet, Alert segment, Push sort) goes in the address, and the order and limits stay on the phone, as the glossary says.
2. Opening address: the page is `/openings/<ref>` with a short stored `ref` (new column filled by a trigger, migration first, unique, never changes), since ids hold colons and slashes; `GET /api/openings/<ref>` is specified to serve gone rows and return the Clinic fields (3.2, slice 6).
3. `/clinics` stays the Openings list so old Pushes land there; the Clinics screen is `/clinics/all`, a Clinic is `/clinics/<id>`, Pushes for new Openings link to `/clinics?sort=newest&far=1`, and section 2 has the full address table including `/devices`, `/members`, `/profile`, `/watches/new` and the editor.
4. Best deal's stay: a fourth figure, nights, is named in section 8 as a decision with a default and an alternative; section 7 defines the reading and gives it for all twelve sample rows; slice 5 carries the ADR 0003 and glossary change.
5. Push disclosure: kept as one 14px line that belongs to the Switch row (Opening page, Clinics screen and Clinic page, Pushes); section 8 names ADR 0003's rule and says it is not changed; the Opening page and Clinics screens in section 12 are redrawn with the line.
6. Slices: reordered (Clinics screen is slice 4, before the rows change; Set aside with "Put back" ships in slice 6 with the Opening page; the truthful switch is built in slice 4; "Interested" is renamed in slice 7 only; the Status line ships with the greeting's removal; kit pieces are listed under the slice that first uses them), with a table showing every thing a Member uses today in every slice.
7. Taps: section 4 says plainly what costs one more (open at Clinic, set aside, Who and code, a cut stay, order, limit sheet, Watches, following, editing and deleting a Watch, the far Openings), corrects "Not for me" through the toast to 3 taps, and drops "same or fewer".
8. "New": the 7-day mark stays as "New" (3.1, section 8); "2 new today" stays as a separate count; section 12 draws the tag only on the two rows `CONTENT.md` says are new.
9. Kept: the Keep row stores how the Opening stood (and `created_at`, `unkept_at`); "Changed" has five kinds, found by an ordered test (3.4); it clears on opening the Opening or "OK"; set aside wins over Keep; a kept Opening at a Clinic taken off leaves Kept with a line saying so (so the glossary holds); the two-week count is a query on the table (3.4, slice 7).
10. Previous and next: the walk list is kept in `sessionStorage`, arrows replace history, a cold open draws no arrows or count, setting aside moves on to the next Opening or back to the list with the toast there, and the walk is the list the Member came from (Openings, Kept or a Clinic) (3.2).
11. Clinic rows: all five states and their words are in a table (3.5), the switch stays for a refused Clinic with the Push on, "Watch for its Trials" is on every Clinic, "N hidden" shows for the Starts and Follow-up limits, and the distance limit is said not to apply on the Clinics screen.
12. Watch for a Clinic: opened from a Clinic, the editor holds only the Clinic and the usual defaults, with no Profile fill-in and no ZIP or distance; the Clinics criterion moves out of "More" into "Where" (3.8).
13. Trials badge: it counts unread Alerts and notes as `unread.ts` does; "Sent by" is on the row's fourth line; "Nearest first" stays as a fourth chip and no longer drops notes (section 2, 3.6).
14. No ZIP and paging: every list pages 25 at a time; with no ZIP, Best deal starts with the stay and says so; for a ZIP with no distance the limit starts at 50, not the 100 the gap names, because `profile.ts` and `withProfile` both use 50, and the sheet's choices are the Profile's 10, 25, 50, 100, 250 and Any (3.1, section 7).
15. The Starts count: it is every Opening `startDay` cannot read, not "128 give no date", worked out live and worded "don't give a date GuineaPing can use"; row 3 is the example (3.3, section 6).
16. Toast: it keeps today's rules (10 seconds, holds while touched or focused, focus moves to Undo for keyboard and screen-reader changes, Tab and Escape return focus), from slice 1 (section 5).
17. Small things: the email is on You (3.9); the explanations of "How this page works" move to the order list, the Filters sheet and the Clinic page; the Tip and its lead move to The group (3.13); a 560px column is the wide-screen rule (section 3); the top bar allows two actions; the Opening page's heading is "Set aside".

**Second check**, one line for each of the 15 findings of the second round, in the order they were given:

1. Gap 9, "Back" and "Dates changed" together: 3.4 now finds the kind by an ordered test. Gone now; then the dates words differ ("Dates changed", with a "Back" line added when `seen` held gone); then the code differs ("Study code changed", a fifth kind, so a code-only change is named for what it is and never "Back"); then "Back", only when `seen` held gone or first-seen moved with the words and code unchanged. One test per case, in `openings.test.ts`, and a Worker test on `readDueSource`.
2. Gap 3, the summary Push and the distance limit: its link is `/clinics?sort=newest&far=1` (section 2, 3.1, slice 5). The distance limit stays on the phone and is not lifted; the far group opens. The Starts and Follow-up limits still apply and say how many they hide.
3. Gap 9, Keep data: `GET /api/kept` (kept rows, gone ones too, with `ref`, Clinic fields, `change` and the `changed` and `offList` counts), `kept` on the Openings of `/api/clinics`, `kept` and `change` on `/api/openings/<ref>` (3.4, slice 7).
4. Slice 5 on, a Push landing past the limit: slice 5 builds `sort` and `far`, points both kinds of Push at `/clinics?sort=newest&far=1` in `announce.ts`, and has `sw.js` open a delivered Push's bare `/clinics` that way. A typed or linked bare `/clinics` stays the ordinary list; its far row says "· N new" so an old link still shows what is behind it.
5. Slice 7, Changed kinds when a read moves first-seen: dates and code are compared before first-seen, so a read that changes only the dates shows "Dates changed". The lapsed "Not this time" line follows the same order. A Worker test covers a read that changes only the dates, and one only the code.
6. Slice 7, the Keep table and `removeMember`: slice 7 adds `keeps` to `removeMember`, with a test. The two-week Keep count is read at two weeks and is a floor if a Member has left.
7. Slice 4, the Switch row: the Push state reads `pushSupport()`, permission, this browser's endpoint and `/api/devices?endpoint=`, and the cache is keyed by the whole address. The table adds the home-screen, no-support, granted-but-not-stored, blocked-with-other-Devices and no-server-key cases. The home Push row, the dot on You, Pushes and the Clinics screen's status use it.
8. Slice 6, the `ref` column: the migration goes first and alone, in order (column, trigger, backfill, index), with an `AFTER INSERT` trigger instead of the upsert; the deploy order is the README's; `worker-env.ts` is fixed to split around a trigger body; a one-statement fallback is named; `readDueSource` returns the `ref`; a null `ref` means "not ready".
9. Slice 1, the router: a sheet's entry is marked in `history.state`. Done, the scrim and Escape call `history.back()` when the mark is there and replace only after a cold open. "A sheet closed by Done" is out of the replace list.
10. Slice 7, the API: as 3, plus the write calls (`POST /api/openings/keep`, `POST /api/openings/seen`), the cache write-through, and the endpoint, the table and the calls in slice 7's own list.
11. 3.8, the Watch page: Edit (Owner only, in the top bar), the Private line, the failing-Check line, and "What it looks for" with the Search criteria and the "alerts on" sentence; the Watches rows keep their tags. Delete moves to the editor's foot and is named in sections 4 and 9. Slice 10 carries all of it.
12. Section 4, putting a Clinic back: kept at 2 taps by a "Taken off your list · N" row on Openings that opens `/clinics/all?off=1`. The row also stops a taken-off Clinic's Openings being hidden without a word. Slice 4, 3.1, 3.5 and the slice table say so.
13. The first-seen day: the Opening page and Screen 2 have a "First seen" line in the words of today's card. Stay is 64 high when it takes one line and the heading is 36, so Screen 2 still ends at y736. The drawing quotes `CONTENT.md`'s range for it.
14. The "Changed" rules overlap: settled with 1 and 5. The order is gone, dates, code, then "Back", and "Back" needs `seen` to have held gone or first-seen to have moved alone.
15. Pfizer: the page, the Opening's `limited` flag and section 6 say "For this Clinic GuineaPing keeps only the title, pay, who it's for and its study code. Open its page for dates and stay." in place of the "doesn't say" lines. The "four fields" claim is corrected in 3.2, 3.4 and section 8, and the study code is decision 3 for the owner (default: keep it, and the ADR line changes).
