# Concept: Openings first

Angle: "Openings are the product". Numbers are the brief's live counts of 2026-11-30 unless a line says otherwise. Heights are CSS px on a 375x812 phone. The top safe area is not counted, as in today's screenshots. Where a number comes from `mock/CONTENT.md` it is that file's Member: Madison, WI (ZIP 53703), 100 miles, healthy volunteer, in a waiting period until December 18, 2026.

## 1. What it is

GuineaPing becomes a list of Openings near you, with Trials from ClinicalTrials.gov kept as a small second place behind "You".

The home screen is titled "Openings", not "GuineaPing". It has no app bar, no banner and no greeting card: a title, two lines of status, three chips, and then the first Opening at 164px (today it is 519px with the banner, greeting and waiting-period card showing). The reason is in the counts: 161 Openings at 27 Clinics are the content, 7 Clinic Pushes are on, and 0 Alerts have ever been created, from 177 Checks in 7 days. The name GuineaPing stays on the Home Screen icon, in the browser tab ("Openings - GuineaPing"), on the sign-in page and at the foot of "You". The manifest line changes from "Alerts when a new clinical trial matches a Watch you follow" to "New paid studies at research Clinics, in the Clinics' own words."

Trials are not merged into the Openings list. A Trial is a registry record with an NCT ID and Points to check; an Opening is a Clinic's own words with no ID. Putting 0 Alerts among 161 Openings would add nothing, and the two kinds are pushed differently (an Alert is retried for a day; a Clinic Push is sent once). Trials are not deleted either: 3 Watches and 4 Follows, from both Members, are in use. So they are kept small: three taps down, with one strip on the home screen that appears only when there is something unread.

## 2. Navigation

A bottom tab bar of three places, 64px, the app opens on the first.

- **Openings**: the list of every Opening, nearest first. Also holds the Clinics screen (a "Clinics" button in its title row) and each Opening's own page.
- **Kept**: the Openings the Member marked "Keep", plus a "Set aside" row at the foot. Trials the Member marked Keep appear in a second section only when there are any.
- **You**: where the Member is and when they are free (Profile, Waiting period), Pushes, Clinics, then "Trials from ClinicalTrials.gov" (Watches, Alerts), then Appearance and The group (Members, Tip, Leave).

Not tabs: Alerts and Watches (moved into You, see Screens 10 to 12), Settings (replaced by You), the avatar link (gone; You is a tab).

A dot on the You tab shows when there is an unread Alert, a note, or a Check that has been failing for over a day. The count is the same one the Alerts tab carries today.

## 3. Screens

Common to all: every screen sets its own page title ("Clinics - GuineaPing"), moves focus to its heading on a change, and announces the change. Tab links carry `aria-current`. A back control is always a chevron plus the name of the place it returns to ("‹ Openings"), never "Back". Loading is a set of grey rows the height of the real rows. A failed load is one line and a 44px "Try again" button, with the back control and tab bar still working. Every action that changes something says what it did in a bar above the tab bar, with Undo where it can be undone.

### 3.1 Openings (home)

For: scanning what is there and what is new (job 1) and keeping one in a tap (job 3).

First 812px, top to bottom (y is where a block starts):

- y0, 56: title row. "Openings" at 28px bold. Right, a 44px "Clinics" button.
- y56, 56: status. Line 1 (16px): "3 within 100 miles · 2 new today". Line 2 (14px, a link to Waiting period): "Your waiting period runs until Dec 18 ›". With no active waiting period, line 2 reads "Lists read 12 minutes ago". With no ZIP, line 1 reads "161 Openings" and line 2 "Add your ZIP to see distances ›".
- y112, 52: three chips, 44px high: "Best deal ▾", "100 miles ▾", "Filters". Each opens the Filters sheet (3.3) at its section.
- y164: first Opening row. This is the first real content.
- Opening rows, about 130px each, flat with a hairline between, no card shadow. In each: line 1, the pay (18px bold, green) and a 44px star at the right edge that is the Keep button; line 2, the title (16px, up to 2 lines); line 3, "Clinic · place · miles" (14px) with a "New today" tag when first seen today; line 4, the stay in the Clinic's words, clamped to one line; line 5, the Clinic's dates. A line the Clinic does not give is left out (pay is the one exception, see section 5). Who it is for and the study code are on the Opening's own page, not in the row.
- Rows for `CONTENT.md` 1, 2 and 3 are about 132, 130 and 130: 392 in all, ending at y556.
- y556, 56: a group row: "158 farther than 100 miles ›" with "Nearest: Medpace, Cincinnati, 372 miles" under it. One tap shows them in place, in Best deal order. This is the hidden count the rules ask for.
- y612, 48: "Push is on at Fortrea Madison and AbbVie ›", a link to Clinics.
- y660, 24: "161 Openings at 27 Clinics · lists read 12 minutes ago".
- y748, 64: tab bar. Content ends at about y690.

Above the status, two strips can appear, and only when true. Both are 44px: "1 new Trial from your Watches ›" (also for a note, such as the end of a waiting period), and, for a Member who follows a Watch, "ClinicalTrials.gov was last checked 3 days ago" with a close button that holds it away until the next day on that phone. With both showing, the first Opening is at y252. With neither (today's Members, since there are 0 Alerts), it is y164.

Sort: "Best deal ▾" opens a four-item list: Best deal, Newest, Highest pay, Nearest. "By Clinic" is no longer a sort; it is the Clinics screen. A change of sort, limit or scroll position is kept in the address, so Back from an Opening returns to the same row.

Empty state (nothing within the limit): the picture of the guinea pig with binoculars, 120px, one line "Nothing within 100 miles right now", and the same "158 farther" row. The picture appears only here and in the empty Trials screen.

### 3.2 Opening

For: judging one (job 2), keeping or setting it aside (job 3), asking for a Push at its Clinic (job 4), seeing the Member's own waiting period beside its dates (job 5). A full-screen page at its own address, so Back works and a Push can open it. Shown here for `CONTENT.md` 2.

First 812px:

- y0, 48: "‹ Openings".
- y48, 40: pay, 32px bold: "$10,784".
- y88, 56: title, 22px, up to 3 lines: "Healthy Men, age 18-55 needed".
- y144, 30: "Fortrea · Madison, WI · 1 mile". "New today" tag when it is.
- y174, 172: the Clinic's words as four label-and-value rows: Dates (56: "Dec 03 2026 - Dec 29 2026", then in 14px "Your waiting period runs until December 18, 2026"), Stay (52: "1 stay of 20 nights & 1 follow-up visit"), Who (32: "Age 18-55"), Study code (32: "782640 1").
- y346, 28: "First seen 4 days ago, on Fortrea's own list" (14px, grey). Nothing here for the stay or follow-up numbers GuineaPing reads; they are not shown.
- y374, 72: Push switch row: "Push me when Fortrea lists a new Opening", with the state under it. If this phone has no Push set up yet, turning it on opens the Pushes screen's "Turn on" step first.
- y446, 28: "Not interested?" heading.
- y474, 128: two 64px rows. "Not this time: shows again if the Clinic lists it with new dates or a new group." "Not for me: hides this study at Fortrea, every group, now and later." An entry with no study code shows only "Not this time", with the line "No study code on this entry, so it can't be set aside for good." (this is `CONTENT.md` 3).
- y740, 72: sticky bar at the foot, tab bar hidden: "Keep" (outline, becomes "Kept") and "Open at Clinic ↗" (filled). The link opens the Clinic's page in a new tab and says so.

All of it fits with no scrolling for 2 and 3; an Opening whose stay is 120 characters (4 and 5) pushes the Push row down by about 40px and still fits.

### 3.3 Filters (bottom sheet)

For: the distance limit, the date and follow-up limits, and seeing what is set aside.

First 812px (the sheet is 560px tall, with the list dimmed behind it): title and close 56; "Distance" 96, five chips (25, 50, 100 miles as set in the Profile, 250, Any); "Starts between" 120, two date fields with the existing note that an Opening with no date is always shown; "Follow-up visits, at most" 96, one number field with the same note; "Set aside" 56, a row that reads "Show the 0 I set aside"; sticky 72 bar "Show 3 Openings" (the count updates as chips change) and "Clear". The date and follow-up limits are kept on the phone as they are today.

### 3.4 Clinics

For: Pushes by Clinic (job 4) and finding a Clinic's own list. Reached from the "Clinics" button, the "Push is on" row and You.

First 812px: title row 56 ("Clinics"); status 32 ("27 Clinics · Push on at 2"); then one 72px row per Clinic, nearest first. Each row: name and place (16px), miles and "2 Openings" (14px), and at the right either a 44px Push switch named for the Clinic ("Push for Fortrea Madison") or, for a Clinic GuineaPing does not read, "Open its list ↗" in place of the switch. Rows for the 8 Clinics in `CONTENT.md` fill 576px: y88 to y664. Foot, 44: "Taken off your list: 0". Tapping a row opens that Clinic: its Openings in the same row design, the Push switch, "Open its list ↗", and "Take off my list" (one place for it; today it wraps under By Clinic).

### 3.5 Kept

For: remembering the ones worth a call (job 3).

First 812px: title 56; section heading 32 ("Openings you kept · 2"); rows from y88, the same row as Home with a filled star (tap to un-keep, with Undo). A kept Opening that has left the Clinic's list stays, with the line "No longer on the Clinic's list since Nov 27" and its link. Second section "Trials you kept", only when there are any. Foot: "Set aside · 0 ›", which lists them with "Put back". Empty state: picture 120, "Nothing kept yet. Tap the star on an Opening.", button "See Openings" 48.

### 3.6 You

For: setup (job 6) and the way to everything small. Shown in section 11.

First 812px: title 56; "Your setup" 32 and four 64px rows (Profile, Waiting period, Pushes, Clinics), each with the Member's own state as its second line; "Trials from ClinicalTrials.gov" 32 and two rows (Watches, Alerts); "App" 32, Appearance (a three-way row, 64) and The group (64). Ends at y664.

### 3.7 Profile

For: where they live, how far, and their facts (job 6). The order changes: "Where you are" first.

First 812px: title 56; ZIP field 90; "How far you'd travel (miles)" 90; year born 90; sex 90; "I would join as a healthy volunteer" 56; conditions 90; the rest (height, weight, nicotine, last donation) below. Save is a sticky 72px bar that appears once something has changed and says what is wrong beside the field. Past studies are not on this page.

### 3.8 Waiting period

For: knowing when they are free and changing it (job 5). Replaces the foot of the Profile.

First 812px: title 56; the period 76 ("Runs until December 18, 2026", then "Your own reminder, from what you wrote down. Each study sets its own rule."); "Add a Past study" button 48 at the top; then one 88px row per Past study (name, end date, days to wait) with "Change" and "Remove" as 44px buttons named for the study. A new study appears at the top with a bar saying it was added.

### 3.9 Pushes

For: turning Pushes on for this phone and seeing Devices (job 6, job 4). Today's "Notifications" and "Devices" become one word, "Pushes".

First 812px: title 56; this phone's state 96 (On, Off, or "Blocked in your phone's settings", read before the button is pressed); one 48px button; on iPhone not yet on the Home Screen, a 64px "Add to Home Screen first" step list; "Clinics with Push: 2 ›" 56; then Devices, 72px each, with "Send test" and "Remove" named for the Device.

### 3.10 Trials (a segmented "Alerts | Watches")

For: everything about ClinicalTrials.gov, in one small place. Reached from You, from the home strip, or from a Push.

First 812px: title "Trials" 56; one sentence 40 ("Studies registered on ClinicalTrials.gov that match a Watch you follow. Checked every hour."); the late-Check line 48 only when late; segmented control 44.

- Alerts: rows of about 112px (today 236). Line 1, the Update when there is one, in bold, else nothing; line 2, the title (2 lines); line 3, "Recruiting · Phase 1 · 3 miles" . Notes (such as the end of a waiting period) sit above, 56px each, with a clear "OK". The heading counts Alerts and notes separately. Today there are none: the empty state says "No Alerts yet" and "ClinicalTrials.gov has been checked 177 times in 7 days with no match", with the picture.
- Watches: rows of 72px with a Follow switch named for the Watch ("Follow Drug studies near me"), and "New Watch" as a 48px button at the top.

### 3.11 Alert

For: judging a Trial (job 2) and keeping or dropping it (job 3). Shown on the Alert in `CONTENT.md`.

First 812px: "‹ Trials" 48; line of kind and rule 52 ("Recruiting now · Phase 1 · Tests a drug · Ages 18-55 · Healthy volunteers welcome"); title 96 (3 lines); nearest site 28 ("Madison, Wisconsin, 3 miles. Also Dallas, Texas."); Update line 28 when there is one; "Points to check" heading 32; four rows of about 92px, the study's line and the Member's own fact under it; "Found by Drug studies near me. First posted November 20, 2026. NCT07990001." 44. The foot is a sticky 72px bar over the tab bar position: "Keep", "Not for me", "ClinicalTrials.gov ↗". "Not for me" says in its row what it does ("Takes this out of your list and stops its Updates") and is undone from the bar that follows. An unsaved note asks before Back.

### 3.12 Watch and Watch editor

Watch: "‹ Trials" 48; name and Follow switch row 88; one line ("Trials first posted in the last 30 days that match. They don't make an Alert.") 40; Recent matches from y176, 88px rows. The editor keeps its fields; the changes are only these: the live count of Trials it would match is a sticky 48px line under the top bar (today it is at 2,570px); Conditions and Keywords come out from under "More"; a new Watch fills from the Profile by itself and says so; each fault is said under its field; Save is a sticky bar; "Private" says that it ends other Members' Follows; leaving a half-filled form asks first.

### 3.13 The group

Members (for the Organiser), invite, Tip, Leave. First 812px: title 56; Members 64px rows; what Remove or Invite did is a bar at once, not below the list. "Leave" is one word everywhere and sits at the foot, asked first.

### 3.14 Sign-in, removed, not found

Each has its own heading and page title. Offline or a failed `/api/me` says "Can't reach GuineaPing" with "Try again", not "You're not signed in".

## 4. The six jobs

The app opens on Openings. Taps count from there.

1. **Scan what's new: 0 taps.** The list is the screen. "2 new today" is line 1 of the status and a "New today" tag is on each row. Seeing the ones beyond 100 miles: 1 tap ("158 farther"). Sorting: 2 taps (chip, choice).
2. **Judge one: 1 tap.** Tap a row to open its page: all the Clinic's words, the waiting period beside the dates, who it is for. Opening it at the Clinic: 2 taps. Back returns to the same row: 1 tap.
3. **Keep track: 1 tap to keep** (the star on the row), 1 tap to see them (the Kept tab). Setting one aside: 2 taps (open it, "Not this time" or "Not for me"), with Undo. Review what was set aside: 3 taps (Kept, "Set aside", then "Put back").
4. **Be told: 2 taps to ask for a Push at a Clinic** (open a row, switch), or (Clinics, switch). If this phone has no Push set up yet, 2 more taps and the phone's own prompt, from the same switch. To be told of a Trial: follow a Watch, 3 taps to reach (You, Watches, its switch). Receiving: the Push for an Opening opens that Opening (0 taps in the app, 1 on the Push). An Alert's Push opens the Alert.
5. **Know when they're free: 0 taps** while a period is running (line 2 of the status). 1 tap to change it. First study: 2 taps (You, Waiting period), then the add button at the top. With no period running, nothing shows on Openings.
6. **Set up once: 2 taps** to the Profile (You, Profile), or 1 tap from "Add your ZIP to see distances" on Openings. Pushes: 2 taps (You, Pushes). Appearance: 2 taps.

Changes against today: Alerts, 1 tap to 3 (1 when a strip is showing); Watches, 1 tap to 3. Everything for Openings is the same or fewer.

## 5. Openings that don't say

Of 161, the counts are 128 with no date, 92 with no stay, 15 with no pay. Nothing is hidden for not saying, and nothing is given a made-up value.

- **No date (128, 80% of the list).** The row has no dates line. The Opening's page says "The Clinic's list doesn't give dates." in the Dates row. A date limit never hides them, as today, and the Filters sheet says so. No order uses dates, and "Newest" means first seen, not start. Because 80% give none, the waiting period is not a column or a tick on rows. It is the Member's own line beside Dates on every Opening's page, dated or not, with no verdict. For the 33 that give a date, the Member compares the two. Starting days read out of the words are used only to apply the limit, never shown.
- **No stay (92, 57%).** The row has no stay line. The page says "The Clinic's list doesn't say how long the stay is." In Best deal, within a Clinic, an Opening that doesn't say comes after those that do, and the sort sheet says "Openings that don't say come last". The same holds for follow-up visits. Never shown as a zero.
- **No pay (15).** The row's first line, where the pay goes, reads "Pay not listed" in grey, so rows line up and a gap is not read as "free". A pay of "TBD" is shown as the Clinic wrote it (a few Openings). In "Highest pay" the 15 come last, and the sheet says so. The page says "The Clinic's list doesn't give the pay."
- **An Opening with none of these (`CONTENT.md` 6, the GLP-1 Medpace entry; 12 is nearly the same).** The row is the title, the Clinic, and the miles. The page is the title, a "doesn't say" line for pay, dates, stay and who, and "Open at Clinic ↗" as the one way forward.
- **"Healthy" (86 say it, 75 don't).** Not used to order or hide. Who it is for is on the page in the Clinic's words. The 75 stay in the list.

## 6. Carried over

- **Distance limit.** A chip on Home ("100 miles ▾") and a section of the Filters sheet. It starts at the Profile's "how far you'd travel" (the sample Member: 100). All 27 Clinics have a distance once there is a ZIP. With no ZIP the chip reads "Add ZIP" and nothing is limited. What it hides is said twice: in the status ("3 within 100 miles") and in the "158 farther" row, which shows them in place. It also appears as "Show 3 Openings" in the sheet. It is kept on the phone.
- **Best deal order.** The default sort on Home and the first item of the sort list. It is the four keys in the order asked for: nearest Clinic first, then within a Clinic the shortest stay, the fewest follow-up visits, the highest pay. Since all Openings at a Clinic share its distance, "nearest" ranks Clinics. The numbers are read from the Clinic's words only to order, and are never shown. "Top pay" is no longer the default, and stays as "Highest pay". This changes the default from today; it is one of the choices for the owner.
- **An Alert's actions on screen.** The sticky 72px bar on the Alert (3.11): Keep, Not for me, and the ClinicalTrials.gov link. The same pattern is used on the Opening (3.2): Keep and Open at Clinic.
- **Titles, focus, Back.** Per-screen titles, focus on the heading and an announcement on each change, `aria-current` on tabs, one back control naming the place. Filter, sort and scroll position are kept in the address, so Back from an Opening returns to the same row and the Trials screen no longer returns to "Loading…" and "All". Failed actions say so beside the action. The three changes to the stylesheet that this needs (a card, a chip and a button as three pieces, with 1 set of type sizes and 1 set of gaps) are the shared pieces in slice 1.

## 7. Rules it breaks

One.

- **The glossary's word "Interested".** The glossary has an Alert marked "Interested" or "Not for me". Openings need a way to remember one worth a call (job 3), and today they can only be set aside. Having "Interested" for Trials and "Keep" for Openings would be two names for one thing, which the critique already lists as a fault. The concept uses "Keep" for both, and keeps "Not for me" for both. The case for it: one word, one star, one list (Kept). The cost: `CONTEXT.md` changes (Alert: "Keep" or "Not for me"; Opening gains Keep), and the stored value for Alerts changes name.

Not breaks, but worth knowing:

- The distance limit starts on, from the Profile. It hides 158 Openings by default for the sample Member, and it says so on every screen of the list, which is what the rule asks.
- The Member's own waiting period is shown beside a Clinic's dates. That is the rule's own pattern (the Member's fact beside the study's), with no verdict.
- Rows clamp the stay to one line with an ellipsis. The whole text is one tap away, unchanged.

## 8. What it takes away

- **The Alerts tab and the Watches tab.** Each goes from 1 tap to 3. Who would miss them: both Members, since 4 Follows are held by 2 Members. They would not miss Alert reading yet, since 0 Alerts exist.
- **The late-Check banner on every page.** It shrinks to a dismissible strip on Openings for Members who follow a Watch, and a line on the Trials screen. A Member who does not follow a Watch no longer hears of a failing Check, which affects nothing they see.
- **The greeting card ("13 new Openings today", the guinea pig on a stool, "top pay right now").** Replaced by one line. The picture remains only in empty states. Who would miss it: nobody counted, but it is the app's face; the owner may want it back as a small mark.
- **The waiting-period card (98px) on Openings.** Replaced by a line (about 20px) while a period runs. Today 0 Past studies exist, so no Member sees it.
- **Top pay as the default order**, and **"By Clinic" as a sort** (now the Clinics screen, 2 taps).
- **The word "Interested"**, and the "Notifications" row (one word, Pushes).
- **The Settings page and the avatar link** (You, a tab).
- **Dense Alert rows** (236px to about 112px, the Phase 1 explanation no longer repeated).

## 9. Shipping in slices

Each step goes live alone; the old tabs and routes keep working until the last.

1. **Shared pieces, no visible change.** Per-page titles, focus and announce on a page change, `aria-current`, one loading pattern, one failure pattern with Try again, the type, gap and card tokens. This is the fix for the critique's faults 4 to 6.
2. **Home reshaped.** Remove the banner from Openings, replace the greeting and waiting-period card with the two-line status, flat rows with the stay clamped, the comma in "1,070 miles". Four tabs still. First content from 519px to 164px.
3. **Distance limit and Best deal.** Both already asked for; the "158 farther" row; "Pay not listed".
4. **Opening page** at its own address, with the sticky bar, the Push switch (using the existing per-Clinic Push) and the two set-aside rows. A Push for a new Opening links to it.
5. **Clinics screen** with the Push switch per row and "Take off my list" moved in. "By Clinic" sort is removed.
6. **Keep.** A new per-Member mark on an Opening (it needs a new stored value and a Kept page, linked from Home at first), and the rename of "Interested" on Alerts, after the owner decides the word.
7. **Trials hub and the home strip.** A Trials screen with the Alerts and Watches segments, the unread strip and the late-Check strip on Openings, the dot on the tab. Alert and Watch pages keep their addresses, so old Pushes and links still open.
8. **Tab bar to three.** Openings, Kept, You. Only after slice 7, so no Alert is unreachable.
9. **You, Profile and Waiting period split, Pushes**, the Alert's sticky bar, the Watch editor's preview at the top, the manifest line. Then the old Settings page is deleted.

## 10. Risks

1. **A Trial Alert or a failing Check is missed because the Alerts tab and the banner are gone.** Both Members follow Watches. The strip and the You dot are the only warning, and a Member who dismisses the strip, or never looks at You, may go days unaware. 0 Alerts have been made, so today it costs nothing, but when the first one comes, the Push is the only thing reaching them. ADR 0002 says the Alert list is the truth when a Push is missed; here it is three taps away.
2. **The home screen looks empty.** The sample Member has 3 of 161 Openings within 100 miles, and the 158 are behind one row. A Member may read "3" as "the app has nothing", or may not tap the row, so they never see Medpace at 372 miles. A Member with no ZIP (1 of 2 Members has one) sees 161 with no limit and no distance order, which is a worse list. Both cases hurt more than a longer list would.
3. **Keep needs data the app doesn't keep.** 28 Openings left a list in 7 days (17% of 161). A kept Opening that has left needs its Clinic's words stored beyond the list, which ADR 0003 limits for Pfizer to the title, pay, who it is for and the link, and which is new copying for the rest. Without storing it, a kept Opening turns into "No longer listed" with nothing in it. Also, 0 Openings have ever been set aside, so Keep may be unused as well.

## 11. Three screens to draw

Budgeted lines are 14px text at about 20px; a tab bar is 64px at y748 on screens 1 and 3; screen 2 has none.

### Screen 1: Openings (what a Member sees on opening the app)

Rows used: `CONTENT.md` 1, 2 and 3, and the small facts. Elements, top to bottom:

1. Title row, y0, 56: "Openings" (28px bold); button "Clinics" at the right.
2. Status line 1, y56, 28: "3 within 100 miles · 2 new today". (Small facts: 3 first seen today; rows 1 and 3 are today.)
3. Status line 2, y84, 24: "Your waiting period runs until Dec 18 ›".
4. Chip row, y112, 52: "Best deal ▾", "100 miles ▾", "Filters".
5. Row for Opening 1, y164, 132: pay "$22,524 to $23,132" with a star at the right; title "Clinical Research Study for Adults on GLP-1 Medication" (2 lines); "Fortrea · Madison, WI · 1 mile" with tag "New today"; stay "1 stay of 4 to 8 nights & 12 to 16 outpatient visits" (clamped to one line). No When line, since the list gives none. Who and Code are not drawn.
6. Row for Opening 2, y296, 130: pay "$10,784"; title "Healthy Men, age 18-55 needed"; "Fortrea · Madison, WI · 1 mile"; stay "1 stay of 20 nights & 1 follow-up visit"; When "Dec 03 2026 - Dec 29 2026".
7. Row for Opening 3, y426, 130: pay "$4,200"; title "Champagne"; "AbbVie · Grayslake, IL · 85 miles" with "New today"; stay "Overnight"; When "13 or 14 December 2026".
8. Group row, y556, 56: "158 farther than 100 miles ›" and "Nearest: Medpace, Cincinnati, 372 miles". (From `CONTENT.md` 4 to 6: 161 minus 3.)
9. Push row, y612, 48: "Push is on at Fortrea Madison and AbbVie ›".
10. Foot line, y660, 24: "161 Openings at 27 Clinics · lists read 12 minutes ago".
11. Tab bar, y748, 64: Openings (selected), Kept, You.

First real content at y164. Blocks end at y684; 64px of slack above the tab bar.

### Screen 2: Opening

Row used: `CONTENT.md` 2 (Fortrea, Madison), with Clinic, Place, Miles, Pay, Title, When, Stay, Who and Code all drawn. Elements:

1. Back, y0, 48: "‹ Openings".
2. Pay, y48, 40: "$10,784" (32px).
3. Title, y88, 56: "Healthy Men, age 18-55 needed" (22px, 2 lines).
4. Clinic line, y144, 30: "Fortrea · Madison, WI · 1 mile".
5. Dates, y174, 56: label "Dates", value "Dec 03 2026 - Dec 29 2026"; under it (14px) "Your waiting period runs until December 18, 2026".
6. Stay, y230, 52: label "Stay", value "1 stay of 20 nights & 1 follow-up visit" (2 lines).
7. Who, y282, 32: label "Who", value "Age 18-55".
8. Study code, y314, 32: label "Study code", value "782640 1".
9. First seen, y346, 28: "First seen 4 days ago, on Fortrea's own list" (14px). (CONTENT: the rest were seen 4 to 37 days ago, so "4 days" is the lowest of that range; use it as the sample.)
10. Push switch row, y374, 72: "Push me when Fortrea lists a new Opening", "On for this phone" (Small facts: Push is on at Fortrea Madison).
11. Heading, y446, 28: "Not interested?".
12. Two rows, y474, 128: "Not this time" with "Shows again if the Clinic lists it with new dates or a new group."; "Not for me" with "Hides this study at Fortrea, every group, now and later."
13. Sticky bar, y740 to 812 (72, no tab bar): "Keep" (outline), "Open at Clinic ↗" (filled).

Content ends at y602; sticky bar at the foot; 138px of slack between them.

### Screen 3: You

Rows used: none of the 12 Openings. It uses the small facts ("Push on at 2 Clinics (Fortrea Madison, AbbVie), 2 Watches, and no unread Alerts") and the Member's profile line of `CONTENT.md` (ZIP 53703, 100 miles, waiting period to December 18, 2026). Elements:

1. Title row, y0, 56: "You".
2. Section label, y56, 32: "Your setup".
3. Row, y88, 64: "Profile"; "ZIP 53703 · up to 100 miles"; chevron.
4. Row, y152, 64: "Waiting period"; "Runs until December 18, 2026"; chevron.
5. Row, y216, 64: "Pushes"; "On at 2 Clinics"; chevron.
6. Row, y280, 64: "Clinics"; "Fortrea Madison and AbbVie have Push on"; chevron.
7. Section label, y344, 32: "Trials from ClinicalTrials.gov".
8. Row, y376, 64: "Watches"; "2 followed"; chevron.
9. Row, y440, 64: "Alerts"; "No unread Alerts"; chevron.
10. Section label, y504, 32: "App".
11. Row, y536, 64: "Appearance"; segmented "Match this device | Light | Dark" (3 buttons, 44px).
12. Row, y600, 64: "The group"; "Members, Tip, Leave"; chevron.
13. Foot line, y668, 24: "GuineaPing" and a one-line what-it-is.
14. Tab bar, y748, 64: Openings, Kept, You (selected, dot if there were any unread).

Content ends at y692, inside the 748px above the tab bar.
