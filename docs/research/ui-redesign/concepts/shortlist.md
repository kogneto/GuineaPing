# Shortlist: decide and keep

## 1. What it is

Shortlist makes every Opening and every Trial something a Member decides on once (Keep, Not now, Never), and makes what they kept, "My list", the place where they act: who to contact, what is still open, what changed.

Today the app is a long list of Openings with two negative marks, and nobody has used either (0 Openings set aside, 0 Clinics taken off, 161 Openings at 27 Clinics). A list that never shrinks gives a Member nothing to come back to. In Shortlist the home screen, "New", holds only what the Member has not decided yet, so it shrinks as they work through it. Each row has a one-tap Keep and a one-tap Not now. Detail lives in a sheet, not in a row. What a Member keeps goes to My list, which shows what is still on the Clinic's list, what has left it, and any Update to a kept Trial. When most things are decided, the home screen is a short queue, a count, and the top of the list the Member kept. The Alert list, the Watches tab and the greeting card stop being places of their own.

## 2. Navigation

Three tabs in the bar: **New**, **My list**, **You**.

- **New**: the queue of Openings and Trials the Member has not decided on yet, newest first by default. It is where a Member scans and decides. A new Alert is a Trial in this queue, at the top. This is the screen the app opens on.
- **My list**: what the Member kept (Kept) and what they set aside (Set aside), in two parts of one screen. It is where a Member contacts a Clinic, sees what changed, and puts things back.
- **You**: everything set up once or rarely. The Profile and Past studies, Pushes and Devices, Clinics, Watches, Members (the Organiser only), Appearance, and the Tip link. Each opens as a page with a Back that returns to You.

The tab bar is 64px. A dot on My list means something changed on a kept item. A dot on You means ClinicalTrials.gov has not been checked for over a day, or that Pushes are blocked on this phone.

## 3. Screens

### Pieces every screen shares

These are written once and used everywhere. They answer the critique's faults 1, 3, 4, 5 and 6.

- **The three decisions.** Keep: put it on My list. Not now: set it aside for a reason that will change. For an Opening this is today's "Not this time": that entry as it stands, and the same study listed again with new dates shows again. For an Alert it hides it from New and keeps its Updates; an Update brings it back. Never: set it aside for a reason that won't change. For an Opening this is today's "Not for me": the study at that Clinic, every group. For an Alert it is today's "Not for me" and stops its Updates. An entry with no study code has only Keep and Not now, and the sheet says why (see "Openings that don't say"). Every decision can be changed: a decided item shows its decision as pressed, and another tap moves it.
- **Row.** Compact: about 100px for an Opening. Four lines at most, each one line long with an ellipsis: pay and miles, Clinic and place, title, then when and stay. Keep and Not now are two 76 by 40px buttons stacked on the right. Tapping the rest of the row opens its sheet. The row never repeats an explanation (no Phase 1 text on every row).
- **Sheet.** A page over the screen, 716px tall on a 812px phone, with a handle and a Close button. It is a route, so the Back button closes it and the list underneath keeps its place, order and limits. Focus moves into it and returns to the row that opened it. The decision bar is pinned to its foot (72px), so the actions are on screen however long the content is.
- **Toast with Undo.** After any decision, a bar above the tab bar says what was done to what: "Not now: Fortrea, Madison. Undo". For an Opening with a study code it also offers "Never". It stays 8 seconds, is spoken out as a status, and does not take focus.
- **Loading, failing, empty.** Loading shows grey rows of the same height as real rows, never the bare word "Loading…". A failed load shows one block (about 140px): a plain sentence, the reason if known, and a "Try again" button, with the tab bar still working. An empty state says which list is empty and what to do next.
- **Titles, focus, Back.** See section 6.
- **Type and space.** Four sizes (13, 16, 20, 28px), two weights (400, 700), a 4px spacing step, two radii. The 16 colour tokens stay. Every control gets a pressed state and a visible focus ring.
- **Words.** "Pushes" and "Push" everywhere (never "notifications" except on the phone's own prompt). The back link says "Back" or Close.

### New (home)

For: scanning what is new and deciding on it quickly. First 812px (phone 375 wide), top to bottom:

| Block | Height | y from top |
| --- | --- | --- |
| Top bar: "New", a caption "159 to decide · 2 new today", a Filters button | 52 | 0 |
| My list strip: line 1 "My list · 3 kept · 0 set aside" with an arrow, line 2 the Waiting period line when the Member has one ("Waiting period runs until December 18, 2026"); 44 tall without a Waiting period | 60, then 8 gap | 56 |
| Controls: an order chip ("Newest") and a distance chip ("Any distance") | 44, then 8 gap | 124 |
| Rows, five full ones at 100 + 8 gap each | 540 | 176 |
| The top of a sixth row | 32 | 716 |
| Tab bar | 64 | 748 |

The first real content, the strip, starts at 56px. The first Opening row starts at 176px (today it starts at 309px, or 519px with the banner and the Waiting period card). There is no banner, greeting or picture above the queue.

- A note (a Waiting period that has ended, a Follow that ended) shows as a 56px row above the strip with an "OK" button, and only until it is answered.
- Order chip: Newest (default), Best deal, Nearest, Top pay. Distance chip: see section 6.
- A "New today" tag sits on a row first seen today. A row's age in days is not shown (the sheet has it).
- The queue ends with "Clinic lists read 12 minutes ago" and "Show what you set aside".
- **When most things are decided**, fewer than five rows are left. Under the last row a block "From your list" appears: a 32px header, up to three compact kept rows of 64px (pay or title, Clinic, a changed tag), and a "See My list" link of 44px. With no rows left the queue is replaced by a 120px "All decided" block with a small guinea pig, then the same "From your list" block. So the home screen of a Member who has decided most things starts with their list, not with an empty page.
- A Member with no ZIP code sees no miles on rows (Profiles with a ZIP code: 1 of 2 Members). The distance chip reads "Add ZIP code" and goes to the Profile.
- Failing, loading and empty: the shared pieces. A failed load of `/api/me` shows "Try again", not "You're not signed in".

### Opening sheet

For: judging one Opening, then deciding or opening it at the Clinic. First 812px (the sheet starts at 96px; the dimmed screen shows above it):

| Block | Height |
| --- | --- |
| Handle | 16 |
| Tag line ("New today" or "First seen N days ago") and Close | 44 |
| Pay, 28px | 40 |
| Title, 20px (up to 3 lines; 28 for one) | 28 to 72 |
| Clinic, place, miles | 28 |
| When: label and the Clinic's words; if missing, "The Clinic's list doesn't say" in grey | 52 |
| Your Waiting period band, only if the Member has one and the Opening gives a When: "Your waiting period runs until December 18, 2026", beside the dates and with no verdict | 40 |
| Stay | 52 to 72 |
| Who | 52 to 72 |
| First seen | 28 |
| "Open at Clinic" button | 48 + 8 gap |
| "Push for new Openings at (Clinic)" with a switch | 56 + 4 gap |
| Note on Never when it is missing | 40 |
| Decision bar: Keep, Not now, Never | 72 |

The Opening's code is shown last, small, when there is one. Nothing is cut or rewritten: the sheet shows each field in the Clinic's own words in full.

### Trial sheet (an Alert)

For: judging a Trial a Watch found, or one a Member sent. Replaces the Alert page (3,710px with the actions at 2,932px and 3,008px today). First 812px of the sheet:

| Block | Height |
| --- | --- |
| Handle, tag line ("New Alert, 18 hours ago" or "Update"), Close, More (send to a Member) | 60 |
| Update block, only when there is one: what changed, in 16px bold, first | 56 |
| Title, 20px, up to 3 lines | 84 |
| Facts: "Recruiting now · Phase 1 · Tests a drug", then "Ages 18–55 · Healthy volunteers welcome" | 48 |
| Nearest site with its distance, and "Also Dallas, Texas." | 48 |
| "Open on ClinicalTrials.gov" button (says it opens a new tab) | 48 + 8 |
| "Points to check" header with the count | 32 |
| The first two points: the study's line, then the Member's own fact | 2 x 88 |
| Decision bar (pinned): Keep, Not now, Never | 72 |

The other points, "Found by" Watches, the Member's note and "Show all" Entry criteria scroll inside the sheet while the decision bar stays. The note saves when the field loses focus, so Back does not lose it. A failed Profile load says so where the facts would be.

### Filters and order sheet

For: setting the limits once. Opened from Filters (or either chip). 716px sheet:

| Block | Height |
| --- | --- |
| Handle, "Filters and order", Done | 60 |
| Order: Newest, Best deal, Nearest, Top pay as chips (two lines) | 24 + 96 |
| Distance: Any, 25, 50, 100, 250 miles, and a line "Your Profile says 100 miles" when it does | 24 + 48 + 24 |
| Caption "Hides 9. Show them" | 28 |
| Dates: from, to, then "128 give no date and always show" | 24 + 56 + 28 |
| Follow-up visits: no more than a number, then "Openings that don't say are always shown" | 24 + 48 + 28 |
| Foot button "Show 148 Openings" | 72 |

### My list: Kept

For: what to contact, what is still open, what changed. First 812px:

| Block | Height | y |
| --- | --- | --- |
| Top bar: "My list" | 52 | 0 |
| Waiting period band (when the Member has one) | 40 | 56 |
| Switch: "Kept 3" and "Set aside 0" | 44 + 8 | 104 |
| Group "Changed" header and rows (only when something changed) | 32 + rows | 156 |
| Group "To contact" header with count | 32 | 156 (no Changed) |
| Rows, 154px for an Opening and 172px for a Trial, 8 gap | as needed | 188 |
| Footer line "Kept ones show whatever your limits are" | 28 | after the last row |
| Tab bar | 64 | 748 |

- A kept Opening's row has the same four lines as New but with two buttons across the foot instead of Keep and Not now: "Open at Clinic" and "Contacted". "Contacted" is a tick the Member sets, with the day, moving the row to a "Contacted" group at the foot. The Clinic's phone number is not in the data (Openings link to the Clinic's page), so the group is "To contact" and the button opens the page where the Member calls or fills in a form.
- A kept Trial's row: title (two lines), "Recruiting now · Phase 1", nearest site and distance, "4 points to check", and "Open on ClinicalTrials.gov" and "Contacted".
- **Changed** holds three things, and only these, because they are all the app knows: a kept Opening that has left the Clinic's list ("Gone from the Clinic's list on (day)", faded, with "Remove" and no contact button); a kept Opening that came back ("Back on the Clinic's list"); and a kept Trial with an Update (the Update first, in bold). When a Clinic lists the same study again with other dates or code, it is a new entry: if the kept entry has a study code, My list says "This study is listed again, with different words" and links to the new entry. An entry with no code cannot be matched, so it simply shows as gone.
- A Clinic that is not read has no Openings, so it has nothing to keep. If a read fails, the Openings stay as they were and nothing is marked gone (as in ADR 0003).
- Kept items ignore the distance, date and follow-up limits. The footer says so.
- Order inside a group: newest kept first. There is no sort control here.

### My list: Set aside

For: seeing what was set aside, and putting it back. Same top bar and switch. Then, 28px headers and 76px rows (pay or title, Clinic, a "Put back" button):

- "Not now" (n): the entries as they were set aside.
- "Never" (n): grouped by study and Clinic, one row each, however many entries it covers ("Fortrea, study 781236, 2 entries").
- Empty: "Nothing set aside yet. Not now and Never move an Opening here, and it is not removed."

### You

For: the places set up once. First 812px:

| Block | Height |
| --- | --- |
| Top bar "You" | 52 |
| Name line: the Member's email, "Organiser" if so | 56 |
| Row "Profile and past studies": "ZIP 53703 · 100 miles · 0 past studies" | 76 |
| Row "Pushes": "On, 1 Device" or "Off on this phone" | 76 |
| Row "Clinics": "Push on at 2 · 0 taken off" | 76 |
| Row "Watches": "2 followed" and, when stale, a warning dot and "ClinicalTrials.gov last checked 3 days ago" | 76 to 100 |
| Row "Members" (Organiser only) | 76 |
| Appearance: Match this device, Light, Dark | 72 |
| Row "Send a tip" | 76 |
| "Leave GuineaPing" at the foot, with a confirmation | 56 |

Pushes and the Profile come before Appearance. The late-Check warning lives on the Watches row and the Watches pages, which is where it matters, and not as an 88px banner on every page.

### Clinics (from You)

For: Pushes per Clinic, taking Clinics off, putting them back. Replaces the "By Clinic" order and the per-Clinic buttons on today's Openings page. First 812px: top bar with Back (52), "Clinic lists read 12 minutes ago" (28), then one 76px row per Clinic, nearest first: name, place and miles, "(n) Openings now" or "No Push: you open its list yourself", and a Push switch named for the Clinic. Eight rows fit. Foot: "Taken off (0)" with Show. Taking a Clinic off is in the row's sheet, with a confirmation and an Undo.

### Profile and past studies (from You)

For: setting up once, and Waiting periods. First 812px: top bar with Back and Save pinned (52), the Waiting period card (72, only when a Past study exists), the "Past studies" header (32), each study as a 64px row (name, end day, days to wait; Change and Remove are in its sheet and name the study), an "Add a past study" button (48), then the Profile grouped in three folded sections: "Where you live and how far" (ZIP code and miles; open by default), "About you", "Body and habits". A fault found on Save is shown beside its field and the page scrolls to it. Adding a study says so ("Added: Fortrea, October") and shows it in the list at once. A failed Past study load says so (it does not look like having none).

### Pushes (from You)

For: turning Pushes on for this phone and seeing Devices. First 812px: top bar with Back (52), a 72px status block that reads whether notifications are already blocked before offering "Turn on", a 120px "Add to your Home Screen" block only on an iPhone not yet installed, then Devices as 64px rows ("This phone" first). "Send test" and "Remove" are in the row's sheet, which names the Device. A failed list shows "Try again" in place of "Loading…".

### Watches, Watch page, Watch editor (from You)

- **Watches** (52 top bar with a "New Watch" button; 56 stale-Check line when it applies; rows of 84): name, "(n) Recent matches" or "none yet", and a switch named "Follow (Watch name)". Unfollowing has an Undo toast. A failed Follow says so. Stale-Check line: "ClinicalTrials.gov last checked 3 days ago. New trials will appear once checks work again." Three Watches, four Follows, 177 Checks and 0 Alerts are today's numbers: this page is quiet by nature, so it sits under You.
- **Watch page**: top bar with Back and the name (52), the Follow switch row (56), then Recent matches as rows like New's rows with Keep and Not now. Each opens the Trial sheet. The explanation of what a Recent match is is one folded line under the header, not three sentences above the first match. Edit and Delete (with confirmation) are in a More menu for the Owner.
- **Watch editor**: top bar with Cancel and Save pinned (52), a pinned line "14 Recent matches. Show" (44) that opens the preview in a sheet, then the fields: Name, Conditions, Keywords (not folded), where and how far (filled in from the Profile at once, with a line saying so), kinds, phases, statuses, age, sex, healthy volunteers, Clinics, Private. Each fault is shown beside its field. "Private" says it ends other Members' Follows. A half-filled form asks before leaving.

### Members (from You, Organiser only)

Top bar with Back (52); an invite field and button (88); Members as 64px rows with Remove in the sheet. What Invite or Remove did is a toast, not text under the list.

### Not signed in, failed, not found

One full-screen block shared by all three: a small guinea pig (96), a heading that names the page (28), one plain sentence (48), a "Try again" or "Go to New" button (48). A failure to load `/api/me` other than a 403 says "Couldn't reach GuineaPing" and offers "Try again". The not-found page has a heading.

## 4. The six jobs

Taps count from opening the app, which lands on New.

1. **Scan what's new: 0 taps.** The queue is newest first. Five rows are on screen, "2 new today" is in the top bar, and a row first seen today says so. Each row gives pay, Clinic, miles and title.
2. **Judge one: 1 tap** (the row opens the sheet with every field). **Open it at the Clinic: 2 taps** (row, "Open at Clinic"). From a Push: opening the Push shows the sheet, so judging is 1 tap and the Opening's Clinic page is 2.
3. **Keep track.**
   - Keep one: 1 tap (Keep on the row). Not now: 1 tap. Never: 2 taps (Not now, then "Never" on the toast; or row, then Never in the sheet).
   - See what was kept: 1 tap (My list). See what changed: 0 taps (the strip says "1 gone" and the My list tab has a dot) and 1 tap to read it.
   - Contact one: 2 taps (My list, Open at Clinic). Mark it contacted: 2 taps.
   - Put back one set aside: 3 taps (My list, Set aside, Put back).
   - Undo a decision just made: 1 tap on the toast.
4. **Be told.** To receive: 0 taps; opening a Push shows the sheet, 1 tap. To set up Push for a Clinic (once): 2 taps from any of its Openings (row, the switch in the sheet), or 3 from You (You, Clinics, the switch). To turn Pushes on for a phone (once): 3 taps (You, Pushes, Turn on) and then the phone's own prompt. To follow a Watch (once): 3 taps (You, Watches, the switch). A Push for something kept is not added: changes show on My list.
5. **Know when they're free: 0 taps** when the Member has a Past study (the strip on New says "Waiting period runs until December 18, 2026"; today 0 Past studies are recorded, so for now the line shows for nobody until one is). The line also tops My list, and each dated Opening's sheet puts it beside the Clinic's dates. To set it up (once): 3 taps to the Add button (You, Profile and past studies, Add a past study), then the fields.
6. **Set up once.** ZIP code and how far: 2 taps to the Profile (You, Profile and past studies) and the fields are open at once. A distance limit: 2 taps (the chip, a distance). Pushes: 3 taps. A Watch: 3 taps to New Watch. Appearance: 1 tap on You, 1 more to choose.

## 5. Openings that don't say

None of these is hidden or guessed. Each is shown as "the Clinic's list doesn't say" in plain grey, and a limit or an order treats it the same way every time.

- **128 with no date (of 161; 33 give one).** They are always shown, including when a date limit is set; the Filters sheet says "128 give no date and always show". The row's fourth line shows the stay when there is no date. The sheet's When says "The Clinic's list doesn't say" and the Waiting period band is left out (there are no dates to put it beside). Newest, Best deal, Nearest and Top pay do not use dates, so they are unaffected.
- **92 with no stay (of 161; 69 say something, about 65 name nights or visits).** They are always shown, including under a follow-up limit. In Best deal ("shortest stay" is one of its four keys) they sort after those that give a stay, and the row's fourth line says "Stay not listed" in grey so the Member sees why one ranks low. A row with no date and no stay says "Dates and stay not listed". The sheet's Stay says the same.
- **15 with no pay (of 161; 146 say something, a few only "TBD").** The row says "Pay not listed" where the amount would be; "TBD" is shown as the Clinic wrote it. In Top pay and Best deal they sort last. They can be decided on like any other: Not now is one tap, which suits the quick way a Member clears these.
- **No study code.** Only Keep and Not now are offered; the sheet says "Never isn't offered: this entry has no study code, so only this entry can be set aside". This is today's rule and is kept.
- **"Healthy".** 86 say "healthy" somewhere; the other 75 are a mix of patient studies and ones that don't say. Shortlist adds no healthy filter and shows the Clinic's words. A Member clears the patient studies by deciding Never, once per study.

## 6. Carried over

- **Distance limit.** The second chip on New (the first screen), a row in the Filters sheet. Choices: Any distance (the default), 25, 50, 100, 250 miles. It is measured from the Profile's ZIP code and never from anything else, and the sheet suggests the Profile's own "how far" when there is one. It is kept on the phone or computer it was set on, like the date and follow-up limits. The chip says how many it hides ("100 mi · 9 hidden") and the sheet's "Show them" ends the limit. Without a ZIP code it reads "Add ZIP code". It does not apply to My list.
- **Best deal order.** One of four choices in the order chip: nearest, then shortest stay, then fewest follow-up visits, then highest pay, as the brief names them. A Member without a ZIP code gets the other three keys, and the chip says so. Openings that don't say a stay or a follow-up count sort after those that do (never hidden). It applies to New only; My list is grouped, not sorted.
- **An Alert's on-screen actions.** In the Trial sheet, Keep, Not now and Never are in a pinned 72px bar and "Open on ClinicalTrials.gov" is right under the facts, so the actions are visible from the first screen whatever the length of the page. Never says that it stops Updates, and an Undo toast follows. "Interested" is Keep and "Not for me" is Never; Not now is new for Trials (see Slices).
- **Titles, focus and Back.** Every tab and sheet sets its own title ("New · GuineaPing", "My list · GuineaPing", "Champagne, AbbVie · GuineaPing"). A tab change moves focus to the page's heading and announces it. Tab links carry `aria-current`. A sheet is a route: Back closes it, the queue underneath keeps its place, order and limits (held in the address and the session, not in memory), and focus returns to the row that opened it. A switch, order or limit change is announced ("Showing 148 of 161"). The avatar link is gone, so "Settings" is no longer two things.

## 7. Rules it breaks

One: **plain words, the glossary's terms.** Shortlist changes some of the words the glossary has decided:

- Opening "Not this time" becomes "Not now", Opening "Not for me" becomes "Never", Alert "Interested" becomes "Keep", and Alert "Not for me" becomes "Never".
- The glossary's **Alert list** ("every Alert a Member has received, newest first, each marked read or unread") stops being a screen. Each Alert is in exactly one of three places: New (undecided), My list (kept) or Set aside, and no place shows all of them in time order.
- The Settings row "Notifications" becomes "Pushes".

The case for it: the three words are the decision itself and fit a button 76px wide, and "Never" says what the glossary's long definition of "Not for me" says (a reason that won't change). No Alert has ever been created (0 in the live counts, 177 Checks), so the Alert list is a screen with nothing on it for now, and the push-missed safety it exists for is still met: an Alert stays in New, undecided, until the Member decides. The loss is real, though: the one view of everything received, in order. The owner decides; if it is refused, the labels can go back and "Interested" and "Not for me" stay, and the shape of the app does not change. CONTEXT.md would change in the same slice as the labels.

The other five rules hold. The Clinic's words are shown unchanged and in full in the sheet; rows only cut a line short with an ellipsis. Nothing is hidden silently: the top bar and strip count what is to decide and what was set aside, the distance chip counts what it hides, and Set aside shows everything and can put it back. The Waiting period is shown beside a Clinic's dates, with no verdict. Kept, set aside and Contacted are the Member's alone. No new source is read.

## 8. What it takes away

From today's app, and who would miss it:

- **The greeting card** ("13 new Openings today", top pay, a picture): 128px above the content. Its count moves into the top bar. Someone who likes the picture would miss it; the guinea pigs stay on empty and failed states. "Top pay right now $44,900" is gone as a headline (Top pay is an order).
- **The late-Check banner on every page** (88px). It moves to the Watches row and Watches pages, and a dot on You. A Member waiting for a Trial Alert would miss it on New; the dot is how they learn it.
- **The Waiting period card** (98px): it becomes one line in the strip.
- **The Alerts tab and the Alert list as a place**, with its "All / Interested / Not for me" views and "Nearest first". The Member with an Alert (none yet) would miss one list of everything received. They see them in New, Kept and Set aside.
- **The Watches tab.** Watches move behind You, which is 2 taps and not 1. The Members who follow Watches (4 Follows by 2 Members) lose a tap and the half of the tab bar they had.
- **The "By Clinic" order and the per-Clinic buttons on the Openings page** (Push on, Take off my list, "set aside" counts). They move to You, Clinics. The Member who turned Push on at 7 Clinics would miss seeing it beside the Openings; they get it in the sheet and on Clinics.
- **"Not this time" and "Not for me" as the only marks on a row.** Not now and Never are one tap and two taps away.
- **The avatar link and the "← Alerts" / "← Watches" / "← Back" links**, for Close, Back and tabs.
- **Long pages with actions at the foot** (the Alert page, the Profile's Past studies below the fields).

## 9. Shipping in slices

Each step goes live while the rest of the app works as it did.

1. **Shared pieces.** Page titles, focus on a page change, `aria-current`, the state-keeping on Back, "Try again" on a failed load, "Pushes" for "Notifications", the type scale and pressed states, and the late-Check banner reduced to the pages it matters on. No new screens. This can ship alone and fixes most of the critique's fault list.
2. **Keep on Openings, in today's page.** One new mark for an Opening, "Keep", beside the two it has. A "Keep" button on the row, the Opening sheet over today's page (the same fields), the labels renamed (with CONTEXT.md), and the Undo toast. A kept row has a "Kept" tag. The Openings page is still the home.
3. **My list, reached from a link on the Openings page.** A "My list" page with Kept and Set aside, and the "Open at Clinic" button. It is a link in the page header first, not a tab. Set aside gets "Put back".
4. **Gone and back.** The server keeps a kept Opening after it leaves the list and records the day (the read already knows which Openings left: 28 did in 7 days). My list gets the Changed group. Study-code matching for "listed again" can wait.
5. **Alerts join the model.** Keep, Not now and Never on the Alert page (a third mark value, "Not now", is new for Trials and needs the server), the Trial sheet with the pinned bar, and kept Trials on My list, with an Update in Changed. The old Alert list still works.
6. **New becomes the home, and the tab bar changes.** The queue of undecided items with the strip, the order and distance chips, and the Filters sheet; the tab bar becomes New, My list, You; Watches move under You; Clinics page. The old Alerts tab and its list go. The greeting and banner go.
7. **Contacted and the note on kept Openings**, and the Push switch in the sheet.

The only order that matters: 2 before 3, 4 and 5; 6 last of the screens, since it moves places people use.

## 10. Risks

1. **Nobody decides.** Today 0 Openings are set aside in the live app, and 0 Clinics taken off. If a Member who sees Keep and Not now still decides on none of 161 Openings, New is the old long list with more buttons, and the idea does not hold. There are 2 Members, so one weak month is not proof either way. Slice 2 is cheap on purpose: count Keeps and set-asides over two weeks before building 5 and 6.
2. **"Gone" and "listed again" can mislead.** A Clinic changing an entry's dates or code makes a new entry (the glossary counts it as new), so a kept Opening can read "gone" while the same study sits in New, undecided. Entries without a study code cannot be matched at all. A false "gone" costs the Member a call they did not make. A parser that fails to find anything keeps the old Openings (ADR 0003), which protects against a mass false "gone", but not against one edited entry.
3. **Trials lose their place.** The app began as Trial Alerts, yet it now has 0 Alerts from 177 Checks, and Shortlist moves Watches behind You and ends the Alert list. If Checks start working, a Member opens an app that looks like an Openings app. The answer is the dot on You, a new Alert at the top of New, and a Push that opens the Trial sheet. The manifest description ("Alerts when a new clinical trial matches a Watch you follow") would need to change either way.

## 11. Three screens to draw

The Member in all three: Madison, WI (ZIP 53703), 100 miles, healthy volunteer, in a Waiting period until December 18, 2026. State: Openings 1 and 2 (both Fortrea, Madison) and the XR-204 Trial are kept; nothing is set aside; no Alert is unread. So 161 Openings minus the 2 kept leaves 159 to decide, and 2 of the 3 first seen today are still undecided (Opening 1 was one of the 3 and is kept; Opening 3 is another). Rows are drawn by the 812px budgets in section 3.

### Screen 1: New (what a Member sees on opening the app)

Elements, top to bottom (y is from the top of the 812px screen):

1. 0 to 52: top bar. "New", a caption "159 to decide · 2 new today", a "Filters" button on the right.
2. 56 to 116: My list strip. "My list · 3 kept · 0 set aside" with an arrow, then "Waiting period runs until December 18, 2026".
3. 124 to 168: two chips: "Newest" and "Any distance".
4. 176 to 276: row for Opening **3**: "$4,200" (Pay) with "85 mi" (Miles) on the right; "AbbVie · Grayslake, IL" (Clinic, Place) with a "New today" tag; "Champagne" (Title); "13 or 14 December 2026 · Overnight" (When, Stay). Keep and Not now buttons on the right.
5. 284 to 384: row for Opening **8**: "Up to $6,250" with "395 mi"; "Dr. Vince Clinical Research · Overland Park, KS" (cut with an ellipsis); "Healthy Volunteers"; "1 Screening visit, 1 Stay of 7 nights, 4 Outpatient visits" (When is "—", so the stay shows; cut with an ellipsis). Keep, Not now.
6. 392 to 492: row for Opening **4**: "$27,350 - Study Calendars Available" (cut) with "372 mi"; "Medpace · Cincinnati, OH"; "Healthy Adults, Ages 18-65, $27,350" (cut); "This study includes 18 outpatient visits…" (Stay, cut). Keep, Not now.
7. 500 to 600: row for Opening **7**: "$5 550" with "395 mi"; "Altasciences · Overland Park, KS"; "Healthy Participants (N96)(C1B)"; "1 to 5 Dec · 5 return visits" (When, Stay). Keep, Not now.
8. 608 to 708: row for Opening **6**: "Pay not listed" (grey) with "372 mi"; "Medpace · Cincinnati, OH"; "Have You Previously Taken, or Are Currently Taking a GLP-1 Medication?" (Title, cut); "Dates and stay not listed" (grey). Keep, Not now.
9. 716 to 748: the top 32px of a sixth row (any other Opening; its first line only).
10. 748 to 812: tab bar. New (selected), My list, You. No dots.

The rows after the first are in the order the designer chooses, since the sample gives ages only as "4 to 37 days"; no row shows an age.

### Screen 2: Opening sheet for Opening 3 (AbbVie)

Drawn as it appears after tapping the first row of Screen 1. Elements, top to bottom:

1. 0 to 96: the dimmed New screen behind (top bar and the strip visible, dimmed).
2. 96 to 112: sheet handle.
3. 112 to 156: tag line "New today" and a Close button.
4. 156 to 196: Pay "$4,200", 28px.
5. 196 to 224: Title "Champagne", 20px.
6. 224 to 252: "AbbVie · Grayslake, IL · 85 miles" (Clinic, Place, Miles).
7. 252 to 304: label "When", value "13 or 14 December 2026".
8. 304 to 344: a tinted band "Your waiting period runs until December 18, 2026", the Member's own fact beside the dates, with no verdict.
9. 344 to 396: label "Stay", value "Overnight".
10. 396 to 468: label "Who", value "Men and Women, Age 18-45, BMI 18-32".
11. 468 to 496: "First seen today".
12. 504 to 552: "Open at Clinic" button.
13. 560 to 616: "Push for new Openings at AbbVie" with its switch on (the Member has Push on at AbbVie).
14. 616 to 656: a grey note "Never isn't offered: this entry has no study code, so only this entry can be set aside." (Code is "—".)
15. 656 to 740: empty space.
16. 740 to 812: the pinned decision bar with two buttons, "Keep" (main) and "Not now".

### Screen 3: My list, Kept

Elements, top to bottom:

1. 0 to 52: top bar "My list".
2. 56 to 96: band "Waiting period runs until December 18, 2026".
3. 104 to 148: a two-part switch: "Kept 3" (selected) and "Set aside 0".
4. 156 to 188: group header "To contact · 3".
5. 188 to 342: kept row for Opening **1**: "$22,524 to $23,132" (Pay) with "1 mi"; "Fortrea · Madison, WI"; "Clinical Research Study for Adults on GLP-1 Medication"; "1 stay of 4 to 8 nights & 12 to 16 outpatient visits" (When is "—", so the stay shows); buttons "Open at Clinic" and "Contacted".
6. 350 to 504: kept row for Opening **2**: "$10,784" with "1 mi"; "Fortrea · Madison, WI"; "Healthy Men, age 18-55 needed"; "Dec 03 2026 - Dec 29 2026 · 1 stay of 20 nights & 1 follow-up visit" (When, Stay; cut with an ellipsis); buttons "Open at Clinic" and "Contacted".
7. 512 to 684: kept row for the **Alert** Trial: the title "A Study of the Safety and Blood Levels of XR-204 in Healthy Adults After Single and Repeated Doses" (cut to two lines); "Recruiting now · Phase 1 · Tests a drug"; "Nearest site: Madison, Wisconsin, 3 mi"; "4 points to check"; buttons "Open on ClinicalTrials.gov" and "Contacted".
8. 692 to 720: footer line "Kept ones show whatever your limits are."
9. 720 to 748: empty space.
10. 748 to 812: tab bar. My list (selected), no dot (nothing changed; the sample has no Update and no Opening that left a list, so the Changed group does not appear).
