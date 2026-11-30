# Inventory: Watches list, Watch, Watch editor

Files: WatchesPage.tsx (WP), WatchPage.tsx (WH), WatchEditorPage.tsx (WE), TrialCard.tsx (TC), criteria.ts (CR), plain.ts (PL), watches.ts (W), app.ts (A), TrialsTabs.tsx, kit/ChecksLine.tsx. Line numbers are in the file named. Interface words are in quotes, exact.

Shared pieces come first, because two screens use them.

## S. Shared pieces

### S1. Do
1. Follow / Following button (`FollowButton`, WP:9-24). Click sends POST `/api/watches/<id>/follow` when not following, DELETE on the same path when following (WP:14; A:127-131). No confirm. Disabled while the request runs (WP:20). The server's answer replaces the Watch in place (list: `replace`, WP:35; Watch page: `setWatch`, WH:48). No navigation. If the request fails nothing is shown: there is no catch (WP:12-17).
2. Trial title link in a Trial card opens `trial.url` in a new tab (`target=_blank`, `rel=noreferrer`) (TC:44).
3. "its own list" link in the Clinic line opens the Clinic's `url` in a new tab; shown only when the Clinic has a url (TC:23-29).
4. "Newest first" and "Nearest first" chips (TC:90, 93), toggle buttons with `aria-pressed`. Default is Newest first. Shown only when at least one Trial has a measured nearest site and there is more than one Trial (TC:74, 78). Nearest first sorts by nearest miles; a Trial with no distance goes last (plain.ts:198). The choice is not remembered.

### S2. Read
5. Trial card (TC:40-54): title (link); a line of key facts joined with " · " (TC:47); locations line, if any (TC:48); Clinic line, if any; meta line "First posted <date> · <NCT id>" (TC:50-52). The date shows as a long date such as "March 4, 2026" when it is a valid day, otherwise as the raw text (TC:51).
6. Key facts, in this order, each only when it has a value (plain.ts:142-151): status ("Recruiting now", "Not recruiting yet", "By invitation only"); "Nearest site: <place>, <n> mi" or "under 1 mi"; kind ("Drug study", "Drug + device study", "Observation only", "Drug + device + more" past two kinds; "Other" is never named); phase ("Phase 3 (comparing it against the usual treatment in many people)", or "Phase 1/2 (combines steps, up to ...)" for combined phases; "No phase" is left out when a kind is shown); ages ("Ages 18–65", "Ages 18 and up", "Ages up to 65"); "1 point to check" or "<n> points to check" (nothing when 0). Lists show the count of Points to check, never what they say.
7. Locations line: first 3 places joined with "; " then " and <n> more" (plain.ts:129).
8. Clinic line (TC:12-35): "At <Clinic name, place>", with "; " between Clinics, each followed by " (its own list)" when it has a link, then ". The Clinic's list may give pay and dates, under its own name for the study." Shown only when the Trial's `clinics` name known Clinics.
9. Trial list loading: "Asking ClinicalTrials.gov…" with picture "reading" (TC:59-63).
10. Trial list empty: the text the screen passes in, with a picture (TC:66-72). Default picture "breakRoom"; the Watch page passes "lookout".

### S3. Rules
11. A Trial's Entry criteria text and the Points to check are not on these cards: only the count.
12. The Trials top bar (TrialsTabs.tsx) shows on the Watches list only, not on a Watch or the editor: two links "Alerts" and "Watches" (nav `aria-label` "Trials"), the current one marked `aria-current=page`, then the Checks line.
13. Checks line (ChecksLine.tsx:16-31): nothing until status loads. Fresh: "ClinicalTrials.gov last checked <n minutes/hours/days ago>" ("just now" under a minute). Never checked: "Not checked yet". Late with a time: "ClinicalTrials.gov was last checked <ago>. New Trials will appear once Checks work again." Late with no time: "Checks of ClinicalTrials.gov are failing. New Trials will appear once they work again." The late line has the warning tone. On a local dev host a dev Check button also shows.

## 1. Watches list, /watches (WatchesPage.tsx)

### 1.1 Do
1. "New Watch" link, button style, to `/watches/new` (WP:50-52).
2. Watch name link to `/watches/<id>` (WP:68).
3. Follow / Following button on every row (S1.1) (WP:76).
4. "Create the first one" link to `/watches/new`, only in the empty state (WP:60).
5. "Alerts" and "Watches" tab links (S3.12).

### 1.2 Read
6. Document title "Watches" (WP:29). Heading "Watches" (WP:49).
7. Intro, always once loaded: "Follow the Watches you care about. You'll get an Alert when one finds a new trial." (WP:54)
8. Empty (list has no Watches): picture "bloodDraw", "No Watches yet", then "Create the first one to start hearing about new trials." with "Create the first one" as the link (WP:55-63).
9. Row: name, then tags, then a criteria line (WP:67-75).
10. Tags in this order: "Private" when the Watch is private (WP:71); "Yours" when the viewer is its Owner (WP:72); "Not checked lately" when the Watch is failing (WP:73).
11. Criteria line (criteria.ts:132-142), parts joined with " · ", empty parts dropped: conditions and keywords together joined with ", "; who and where as one phrase, first letter capital (for example "Healthy volunteers, age 34, female within 50 miles of 02139": who is "Healthy volunteers", "age <n>", lowercase sex; where is "within <n> miles of <zip>"); "At <Clinic names joined with '; '>"; kinds asked ("Drug, device or observational studies"; nothing when any kind). Phases and statuses are left to the Watch's own page.
12. Row order: by name, case-insensitive, A to Z (W:39-41).

### 1.3 States
13. Loading: Trials top bar and "Loading…" (muted) (WP:37-43).
14. Failed load: Trials top bar and the error message in error style (WP:41). No retry.
15. Empty list: see 1.2.8.
16. By data: private; Owner or not; failing; following or not (button text "Following" or "Follow", and `aria-pressed`).
17. A Private watch of another Member is never in the list (W:20, 39).

### 1.4 Remembers / reads
18. Remembers nothing in browser storage. Address: `/watches`.
19. Reads GET `/api/watches` (A:81), and the Checks status for the Checks line.

### 1.5 Easy-to-miss rules
20. Who follows a Watch is never shown (W:1-4).
21. A Follow starts Alerts from the moment of following (CONTEXT: Follow).
22. A failed Follow or Unfollow click is silent (S1.1).

## 2. A Watch, /watches/<id> (WatchPage.tsx)

### 2.1 Do
1. "← Watches" link to `/watches` (WH:41-43).
2. Follow / Following button beside the title (WH:48) (S1.1).
3. "Edit" link (secondary button style) to `/watches/<id>/edit`; Owner only (WH:72).
4. "Delete" button (danger style); Owner only (WH:75). Asks, in a browser confirm: `Delete “<name>”? Anyone following it will stop getting Alerts for it.` (curly quotes) (WH:30). On OK sends DELETE `/api/watches/<id>` (WH:31), then goes to `/watches`. On Cancel nothing happens. A failed delete shows no message (no catch). Server answers 403 "Only the Watch's Owner can delete it" to a non-owner and 404 "No such Watch" to an unknown or hidden Watch (A:120-124).
5. Trial cards, their links and sort chips (S1).

### 2.2 Read
6. Document title is the Watch's name; none while loading (WH:22).
7. Heading: the name, then tag "Private" if private (WH:45-47).
8. Private callout, private only, with picture "private": "This is a Private watch. Only you can see or follow it." (WH:50-53)
9. Failing notice, error style: "GuineaPing hasn't been able to check this Watch for over a day. It keeps trying every hour and will catch up on anything it missed." and, only for the Owner, " If this goes on, try editing its conditions or keywords." (WH:56-61)
10. Criteria table (WH:62-69; criteria.ts:117-129), one row each, a row with no text dropped. Labels and text: "Conditions" (joined ", "); "Keywords" (", "); "Clinics" (names joined "; "); "Where" ("Within 50 miles of 02139" or "Anywhere"); "Who" ("Healthy volunteers, age 34, female" or "Anyone"); "Kind of study" (full kind labels joined "; ", or "Any"); "Phases" (labels joined ", ", or "Any"); "Status" (the chosen statuses, or all three when none is chosen, joined ", ").
11. Heading "Recent matches" (WH:80).
12. Always under it: "Trials first posted in the last 30 days. These don't send Alerts. " followed by one sentence chosen by what the Watch knows (WH:81, 12-14):
    - `all`: "This Watch alerts on any trial that starts to match from now on, including one posted long ago that changes, such as adding a site or reopening."
    - `recent`: "This Watch matches more than 1,000 trials, so it alerts only on newly posted ones. An older trial that changes and starts to match is missed; narrow the Watch to catch those."
    - unknown (knows is null): "It alerts on newly posted trials. At the next hourly check GuineaPing works out whether it can also catch older trials that change."
13. Empty recent list, picture "lookout": "Nothing posted in the last 30 days matches. Still watching for new ones." (WH:82)
14. Recent list loading: "Asking ClinicalTrials.gov…". Cards as S2.

### 2.3 States
15. Loading: "Loading…" muted, nothing else (WH:36).
16. Failed Watch load: only the error text in error style; no crumb and no way back (WH:35). A Private watch of another Member, and an unknown id, both give "No such Watch" (W:22; A:98).
17. Recent matches failed: the error text in error style in place of the list; the rest stays (WH:82). Upstream failure text: "Couldn't reach ClinicalTrials.gov just now. Please try again in a minute." (A:56, 140)
18. Variants: Owner or not (Edit, Delete, failing sentence); private; failing; following or not; knows all, recent, unknown.
19. The Watch and its Recent matches load separately; either can show before the other (WH:24-27).

### 2.4 Remembers / reads
20. Remembers nothing in browser storage. Address: `/watches/<id>`.
21. Reads GET `/api/watches/<id>` and GET `/api/watches/<id>/recent` (WH:25-26; A:96, 134). Recent matches are measured from the Watch's own ZIP code or, when it has none, from the viewer's Profile (A:54, 138).

### 2.5 Easy-to-miss rules
22. Recent matches never cause Alerts (WH:81, WE:301).
23. Only the Owner sees Edit and Delete; the server also refuses others with 403.
24. Delete: each other follower gets a note in their Alert list, "“<name>” was deleted by its Owner, so you no longer get Alerts for it." (W:117). Making a Watch private gives them "“<name>” was made private by its Owner, so you no longer get Alerts for it." (W:106).
25. Deleting ends every Follow, the Owner's too (W:114-119).

## 3. Watch editor, /watches/new, /watches/new?clinic=<id>, /watches/<id>/edit (WatchEditorPage.tsx)

### 3.1 Do
1. "← Watches" link to `/watches` when new; "← Back" to `/watches/<id>` when editing (WE:136-138).
2. "Fill in from my profile" button (secondary), offered only when the Profile has a ZIP code, a birth year, a sex or a condition (WE:45, 142-148). It copies into the form (criteria.ts:196-205): ZIP and distance (50 when the Profile has none) when the Profile has a ZIP; age as this year minus birth year; sex; "healthy" from the Profile's healthy-volunteer choice (always set, even when false); conditions only when none are typed yet. It opens the "More" fold (WE:49). Reads GET `/api/profile`; on failure the button is simply not offered (WE:43).
3. "Name" field: required, 100 characters at most, placeholder "Studies near me" (WE:149-152).
4. "Within" select: 10, 25, 50, 100, 250, each shown "<n> miles"; default 50 (WE:158-164).
5. "of US ZIP code" field: numeric keyboard, postal-code autocomplete, 5 characters, placeholder "02139" (WE:168).
6. Each chosen Clinic is a chip "<Clinic name, place> ×" with aria-label "Remove <Clinic name, place>"; click removes it (WE:178-189). The chip list has aria-label "Clinics in this Watch".
7. "Add a Clinic" select, first option "Choose…"; lists the Clinics not yet chosen, sorted A to Z by label; choosing one adds it. Hidden once 10 are chosen (MAX_WATCH_CLINICS) (WE:190-205).
8. Fold "More: who it's for, conditions, keywords, kind, phase, status" (WE:207-208). Open at the start when any of age, sex, healthy, conditions, keywords, kinds, phases or statuses differs from a new Watch's blank form (WE:29-33); the Member can open and close it (WE:207). A new Watch starts folded.
9. "Age" field, 3 characters, placeholder "Any" (WE:214). "Sex" select: "Anyone", "Female", "Male" (WE:218-222).
10. Checkbox "Only trials that take healthy volunteers" (WE:226-229).
11. "Conditions (optional)" field, placeholder "asthma, hay fever" (WE:232-233). Split on comma, semicolon or new line (criteria.ts:207-211).
12. Suggested conditions: label "Suggestions:" then chips (WE:236-245; list has aria-label "Suggested conditions"). Click replaces the text after the last comma with the suggestion and adds ", " (WE:87-91). Asked for when the last item has 2 or more characters, after 250 ms; GET `/api/suggest?q=<text>` (WE:76). A suggestion equal (any case) to what is typed is left out. Failure gives no chips and no message. The server returns at most 8, de-duplicated, with backslash escapes removed, and nothing for under 2 or over 60 characters (A:148-167).
13. "Keywords (optional)" field, placeholder "ocrelizumab" (WE:247-248).
14. Checkboxes under "Kind of study", in this order: "Tests a drug"; "Tests a vaccine or biological"; "Tests a device"; "Tests a supplement"; "Behavioural (an app, course or counselling)"; "Involves a procedure"; "Tests a diagnostic"; "Observation only: nothing is given to you" (WE:254-261).
15. Checkboxes under "Phases": "Early phase 1", "Phase 1", "Phase 2", "Phase 3", "Phase 4", "No phase" (WE:266-273).
16. Checkboxes under "Status": "Recruiting now", "Not recruiting yet", "By invitation only" (WE:278-285).
17. Checkbox "Private: only I can see and follow this Watch" (WE:288-291).
18. Submit button: "Create and follow" (new), "Save changes" (edit), "Saving…" while sending, disabled meanwhile (WE:294-296). First checks the form (3.3.27), then sends POST `/api/watches` (new) or PUT `/api/watches/<id>` (edit) with `{name, criteria, private}` (WE:123-124). On success goes to `/watches/<id>` (WE:125). On failure shows the message above the button and re-enables it (WE:126-129, 293). No confirm, including when switching a Watch to private.
19. Enter in a field submits the form.
20. The preview's cards and sort chips (S1).

### 3.2 Read
21. Document title "New Watch" when new; "Edit <name>" when editing, the name as last typed; none until loaded (WE:23). Heading "New Watch" or "Edit Watch" (WE:139).
22. Labels and legends: "Name"; legend "Where"; "Within"; "of US ZIP code"; legend "Clinics"; "Add a Clinic"; legend "Who it's for"; "Age"; "Sex"; "Conditions (optional)"; "Keywords (optional)"; legends "Kind of study", "Phases", "Status".
23. Hints, exact:
    - Where: "Leave the ZIP code empty for trials anywhere. A Watch with no condition, keyword or Clinic needs one." (WE:171)
    - Clinics: "Only trials at one of these Clinics. Leave empty for any site. A Clinic is found by the name its trials give their site, so a trial that names no site is missed." (WE:176)
    - Who it's for: "Only trials this person could join. Leave empty to see all." (WE:225)
    - Conditions: "Leave empty for any healthy-volunteer study near you. Separate several with commas; a trial matching any of them counts." (WE:234)
    - Keywords: "Drug names, treatments, hospitals… also any-of." (WE:249)
    - Kind of study: "Leave all unticked for any kind. Tick several to see trials of any of them." (WE:253)
    - Phases: "Leave all unticked for any phase. Observation-only studies have no phase, so ticking one leaves them out." (WE:265)
    - Status: "Leave all unticked for any of these." (WE:277)
24. Preview section, heading "Recent matches", always shown: "Posted in the last 30 days. Saving won't send Alerts for these, or for anything else that matches today: only for trials that start to match from now on. If the Watch matches more than 1,000 trials, it alerts only on newly posted ones, so narrow it to also catch older trials that change." (WE:300-301)
25. Preview note, with picture "makingWatch", at the start and whenever nothing narrows: "Add a ZIP code, pick a Clinic, or type a condition or keyword, to see what it finds." (WE:38, 97, 302-306). It also shows the server's error text when the preview fails (WE:106).
26. Preview list empty: "Nothing posted in the last 30 days matches yet." Loading: "Asking ClinicalTrials.gov…" (WE:307).

### 3.3 Messages a Member can get on save
27. In the browser, in this order (criteria.ts:232-238, 14-16): "Enter a 5-digit US ZIP code, or leave it empty for anywhere"; "Enter an age in whole years, 0 to 120, or leave it empty"; "A Watch needs a condition, a keyword or a Clinic, or healthy volunteers with a ZIP code".
28. From the server: "A Watch needs a name"; "Keep the name under 100 characters" (W:142-143); "GuineaPing doesn't know the ZIP code <zip>. Check it, or try a nearby one." (A:64); "Pick one of the distances offered"; "Unknown Clinic <id>"; "A Watch can name at most 10 Clinics"; "Unknown phase <x>"; "Unknown status <x>"; "Unknown kind of study <x>"; "Unknown sex <x>"; 403 "Only the Watch's Owner can change it" (A:105); 404 "No such Watch"; 502 "Couldn't reach ClinicalTrials.gov just now. Please try again in a minute." (A:88-90, 109-114).

### 3.4 States
29. Loading an edited Watch: "Loading…" muted. Failed load: the error in error style, nothing else (WE:132).
30. New with `?clinic=<id>` for a known Clinic: the name starts as "<Clinic name, place>" and that Clinic starts chosen (WE:18-21, 25; criteria.ts:162-175). An unknown id is ignored. The Clinics screen links here.
31. New: healthy on, statuses "Recruiting now" and "Not recruiting yet", 50 miles, no ZIP, Private off, name empty. Edit: filled from the saved Watch, Private included (WE:54-60).
32. Preview states: none (nothing narrows), loading, list, empty list, failed.
33. Other variants: fold open or closed; suggestions shown or not; Profile button shown or not; "Add a Clinic" shown or not; saving.

### 3.5 Remembers / reads
34. Remembers nothing in browser storage; a draft is lost on leaving. Reads the address query `?clinic=` once at the start (WE:19, 25).
35. Reads: GET `/api/profile` (WE:43); GET `/api/watches/<id>` when editing (WE:54); GET `/api/suggest?q=` (WE:76); POST `/api/preview` with `{criteria}` (WE:104; A:170). The preview waits 600 ms after the last change and drops a stale answer (WE:103-112). A half-typed ZIP or age is left out of the preview rather than shown as an error (WE:63; criteria.ts:215).
36. The preview is measured from the typed ZIP or, with none, from the Member's Profile (A:174).

### 3.6 Easy-to-miss rules
37. What narrows a Watch: a condition, a keyword, a Clinic, or healthy volunteers with a ZIP code (criteria.ts:49-52). The editor says it in the Where hint, the Conditions hint and the preview note.
38. Saving a new Watch records what it matches now as already known, so no Alerts for those (A:88-92; W:56-66). Changing criteria on edit does the same (A:109-115); changing only name or Private does not.
39. Making a Watch private ends other Members' Follows and leaves each a note (W:104-107; 2.24). The editor gives no warning of this.
40. Only the Owner may edit; the server says 403 otherwise.
41. Conditions and keywords are any-of; so are kind, phase and status ticks; Clinics are any-of (hints). A Clinic is found by the site name in its city, so a Trial naming no site is missed (Clinics hint).
42. Quotes, brackets and parentheses are stripped from conditions and keywords (criteria.ts:19-21); a term empty after that does not count as narrowing.
43. Duplicates and blanks in lists are dropped when saved (criteria.ts:63-64).
44. The name is trimmed, 100 characters at most (field and server).
45. All statuses unticked means any of the three (hint; Watch page "Status" row shows all three).
46. Form order: Name, Where, Clinics, More (Who it's for, Conditions, Keywords, Kind of study, Phases, Status), Private, save bar; the preview sits beside the form.

## Easy to lose
1. "Create and follow": a new Watch is followed by its creator, and the button says so (WE:295; W:56-66).
2. The Delete confirm words `Delete “<name>”? Anyone following it will stop getting Alerts for it.` (WH:30).
3. The three "alerts" sentences by what the Watch knows, and "These don't send Alerts" (WH:12-14, 81).
4. The preview text "Saving won't send Alerts for these, or for anything else that matches today..." (WE:301).
5. The Private callout and the "Private", "Yours" and "Not checked lately" tags (WH:50-53; WP:71-73).
6. The failing sentence, with the Owner-only addition (WH:56-61).
7. The `?clinic=<id>` start with name and Clinic prefilled (WE:18-25).
8. "Fill in from my profile", offered only when the Profile has something, with its rules (WE:45-50; criteria.ts:196-205).
9. Condition suggestions with the comma-aware replace and the 250 ms and 2-character rules (WE:67-91).
10. The live preview with its note when nothing narrows, and Nearest first offered only when distances exist (WE:94-114; TC:74-78).
11. The fold "More: who it's for, conditions, keywords, kind, phase, status" that opens itself when something in it is set (WE:29-33, 207-208).
12. The need for something that narrows a Watch, in its hints and in the browser-side check with its three messages (criteria.ts:14-16, 232-238).
