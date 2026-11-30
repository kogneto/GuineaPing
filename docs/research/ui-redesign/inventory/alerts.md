# Inventory: the Alert list (/alerts) and an Alert (/alerts/<id>)

Read-only inventory of what the two screens do and say today, taken from the code at branch `ui-3-alerts`. A rewrite and its reviewers are checked against this.

File key (all under `src/` unless shown): **AL** = client/pages/AlertsPage.tsx, **AP** = client/pages/AlertPage.tsx, **PC** = client/components/PointsToCheck.tsx, **TC** = client/components/TrialCard.tsx, **GR** = client/components/Greeting.tsx, **UN** = client/unread.ts, **PT** = shared/points.ts, **PL** = shared/plain.ts, **WA** = worker/alerts.ts, **WP** = worker/app.ts. Also touched: **TT** = client/components/TrialsTabs.tsx, **CL** = client/kit/ChecksLine.tsx, **APP** = client/App.tsx, **API** = client/api.ts, **WM** = worker/members.ts, **WW** = worker/watches.ts, **WG** = worker/waiting.ts.

Written "file:line". A string in quotes is the exact words on screen. `{x}` marks a value filled in.

Routes: `/alerts` renders AlertsPage (APP:48). `/alerts/<id>` renders AlertPage, id matches `[\w-]+` (APP:31).

No confirm dialog exists on either screen. Nothing asks "Are you sure" before any action.

---

# PART A. The Alert list (/alerts)

## A1. What a Member can DO

1. Tab link "Alerts" to /alerts, marked `aria-current="page"` when the path is /alerts; part of a `nav` labelled "Trials" (TT:14-17; rendered at AL:34 and AL:49).
2. Tab link "Watches" to /watches, `aria-current="page"` when the path is /watches (TT:18-20).
3. Filter chip "All" (AL:70-73). Shows Alerts not marked "Not for me", plus every note. Default view. Only the view state changes; nothing is posted.
4. Filter chip "Interested ({n})" (AL:72, label from PL:195). Shows only Alerts marked Interested; notes are left out. `{n}` counts Alerts with that mark.
5. Filter chip "Not for me ({n})" (AL:72, PL:195). Shows only Alerts marked Not for me; notes are left out. `{n}` counts Alerts with that mark.
6. The three chips are `aria-pressed`, shown only when at least one Alert is marked Interested or at least one is marked Not for me (AL:68). Both counts use Alerts only, never notes (AL:40-41).
7. Sort chip "Newest first" (TC:90-92, used at AL:77). Pressed by default. Sets the order back to the list order (newest first).
8. Sort chip "Nearest first" (TC:93-95). Orders Alerts by their nearest site, closest first; an Alert with no measured distance goes last (AL:45, PL:198-200). While it is on, notes are dropped from the list (AL:44-45).
9. The two sort chips are shown only when at least one Alert in the current view has a measured nearest site and the view holds more than one item (AL:43, AL:77). They are buttons of type "button".
10. Each Alert row is one link to `/alerts/{id}`, whole row (AL:93). It is a plain navigation; nothing is posted from the list when an Alert is opened (the page does the read, see B1).
11. Button "OK" on a note, shown only while the note is unread (AL:85-89). It POSTs `/api/notes/{id}/read` (no body), then marks that note read in the list, then calls `alertsChanged()` so the tab count follows (AL:25-29). It stays on the list. No confirm. A failed POST is not caught: nothing is shown and the note is not marked read (AL:25-29).
12. Link "Follow or create a Watch" to /watches, inside the empty text (AL:64).
13. Local-development only, inside the Checks line: button "Run a Check now (dev)" (shows "Checking…" and is disabled while it runs). POSTs `/api/dev/check`, then a browser alert: "Check done: {n} new Alert(s). Reload to see them." or "Check failed: {error}", then refreshes the status. Shown only when the hostname is localhost (CL:6, CL:29, CL:35-55).

## A2. What a Member can READ

1. Heading + card (Greeting) when the list has at least one item (AL:50-55, GR:8-16). The card is an `h1` with an optional line under it and a picture on the side. The picture is decoration; the words carry the meaning (GR:3-6).
2. Greeting title when something is unread: "{n} new Alert" for 1, "{n} new Alerts" otherwise (AL:53). `{n}` is `unreadCount(items)`: unread items that are notes, or Alerts not marked "Not for me" (UN:9-12). Notes count, and the title calls them Alerts. The count ignores which view is chosen.
3. Greeting title when nothing is unread: "No new Alerts" (AL:53).
4. Greeting line when something is unread: "Trials your Watches found, newest first." (AL:54).
5. Greeting line when nothing is unread: "You've seen everything your Watches found." (AL:54).
6. Greeting picture: `alertExclaim` when unread, `alertBell` when none (AL:52).
7. When the list is empty the heading is a plain `h1`: "Alerts" (AL:57).
8. Empty block, only when the list has no items at all (AL:59-67): picture `alertBell`; "No Alerts yet"; "When a new trial matches a Watch you follow, it shows up here." followed by the link "Follow or create a Watch" and ".".
9. Loading: the tabs, then "Loading…" (AL:31-36). No heading, no Greeting.
10. Failed load: the tabs, then the error text in red (class `error`) (AL:35). The words are the server's `error` field, or "Request failed ({status})" when the reply is not JSON (API:17-26). The request that can fail is GET /api/alerts, and a network failure gives the browser's own message.
11. "Nothing here." when the list has items but the current view and filters show none (AL:78), for example All with only Not-for-me Alerts, or a view with items later removed.
12. Alert row, title line: the Trial's title, then the tag "Interested" if the Alert is marked Interested (AL:94-97). No tag is shown for "Not for me".
13. Alert row, facts line: the Trial's key facts joined by " · " (AL:98), in this order, each only when it exists (PL:141-151):
    a. Status: "Recruiting now", "Not recruiting yet", "By invitation only"; any other status is lower-cased with underscores turned to spaces (PL:26-30, PL:111-113).
    b. "Nearest site: {place}, {miles} mi", or "Nearest site: {place}, under 1 mi" when under one mile; only when the Trial has a measured nearest site (PL:135-139).
    c. Kind of study in a few words (PL:80-87): "Observation only" when observational; else the kinds in fixed order, "Drug study", "Drug + device study", and with more than two "Drug + device + more"; "Other" is never named, and alone gives nothing. Words per kind: drug, vaccine or biological, device, supplement, behavioural, procedure, diagnostic, radiation, genetic, drug-and-device, other (PL:37-50). A kind unknown to the file shows ClinicalTrials.gov's own name, lower-cased.
    d. Phase (PL:97-109, PL:141-151): "Early phase 1 (a very small first test in people)", "Phase 1 (first tests of safety and dose in a small group)", "Phase 2 (testing whether it works and is safe in a larger group)", "Phase 3 (comparing it against the usual treatment in many people)", "Phase 4 (studying a treatment that is already approved)", "No phase (not every study is run in phases)". Combined phases: "Phase 1/2 (combines steps, up to {meaning of the last})". Left out when the phase is only "No phase" and a kind is shown (PL:145).
    e. Ages: "Ages {min}–{max}", "Ages {min} and up", "Ages up to {max}"; "18 Years" is shown as "18", other units as "6 months" (PL:115-127).
    f. Points to check count: "1 point to check" or "{n} points to check", only when n is above zero (PL:147). Lists show how many, never what they say (CONTEXT.md, Point to check). The server adds the count when it makes a list item (WA:28; `forList` in shared/ctgov.ts:221-224).
14. Alert row, meta line (AL:99-103):
    a. When the Alert has an Update: "Updated {ago}: {change} · {change}" (changes joined by " · ").
    b. Otherwise: "Sent by {sender email}" (if sent by another Member) and the Watch names joined by ", ", those two joined by " · ", then " · {ago}". Example: "Sent by a@b.c · 3 days ago". An Alert with Watch names: "Night owls, Healthy adults · 5 hours ago".
    c. An Alert with an Update shows no Watch names and no "Sent by" in the list.
    d. `{ago}` is "just now", "{n} minute(s) ago", "{n} hour(s) ago", "{n} day(s) ago" (API:30-38). For an Update it counts from the Update; otherwise from the day the Alert was made.
15. Unread and read Alert rows differ: unread rows have a bold title and a left accent border; read rows are plain (AL:92; styles.css:158-159).
16. Note row (AL:81-90): picture `goodbye` (small); the note's message, nothing else (no date, no sender); the "OK" button while unread. A read note is muted with no background (styles.css:161). An unread note has a tinted background.
17. The note messages the server writes (exact words), which this list is the only place to read:
    a. A Follow ended because the Watch went private: "“{watch name}” was made private by its Owner, so you no longer get Alerts for it." (WW:106).
    b. A Follow ended because the Watch was deleted: "“{watch name}” was deleted by its Owner, so you no longer get Alerts for it." (WW:117).
    c. Ownership passed: "You are now the Owner of “{watch name}”, because its Owner left the group. You have followed it the longest." (WM:51).
    d. An Alert sent to a Member who already has the Trial: "{sender email} sent you “{trial title}”. It's already in your Alerts." (WA:113).
    e. A Waiting period ended: "Your waiting period ended on {day}, going by the dates you gave. Each study sets its own rule, so ask the clinic before you book a screening." (WG:83). This note is also pushed ("announce"); the Push says only that there is a note to read (CONTEXT.md, Waiting period; WA:216-226).
18. Checks line under the tabs (TT:22, CL:16-32), from the shell's GET /api/status. Nothing when status has not loaded. Texts:
    a. late and checked before: "ClinicalTrials.gov was last checked {ago}. New Trials will appear once Checks work again." (warning tone).
    b. late and never checked: "Checks of ClinicalTrials.gov are failing. New Trials will appear once they work again." (warning tone).
    c. fresh: "ClinicalTrials.gov last checked {ago}".
    d. never checked, not late: "Not checked yet".
19. Page title (browser tab): "Alerts - GuineaPing" (AL:19; routerLogic.ts:38-40).
20. Shell tab badge, set from this module's count (APP:146, 175-185): on the Trials tab the unread count, "9+" above nine, with visually hidden " unread"; plus a dot and hidden "ClinicalTrials.gov checks are late" when status is stale.

## A3. States

1. Loading: items null and no error (AL:31-36).
2. Failed load: error text in place of the list; tabs stay (AL:35). There is no retry button.
3. Empty (no items): h1 "Alerts" plus the empty block; no chips, no sort toggle (AL:50-67).
4. Has items, none unread: Greeting "No new Alerts" with `alertBell` (AL:52-54).
5. Has items, some unread: Greeting "{n} new Alert(s)" with `alertExclaim`.
6. Filter chips absent when no Alert is marked at all; present when any Alert is marked (AL:68).
7. View "Interested" or "Not for me" with no matching Alert (possible if the marks come from another visit): "Nothing here." (AL:78).
8. Sort toggle absent when no Alert in view has a nearest site, or only one item is in view (AL:77). When the view changes so nothing is measured, the sort stays "off" for that view (`measured` false falls back to the list order, AL:45).
9. Row variants by data: unread / read; with Update / without; sent by another Member / found by a Watch; Interested tag / none / Not for me (no tag; hidden from "All"); with or without a nearest site; with or without Points to check count.
10. Note variants: unread (OK button, tinted) / read (muted, no button).
11. Alert marked "Not for me": left out of "All", not counted in the unread count, shown in the "Not for me" view; it gets no Updates (WA:8, WA:177-181), which the list does not say.

## A4. What it remembers and reads

1. Remembers in the browser: nothing. The view (All, Interested, Not for me) and the sort (Newest first, Nearest first) are plain `useState` and reset on each visit (AL:17-18). No localStorage, sessionStorage or cookie. The address holds the path `/alerts` only, no query.
2. GET `/api/alerts` on mount (AL:22) returns the Alert list (WP:181, WA:40-53): the Member's own Alerts and notes only, up to 200 items in all (WA:22, 52), as `AlertListItem`. Each Alert's Trial has its Entry criteria removed and a Points to check count added. Order: by the later of the Update time and the day made, newest first (WA:49-51).
3. GET `/api/alerts` again, from the shell, on every path change and whenever `alertsChanged()` is called (UN:19-30), to drive the Trials tab count. The list page is a second reader of the same GET.
4. GET `/api/status` from the shell, for the Checks line (APP:149-153).
5. POST `/api/notes/{id}/read` for each note's "OK" (WP:212-217). Returns 204. Reading twice changes nothing (WA:86-89). Only the note's own Member.
6. `alertsChanged()` (UN:14-16) is the only signal between screens: called after a note is dismissed (AL:28), after a read on the Alert page, and after a mark.
7. useScreen("Alerts") sets the document title; a path change calls the router's arrival behaviour (router.tsx:206-217).

## A5. Rules easy to miss

1. "Not for me" Alerts are in the "Not for me" view only; they do not count toward the unread number, the Greeting or the tab badge (UN:9-12).
2. The Greeting's number counts unread notes as well as Alerts, and says "Alert(s)".
3. Notes show only under "All" and are removed while "Nearest first" is on (AL:44-45).
4. The list never shows an Alert's Entry criteria or what a Point to check says, only the count (CONTEXT.md; WA:24-28).
5. The count of Points to check is the same for every Member (shared/ctgov.ts:218-220); the Member's own facts are never in the list.
6. An Alert with an Update moves to where the Update happened, and shows what changed in place of the Watch names (WA:49-51, AL:100-101).
7. A sent Alert shows who sent it, by email; it carries none of the sender's Watch names (WA:106).
8. Unread only turns off on opening the Alert (page does the POST) or "OK" on a note; opening the list does not mark anything read.
9. Greeting words differ between "something unread" and "all seen", and the picture follows.
10. Sort by nearest is "about Trials, so notes step aside" (AL:44).
11. The list is capped at the latest 200 items, notes and Alerts together (WA:22, 52).
12. Order of the page: tabs and Checks line; Greeting or h1; empty block; filter chips; sort chips; "Nothing here."; the list (AL:34-109).
13. Every Alert is read only by its own Member (WA:9, WA:57).

---

# PART B. An Alert (/alerts/<id>)

## B1. What a Member can DO

1. Link "← Alerts" to /alerts, at the top (AP:40-42). Absent while loading or failed.
2. On opening: GET `/api/alerts/{id}`; if the Alert is unread, POSTs `/api/alerts/{id}/read` (no body), then `alertsChanged()`; a failure of that POST is ignored (AP:17-22). The page's own copy stays "unread" for this visit (see B5).
3. Link "its listing" (in the Who can join text) to the Trial's ClinicalTrials.gov page, opens in a new tab (`target="_blank" rel="noreferrer"`) (AP:114-117).
4. Button "Show all ({hidden} more)" in Who can join, shown only when any list is cut and not yet opened; it opens every list in full for this visit; there is no "Show less" (AP:109, 130-134). `{hidden}` is the total of items beyond 6 across all lists. Each list shows its first 6 (AP:102).
5. Link "its own list" after each Clinic named, opens the Clinic's own list of studies in a new tab, only for a Clinic that has a url (TC:22-30).
6. Link "your profile" to /profile in the Points to check text (PC:31).
7. In a Point to check, a "missing" fact line is itself a link to /profile, with the fact text as its words (PC:43).
8. Button-styled link "Open {nctId} on ClinicalTrials.gov" to the Trial's url, new tab (`rel="noreferrer"`) (AP:82-86).
9. Mark button "Interested" and mark button "Not for me" (AP:182-186; words from PL:195). Each is `aria-pressed`; the chosen one looks filled, the other class `secondary`. Click sets that mark; click on the chosen one clears it. PUT `/api/alerts/{id}` with `{"mark": "interested" | "not_for_me" | null}`. On success the Alert is replaced by the server's reply and `alertsChanged()` is called. Stays on the page. No confirm. No message on success. Disabled while any action is working.
10. Text field "Your note" (textarea, 3 rows, at most 1000 characters, `MAX_NOTE_CHARS` shared/api.ts:141) with the hint "Only you see this." (AP:188-191).
11. Button "Save note", shown only when the field differs from the saved note (AP:192-198). PUT `/api/alerts/{id}` with `{"note": "{text}"}`. The server trims it; an empty note is stored as none (WA:73-77). Reply replaces the Alert. Message "Note saved." Disabled while working.
12. Email field "Send to another Member", type email, placeholder "their email address", autocomplete off (AP:199-203).
13. Button "Send" (class `secondary`), disabled while working or while the email box is empty/blank (AP:206-208). Form submit (including Enter in the field) does the same, with the page's default form behaviour prevented (AP:168-176). POSTs `/api/alerts/{id}/send` with `{"email": "{text}"}`. On success: the field is cleared and the message "Sent to {email}." (the email as typed, trimmed, not lower-cased) is shown. No confirm. The page stays.
14. After a send, the server pushes the new Alert to the other Member now, if one was created and push keys exist; otherwise the next Check retries (WP:195-209).
15. There is no way on this screen to delete an Alert, mark it unread, or undo a send.

## B2. What a Member can READ

1. Page title (browser tab): "{trial title} - GuineaPing" once loaded; "GuineaPing" while loading or failed (AP:15; routerLogic.ts:38-40).
2. Loading: "Loading…" alone (AP:25). No tabs, no back link.
3. Failed load: the error text in red alone (AP:24). For an Alert that is not theirs or does not exist the words are "No such Alert" (WP:183-185, 404). Otherwise "Request failed ({status})". No back link, no retry.
4. Back link: "← Alerts" (AP:41).
5. Heading: the Trial's title, `h1` (AP:46). Beside it, a picture `match` (small) shown only while the Alert is unread, "Celebrate only the first time this Alert is opened" (AP:44-45).
6. Meta line (AP:48): "Sent to you by {sender email}" when another Member sent it, then " · " then "Matched {Watch names joined by ", "}" when it has Watch names. Either or both; an empty line otherwise. A sent Alert has no Watch names until one of the Member's own Watches finds the Trial later (WA:140-166).
7. Update callout, only when the Alert has an Update (AP:49-62): bold "What changed", then "{ago}" in small muted text, then the list of changes, each its own line. Kinds of change come from the server text, for example the Trial has started recruiting, or added a site within the distance (CONTEXT.md, Update).
8. Facts table (AP:27-36, 63-72). Each row is a label and a value; a row with no value is left out:
    a. "Status": "Recruiting now", "Not recruiting yet", "By invitation only"; else the lower-cased status (PL:111-113). Always present.
    b. "Kind of study": every kind in full, in fixed order, joined by "; " (PL:37-51, 64-71). The full words: "Tests a drug", "Tests a vaccine or biological", "Tests a device", "Tests a supplement", "Behavioural (an app, course or counselling)", "Involves a procedure", "Tests a diagnostic", "Involves radiation", "Genetic (such as gene transfer or stem cells)", "Tests a drug and device together", "Something else: see the listing", "Observation only: nothing is given to you". An unknown kind shows its own name, first letter capital.
    c. "Phase": the phase text as in A2.13d (PL:97-109).
    d. "Who can join" (as the row label; the longer section below has the same words as its heading): "Ages ..." (as A2.13e), then "Women only" or "Men only" when the Trial is one sex (PL:189-192), then "Healthy volunteers welcome" when the Trial takes them, joined by " · " (AP:31).
    e. "Where": the sites, up to 8, joined by "; ", then " and {n} more" when there are more (PL:129-133, AP:32).
    f. "Conditions": joined by ", ".
    g. "Run by": the sponsor.
    h. "First posted": the day written as "{Month} {d}, {yyyy}" (shared/days.ts sayDay), or the raw text if it is not a plain day (AP:35).
9. Clinics line (TC:12-37), only when the Trial's sites name Clinics GuineaPing knows: "At {Clinic name}, {place} (its own list); {Clinic name}, {place}. The Clinic's list may give pay and dates, under its own name for the study." The "(its own list)" link is only on a Clinic that has a url.
10. "What the study says about itself" (h2) and the Trial's summary text, only when the Trial has a summary (AP:74-79).
11. Points to check section (PC), only when the Trial has Entry criteria text and at least one line touches a topic (PC:24-25, AP:80). Contents:
    a. h2 "Points to check".
    b. "Lines from the study's own rules that touch something in your profile, with your own fact beside each. GuineaPing doesn't compare them: read the study's line against your fact. Only the study team can say whether you qualify." ("your profile" is a link to /profile) (PC:30-32).
    c. Per point: a small meta line saying where it sits: "Under “you may be able to join if”", "Under “you can't join if”", or "From what the study asks for" (PC:9, 36); the study's own line, unchanged (PC:37); then one line per topic that line mentions, in the order bmi, weight, nicotine, donation, study (PT:12, 52).
    d. Fact lines (shown only after the Profile has loaded, PC:38) (PT:84-107):
       - bmi, with height and weight: "Your BMI: {x.x}. At your height, 1 BMI point is about {y.y} lb"
       - bmi, missing: "Add your height and weight to your profile to see your BMI here"
       - weight: "Your weight: {n} lb ({kg} kg)"
       - weight, missing: "Add your weight to your profile to see it here"
       - nicotine: "You said you use nicotine" / "You said you don't use nicotine"
       - nicotine, missing: "Say in your profile whether you use nicotine to see it here"
       - donation: "Your last donation: {Month d, yyyy}, {today | 1 day ago | n days ago | in 1 day | in n days}"
       - donation, missing: "Add the day of your last blood or plasma donation to your profile to see it here"
       - study: "Your last study ended {day}, {ago}" plus "; your last dose was {day}, {ago}" when any Past study has a last-dose day (the latest such day among all) (PT:102-107)
       - study, missing: "Add a study you've done to your profile to see when it ended here"
    e. A missing fact is a link to /profile, class `fact missing`; a present one is plain text, class `fact`.
    f. No verdict is ever shown: no "eligible", "pass" or "fail".
12. Who can join section (AP:105-137), only when the Entry criteria text splits into at least one list:
    a. h2 "Who can join".
    b. "In the study's own words, from its listing. Only the study team can say whether you qualify." ("its listing" is a link to the Trial's page.)
    c. Lists under h3, in the Trial's order: "You may be able to join if" (inclusion), "You can't join if" (exclusion), "What the study asks for" (text with no inclusion/exclusion heading) (AP:96-100).
    d. Each list's first 6 lines; the rest behind "Show all ({n} more)" (B1.4). The wording of every line is the study's own and is never changed; only headings and bullet marks are found (PL:153-187).
13. Button "Open {NCT id} on ClinicalTrials.gov" (B1.8).
14. "Keep track" (h2) section (AP:179-216): the buttons "Interested" and "Not for me"; the label "Your note" with the hint "Only you see this."; the "Save note" button when changed; the label "Send to another Member" with the field, placeholder "their email address"; the line (only for an Alert that came through a Private watch) "This came from your Private watch. Sending shares the trial, not the Watch."; the "Send" button.
15. Result message under the section, `role="status"` (AP:211-215): green/muted for success, red for failure. Texts: "Note saved." and "Sent to {email}." for success. For failure, the server's words (list in B3.8). Cleared when the next action starts (AP:148).
16. Closing line in a callout with the `clinician` picture (small) (AP:88-91): "The study team decides who can join. Use the contacts on the listing to ask, and talk to your own doctor first if you have any health concerns."
17. Order on the page: back link; heading (with the picture when unread); meta; Update callout; facts table; Clinics line; summary; Points to check; Who can join; Open button; Keep track; closing callout (AP:38-92).

## B3. States

1. Loading (AP:25); failed (AP:24); loaded.
2. Unread Alert: `match` picture beside the heading (AP:45). Read Alert: no picture.
3. Alert with an Update: "What changed" callout (AP:49). Without: none.
4. Sent by another Member: "Sent to you by {email}" (AP:48); no "Matched ..." until a Watch of theirs finds it.
5. Found by Watches: "Matched {names}" (AP:48).
6. Came through a Private watch: the Private watch line under the email field (AP:204). Only the Alert's own Member sees it. A sent Alert never has it (WA:106 sets via_private 0).
7. Marked Interested / Not for me / none: the filled button follows the mark (AP:183).
8. Failure messages the Member can see in the result message (server words): "Unknown mark" (400); "Keep the note under 1000 characters" (400); "Nothing to change" (400); "No such Alert" (404) (WA:69, 74, 78, 83); for Send: "Enter the email address of the Member to send it to" (400), "That's your own email address" (400), "No such Alert" (404), "No Member has signed in with that email address. Check the spelling." (404) (WA:99-104). A network failure shows the browser's own message.
9. Busy: all mark buttons, "Save note" and "Send" are disabled while any one runs (AP:183, 194, 206).
10. Note changed from saved: "Save note" appears; unchanged: it is absent (AP:192).
11. Trial with no Entry criteria: no Points to check and no Who can join (AP:80-81). Trial with criteria but no topic line: no Points to check; Who can join still shows. A Point to check exists whether or not the Member has the fact (PT:1-6).
12. Profile did not load: the Points to check lines show, but no fact lines at all, not even the invitations (PC:20, 38). Past studies did not load: the study fact reads as missing even if there are studies (PC:19, 21; the default is an empty list).
13. Trial with no sites naming a Clinic: no Clinics line. Trial with sites over 8: "and {n} more" (PL:129-133).
14. No summary: the "What the study says about itself" heading is not shown (AP:74).
15. Lists of 6 lines or fewer: no "Show all" (AP:109, 130).
16. The Trial in an Alert is a snapshot the Check refreshes quietly (WA:186-197); an Update turns it unread (read_at cleared) and makes it pushed again (WA:194).

## B4. What it remembers and reads

1. Remembers in the browser: nothing stored. No localStorage, sessionStorage or cookie in these files. The "Show all" choice, the note being typed, the email being typed and the result message are in component state and are lost on leaving the page. The address is `/alerts/{id}`, with no query.
2. GET `/api/alerts/{id}` (AP:18; WP:183-186; WA:56-59): the Member's own Alert with the Trial's full Entry criteria. 404 "No such Alert" for another Member's or an unknown id.
3. GET `/api/profile` (PC:20; WP:280): the Member's own Profile; failure ignored.
4. GET `/api/past-studies` (PC:21; WP:288): the Member's own Past studies; failure ignored.
5. POST `/api/alerts/{id}/read` (AP:20; WP:212-217; 204), only when unread. Reading twice changes nothing (WA:86-89).
6. PUT `/api/alerts/{id}` for a mark and for a note (AP:160, 165; WP:189-192; WA:64-84). The reply is the whole Alert.
7. POST `/api/alerts/{id}/send` with `{email}` (AP:171; WP:195-210; WA:97-117). Reply `{"ok": true}`.
8. `alertsChanged()` is called after the read POST resolves and after a mark succeeds (AP:20, 161), so the tab count follows. It is not called after a note save or a send.
9. The effect reruns when `id` changes (AP:22). The state of the previous Alert stays on screen until the new one arrives.
10. Today's date for "ago" in the facts is the Member's own day in the browser (`todayHere`, PC:44; days.ts:30-32), not UTC.

## B5. Rules easy to miss

1. Points to check always use the Profile as it is now, are worked out in the browser, and nothing about them is stored with the Alert (PC:3-6). They show to the Member who opens the Alert, also on an Alert another Member sent (CONTEXT.md). They give no verdict.
2. The Member's facts never leave the browser's view: the sender of an Alert never sees them, and they are not in the list.
3. Sending: the sender is told "Sent to {email}." whether the Trial was new to the other Member or already in their list; the other Member gets either a new Alert or a note, so sending never reveals what someone else has been alerted on (WA:91-95). The sent copy carries none of the sender's mark, note, Watch names or Private watch status (WA:105-107).
4. Private watch line: "This came from your Private watch. Sending shares the trial, not the Watch." is shown at the place the Member chooses to send, before the Send button (AP:204).
5. "Only you see this." sits on the note label so a Member knows the note is private; marks are private too, said only through the Alert list and CONTEXT.md.
6. "Only the study team can say whether you qualify." is said twice, once under Points to check and once under Who can join, and the closing callout repeats that the study team decides.
7. The study's own wording in Who can join is never rewritten; the heading says "In the study's own words" and links to the listing (AP:113-119).
8. The facts table gives "Where" as at most 8 sites, with "and {n} more" (AP:32); the list rows give at most 3 in other lists (PL:129, 135). On the Alert page the Clinics line names Clinics, not sites.
9. The Clinics line says the pay and dates are not on ClinicalTrials.gov: "The Clinic's list may give pay and dates, under its own name for the study." (TC:34).
10. A "Not for me" mark stops Updates for the Alert (WA:8); the page does not say so.
11. The celebratory picture is tied to the Alert's own state in the page, which the read POST does not change: it stays for the visit until a mark or note save replaces the Alert with the server's reply (AP:18-21, 44-45, 160-166). After a mark or note save, the server's `read` is already true and the picture goes.
12. The note field is set from the saved note when the "Keep track" section first appears and is not reset when the saved note changes later; "Save note" shows when the field differs from the stored note. The server trims the note, so after saving text with leading or trailing spaces the field still differs and "Save note" stays (AP:141, 192; WA:76).
13. Marks toggle: pressing the chosen mark clears it (AP:160).
14. While unread, the Alert's Trial snapshot, marks and read state belong to that Member only (WA:9).
15. Email is lower-cased and trimmed by the server; the Member's own address is refused; only Members who have signed in and are not removed can receive (WA:98-104).
16. The page has no `TrialsTabs`; the Checks line and the Watches tab are not shown here.

---

# Easy to lose

1. Points to check: the heading, the explanation ("GuineaPing doesn't compare them ... Only the study team can say whether you qualify."), the "where it sits" line, the Member's own fact beside each topic, the link to /profile for a missing fact, and the rule that no verdict is shown (PC:28-50; PT:84-107).
2. Points to check count in the facts line of each list row: "1 point to check" / "{n} points to check", with never what they say (PL:147).
3. The "Not for me" rules: out of "All", out of the unread count and the Greeting, a separate view, no Updates (UN:9-12, AL:42).
4. Notes in the Alert list: their messages, the "OK" button that posts `/api/notes/{id}/read`, the removal of notes while "Nearest first" is on, and that notes count in the Greeting number (AL:25-29, 44-45, 81-90).
5. Greeting copy and picture by state: "{n} new Alert(s)" / "No new Alerts", "Trials your Watches found, newest first." / "You've seen everything your Watches found.", the empty-list "Alerts" heading and "No Alerts yet" block with the "Follow or create a Watch" link (AL:50-67).
6. The Private watch line before Send: "This came from your Private watch. Sending shares the trial, not the Watch." (AP:204).
7. The send flow: the "Send to another Member" field, placeholder "their email address", "Send" disabled when blank, "Sent to {email}." message, field cleared, the same answer whether or not the other Member already had the Trial, and the server's error words (AP:168-176, 199-215; WA:97-117).
8. Opening an Alert marks it read (POST `/api/alerts/{id}/read`) and calls `alertsChanged()` so the tab badge follows; marking calls it too (AP:20, 161; UN:14-16).
9. The "What changed" Update callout and the list row's "Updated {ago}: {changes}" meta, which replaces the Watch names (AP:49-62; AL:100-101).
10. "Who can join": the study's own wording in three lists with the headings "You may be able to join if" / "You can't join if" / "What the study asks for", the first 6 lines and "Show all ({n} more)", the link to the listing, and the sentence "In the study's own words, from its listing. Only the study team can say whether you qualify." (AP:96-137).
11. The Clinics line with "its own list" links and "The Clinic's list may give pay and dates, under its own name for the study." (TC:12-37).
12. The closing callout "The study team decides who can join. Use the contacts on the listing to ask, and talk to your own doctor first if you have any health concerns." (AP:88-91).
13. The Checks line and the Alerts/Watches tabs at the head of the list, with the "late" wording (TT; CL:16-32).
14. Sent-by words: "Sent by {email}" in the list and "Sent to you by {email}" on the page; "Matched {Watch names}" (AL:102; AP:48).
