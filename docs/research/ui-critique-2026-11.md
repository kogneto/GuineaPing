# UI critique and style audit, November 2026

What was found when every screen was looked at on 2026-11-29 and 30, kept here so the work that
follows has a list to tick off. The code was at `c2bf039` (the Openings page changes of #62 are in).

How it was done:

- Every screen at 375×812 (phone) and the main ones at 1024 wide, light and dark, in the local app.
- Local test data: 98 Openings from the saved copies of each Clinic's list, and the states in
  `ui-critique-seed.sql` beside this file (an unread Alert with a full listing, an Alert with an
  Update, a sent Alert, a note, a late Check). The Profile had ZIP 53703 and one Past study.
- Three readers went through the code of the Alerts, Watches and Settings screens.
- Lines marked **(code)** were read from the source and not reproduced on screen.
- Not looked at: Devices with Pushes turned on, a real screen reader, the live site.

Measured heights are from the phone size unless they say otherwise.

## The faults that repeat

Most findings are one of six faults, which is the case for fixing each once, as a shared piece,
and not screen by screen.

1. **Blocks stacked above the content.** The late-Check banner is 88px and shows on every page.
   The greeting is 128px. The waiting-period card is 98px. With all three, the first Opening
   starts at 519px (309px without the banner and the card) and the first Alert at 401px.
2. **Long pages with their actions at the foot.** An Alert with a full listing is 3,710px, with
   "Open on ClinicalTrials.gov" at 2,932px and "Interested / Not for me" at 3,008px. The Profile is
   2,959px, with Save at 1,542px and "Your waiting period" at 1,618px. The Watch editor is 3,939px
   with "More" open, and its preview of Recent matches starts at 2,570px.
3. **Dense rows.** An unread Alert row is 236px: a three-line title, four lines of facts in one
   dotted run, two lines of Watch names. The Phase 1 explanation is repeated on every Phase 1 row.
   An Update, which is the news, is the smallest and greyest line of its row.
4. **No shared pattern for loading, failing and feedback.** Six pages show the bare word
   "Loading…". A failed load shows a bare red line with no way to try again **(code)**. Several
   actions fail without a word **(code)**. Only the Openings page announces what a change did.
5. **Loose type and spacing.** 17 font sizes (26 declarations between 0.85 and 0.95rem), 5 weights,
   19 gap values, 6 radius values typed out beside the 2 tokens. No hover or pressed state on any
   control; focus is styled only on fields and the switch.
6. **Two names for one thing.** "Notifications" (Settings row), "Devices" (the page it opens) and
   "Push" (the glossary). "← Back" and "← Watches". "name" and "title" for the same part of a row.

## Screen by screen

Severity is Moderate unless it says Minor. None was Critical.

### Around every page (`App.tsx`, `router.tsx`, `index.html`)

- Every page is titled "GuineaPing"; a page change moves no focus and announces nothing.
  Tab links carry no `aria-current` **(code)**. `router.tsx:5-9`, `App.tsx:102-123`.
- Any failure to load `/api/me` other than a 403, being offline included, shows "You're not signed
  in" with no way to try again. `App.tsx:58`.
- Back links ("← Alerts") are one line of 0.9rem text. `styles.css` `.crumb`.
- Minor: the avatar link is 36px on a phone and is labelled "Settings", the same as the tab
  **(code)**. `App.tsx:126`.
- Minor: the not-found page has no heading; the signed-out and removed pages use the app's name
  as theirs **(code)**. `App.tsx:37, 67`.

### Openings (`ClinicsPage.tsx`)

- The banner and the waiting-period card undo most of what folding the filters gained (fault 1).
- 98 Openings are 24,500px. A distance limit and a "Best deal" order are planned.
- Minor: "1070 miles" has no comma.
- Minor: the greeting's picture sets its height (104px); on a phone a smaller one would save 30px.
- Minor: "Take off my list" wraps to its own line under By Clinic.
- Minor: in Filters, "Starts from … to …" breaks across two lines.

### Alert list (`AlertsPage.tsx`)

- Rows are dense and an Update is buried (fault 3).
- "Nearest first" drops every note, unread ones too, while the heading still counts them.
  `AlertsPage.tsx:36-37, 44`.
- The heading counts a note as an Alert ("3 new Alerts" for two Alerts and a note). Minor.
- Back from an Alert shows "Loading…" again and resets the view to "All", "Newest first"
  **(code)**. `AlertsPage.tsx:16-20`.
- A failed "OK" on a note does nothing and says nothing **(code)**. `AlertsPage.tsx:23-27`.
- Minor: choosing a view is not announced; "Nothing here." doesn't say which view is empty
  **(code)**. `AlertsPage.tsx:62, 69`.
- Minor: at 1024 wide the list is 977px and a line of facts runs to 186 characters.

### Alert page (`AlertPage.tsx`, `PointsToCheck.tsx`)

- The actions are at the foot of the page (fault 2). "Not for me" takes the Alert out of the list
  and stops its Updates, and the page says neither. Pressing it again undoes it, which the page
  doesn't say either. `AlertPage.tsx:157-161, 180-186`.
- "Where" lists every site and not the nearest one with its distance, which the list row gives.
  `AlertPage.tsx:31`.
- A note that hasn't been saved is lost on Back, with no warning **(code)**.
  `AlertPage.tsx:187-197`.
- A failed load drops the "← Alerts" link **(code)**. `AlertPage.tsx:23`.
- While a request runs every button is disabled, so the one in focus loses it; the result line is
  put on the page only when it has words, so it may not be read out **(code)**.
  `AlertPage.tsx:182, 193, 210-214`.
- A failed Profile or Past study load is ignored: the text still promises "your own fact beside
  each" and shows none **(code)**. `PointsToCheck.tsx:19-20`.
- "Show all" is one line of text tall and takes focus with it when pressed **(code)**.
  `AlertPage.tsx:130`.
- Minor: the title ran to five lines beside the first-open picture.
- Minor: "Who can join" names a row of facts and a heading with different content **(code)**.
  `AlertPage.tsx:30, 111`.
- Minor: "its own list" and "its listing" don't say where they go or that they open a new tab
  **(code)**. `TrialCard.tsx:26`, `AlertPage.tsx:114`.

### Watches list and Watch page (`WatchesPage.tsx`, `WatchPage.tsx`)

- Each row's button reads only "Following" or "Follow", with no Watch name, and changes its words
  as well as its pressed state **(code)**. `WatchesPage.tsx:19`.
- Unfollowing is one tap with no undo, and following again only counts from then.
  `WatchesPage.tsx:13`.
- A failed Follow or Delete says nothing **(code)**. `WatchesPage.tsx:10-17`, `WatchPage.tsx:30`.
- A stale link to a Watch that is gone shows red text with no way back **(code)**.
  `WatchPage.tsx:34`.
- Minor: three sentences of explanation come before the first Recent match. `WatchPage.tsx:80`.

### Watch editor (`WatchEditorPage.tsx`)

- Conditions and Keywords are folded under "More", while two hints say to type one. "Only trials
  that take healthy volunteers" is ticked inside the fold. `WatchEditorPage.tsx:205-206`,
  `criteria.ts:173`.
- A new Watch is not filled in from the Profile until "Fill in from my profile" is pressed. The
  Profile page says it "fills in new Watches for you". Pressing it overwrites ZIP, distance, age
  and sex without asking **(code)**. `WatchEditorPage.tsx:140-146`.
- What is wrong with the form is said only on Save, as one line in the save bar, far from the
  field at fault **(code)**. `WatchEditorPage.tsx:119-126, 291`.
- On a phone the preview is below the whole form (fault 2).
- Ticking "Private" on a Watch others follow ends their Follows, and the label doesn't say so
  **(code)**. `WatchEditorPage.tsx:286-289`.
- Nothing guards a half-filled form against the back link or the tab bar **(code)**.
- Hints are not tied to their fields; two are inside the label and so become part of its name
  **(code)**. `WatchEditorPage.tsx:169, 173, 223, 232, 247, 251`.
- Minor: the back link reads "← Back" here and "← Watches" on the Watch page.
- Minor: tick-box rows are about 24px tall **(code)**.

### Settings and Members (`SettingsPage.tsx`, `MembersPage.tsx`)

- Appearance comes first; Pushes and the Profile, which is what a visit is for, come second.
  `SettingsPage.tsx:28-57`.
- The row "Notifications" opens a page headed "Devices" (fault 6). `SettingsPage.tsx:44`.
- What Remove or Invite did is said below the whole list and the invite form **(code)**.
  `MembersPage.tsx:91-95`.
- Minor: the Organiser's own "Leave" is a red button beside their email on the first screen. It
  does ask first. The same action is "Leave", "Leave the group" and "Leave GuineaPing" **(code)**.

### Profile and Past studies (`ProfilePage.tsx`, `WaitingPeriods.tsx`)

- Past studies are below 15 fields and Save (fault 2).
- Adding a study clears the form and says nothing; the new entry appears above, out of sight
  **(code)**. `WaitingPeriods.tsx:67-82`.
- "Change" and "Remove" are small text buttons side by side, the same words for every study
  **(code)**. `WaitingPeriods.tsx:123-126`.
- A failed Remove is reported in the add form at the foot, not beside the study **(code)**.
  `WaitingPeriods.tsx:84-89, 165`.
- A Past study load that fails looks like having none **(code)**. `WaitingPeriods.tsx:42`.
- A problem the server finds is one line above Save, far from its field **(code)**.
  `ProfilePage.tsx:164-168`.

### Devices (`DevicesPage.tsx`, `push.ts`)

- If the list fails to load, "Loading…" stays for good under the error. `DevicesPage.tsx:25, 137`.
- The page never looks at whether notifications are already blocked: the Member presses "Turn on"
  and only then is told **(code)**. `push.ts:12-16`, `DevicesPage.tsx:130`.
- On an iPhone, "come back to this page" after adding to the Home Screen is unlikely to work: the
  app opens on Openings **(code, likely)**. `DevicesPage.tsx:119`.
- A failed Remove says nothing **(code)**. `DevicesPage.tsx:74-84`.
- "Send test" and "Remove" are the same words on every row **(code)**. `DevicesPage.tsx:154-159`.
- "notification" throughout where the glossary says Push (fault 6).

## What works

- Points to check: the Member's own fact beside the study's rule, with no verdict.
- Deleting a Watch, leaving, and removing a Member, a Device or a Past study each ask first.
- Plain words, and the glossary's terms nearly everywhere outside Devices.
- The colours: 16 tokens, light and dark kept in step by a test, every measured pair of text and
  background at 4.5:1 or better.
- The phone layout: the tab bar, 44px main buttons, dark that matches light.

## The stylesheet, measured

238 rules. 20 tokens: 16 colours, 2 radii, a shadow and a card edge.

| What | As tokens | Typed out |
| --- | --- | --- |
| Colours | 16, light and dark | 2: the switch's knob, and the Undo bar's shadow |
| Radius | 2 | 15 uses of six other values |
| Font sizes | 0 | 17 sizes in 46 declarations |
| Font weights | 0 | 5 |
| Gaps | 0 | 19 values |
| Breakpoints | — | 760px and 900px |

- No rule for hover or pressed anywhere. Five focus rules, all on fields and the switch.
- Card surfaces are written seven times (`.opening`, `.trial`, `.clinic-row`, `.settings-list a`,
  `.points li`, `.callout`, `.filters`) with nearly the same edge, radius and shadow.
- `button` itself is the main button, so every other kind of button has to undo it.
- Rules with no use: `.count`, `.trial.aside`.
- Six helpers for small or grey text overlap: `.muted`, `.small`, `.meta`, `.hint`, `.facts`,
  `.where`.
