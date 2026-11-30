# Inventory: Profile screen (/profile), with Past studies and the waiting period

Files: P = src/client/pages/ProfilePage.tsx, W = src/client/components/WaitingPeriods.tsx, SW = src/shared/waiting.ts, WP = src/worker/profile.ts, WW = src/worker/waiting.ts, A = src/worker/app.ts. Line numbers are of the files as read. Words in quotes are exact.

The screen is one page, /profile (App.tsx:43), made of two parts: the Profile form (P) and, below it, the Past studies / waiting period section (W, `WaitingPeriods`, mounted at P:174). `WaitingLine` (W:14-28) is exported by the same file but is rendered nowhere in src today (OpeningsPage has its own waiting line at OpeningsPage.tsx:227).

---

## 1. What a Member can DO

### Reaching and leaving the screen
1. Arrive at /profile from the You screen: a row named "Profile and waiting period", saying "Where you live, how far you'd travel, your facts, your past studies" (SettingsPage.tsx:11). Also from links in PointsToCheck.tsx:31 ("your profile") and :43 (a missing fact's text), and OpeningsPage.tsx:227, :231, :254, :388. While on /profile the "you" tab is the active one (App.tsx:80).
2. Link "← You" (P:81-83) goes to /settings.
3. On arrival the document title is set for "Profile" and focus moves to the h1 (useScreen, P:15; router.tsx:206).

### Profile form (one form, one Save; P:88-173)
4. Field "Year you were born": text, numeric keypad, max 4 characters, placeholder "1980" (P:91-93).
5. Select "Sex": options "Not given" (empty), "Female" (FEMALE), "Male" (MALE) (P:94-100).
6. Field "US ZIP code": numeric keypad, autocomplete postal-code, max 5 characters, placeholder "02139" (P:106-109).
7. Select "How far you'd travel": options 10, 25, 50, 100, 250, each shown as "N miles" (P:110-119; DISTANCES in shared/api.ts:45). Starts at 50 when the Profile has no miles (P:20, :37).
8. Checkbox "I'd join studies as a healthy volunteer" (P:122-125).
9. Field "Conditions you have" with "(optional)" beside the label, placeholder "asthma". Typed as one line; split on comma, semicolon or newline, trimmed, blanks dropped before sending (P:7-11, :126-130, :64).
10. Field "Height, feet": numeric keypad, max 1 character, placeholder "5" (P:137-140).
11. Field "inches": decimal keypad, max 4 characters, placeholder "9" (P:141-144).
12. Field "Weight, pounds": decimal keypad, max 5 characters, placeholder "165" (P:145-148).
13. Select "Do you use nicotine?": options "Not given" (empty), "No" (no), "Yes: smoking, vaping, patches or other" (yes) (P:151-158).
14. Date field "Last blood or plasma donation" with "(optional)" beside the label (P:159-162).
15. Button "Save" (shown "Saving…" and disabled while saving) submits the form (P:170-172). It sends PUT /api/profile (P:58, A:282) with: birthYear (trimmed text or null), sex (or null), zip (trimmed or null), miles (number), healthyVolunteer (true/false), conditions (list), heightIn (feet*12 + inches, or null when both are empty; the text "x" when the arithmetic is not a number, so the server can say so; P:57, :65), weightLb (trimmed text or null), nicotine (or null), lastDonationOn (or null). No confirm words. Stays on the screen. After success the fields keep what was typed; the form is not refilled from the server.
16. Pressing Enter in a field submits the same form (it is a form with onSubmit).

### Past studies / waiting period (W:96-177)
17. Button "Change" on a Past study (W:123-125): copies its label, end day, last dose day and wait days into the form below, switches the form to change mode, clears any error, and scrolls the form into view (W:57-65).
18. Button "Remove" on a Past study (W:126-128): asks with confirm "Remove this past study? Its waiting period goes with it." (W:85). On OK it sends DELETE /api/past-studies/{id} (A:301-304, answers 204), then clears the form if that study was being changed (W:87), then reloads the list. On Cancel nothing happens. A failed delete shows its message as the form error (W:86).
19. Form "Add a study you've done" (the heading changes to "Change this study" in change mode; W:142), id past-study-form:
    - Field "What you call it" with "(optional)", max 100 characters, placeholder "Celerion, October" (W:143-146).
    - Date field "Day the study ended", required (W:149-151).
    - Date field "Day of your last dose" with "(optional)" (W:152-155).
    - Field "Days to wait", numeric keypad, max 3 characters, starts at "30" (W:156-159).
20. Button "Add" (adding) or "Save changes" (changing), shown "Saving…" and disabled while saving (W:167-169). Adding sends POST /api/past-studies; changing sends PUT /api/past-studies/{id}; body {label, endedOn, lastDoseOn (or null), waitDays (trimmed text)} (W:72-74; A:290-299). After success the form is cleared back to adding with 30 days, and the list is reloaded (W:75-76). No confirm words.
21. Button "Cancel" (secondary), only in change mode: clears the form back to adding, with no request (W:170-174).
22. Tip links (only when the list is not empty and the tip jar is set up; TipJar.tsx): each way to tip is a button-style link that opens in a new tab (target _blank, rel noreferrer), or, where the way has no link, plain text "service: handle" (TipJar.tsx:22-33).

---

## 2. What a Member can READ

### Profile part
23. Loading: "Loading…" (muted), while the Profile has not loaded and there is no error (P:78).
24. Failed load: the message alone, in an error line, no form, no retry (P:78, :47). The server's own wording where it sends one, otherwise "Request failed (500)" style text (api.ts:21, :25).
25. Heading "Your profile" (P:84).
26. Intro: "Only you see this. It fills in new Watches for you, and shows how far each trial's nearest site is from you. Everything is optional." (P:85-87).
27. Fieldset legend "Where you are" (P:103) around ZIP and distance.
28. Hint under Conditions: "Only for studies that look for people with a condition. Separate several with commas." (P:129).
29. Fieldset legend "For points to check" (P:131).
30. Hint under that legend: "Many studies set limits on BMI, weight, nicotine and recent donations. Give what you like, and each Alert shows your own fact beside the study's line. GuineaPing never decides whether you can join." (P:133-135).
31. After a successful Save: "Saved." (muted, role status) (P:70, :165-169). It stays until the next Save; Save clears it first (P:54); a failed Save replaces it.
32. After a failed Save: the server's message in an error line (P:72). The server's messages (WP):
    - "Enter the year you were born, as four digits" (not a whole number, over 120 years back, or after this year; WP:42)
    - "Unknown sex {value}" (WP:45)
    - "Enter a 5-digit US ZIP code" (WP:53)
    - "GuineaPing doesn't know the ZIP code {zip}. Check it, or try a nearby one." (WP:56)
    - "Pick one of the distances offered" (WP:58)
    - "Enter your height, between 3 and 8 feet" (36 to 96 inches; WP:70)
    - "Enter your weight in pounds, between 50 and 700" (WP:72)
    - "Say yes or no to nicotine, or leave it empty" (WP:75)
    - "Enter the day of your last donation, today or earlier" (not a day, after today, or before 1 January 50 years back; WP:80)
33. Values shown when loaded: year as digits or empty; ZIP or empty; distance as stored or 50; healthy volunteer as stored; conditions joined with ", "; height split into whole feet and inches rounded to one decimal; weight as stored; nicotine "Not given" when none; donation date or empty (P:33-43).
34. A Member who never saved a Profile sees: healthy volunteer ticked, everything else empty, distance 50 (WP:11, P:20).

### Past studies part
35. Heading "Your waiting period" (W:98).
36. Explainer: "Clinics ask you to wait between studies, often 30 days (they call it a washout). Write down a study you've done and GuineaPing works out when the wait ends. Only you see this." (W:99-101). Always shown.
37. Summary callout, shown only when there is at least one Past study (W:102-115):
    - A wait is running (some end day of a wait is after today): "By your own dates you are waiting until {day}, 1 more day." or "... {N} more days." The day is the latest end of any wait after today, in bold, written like "December 13, 2026".
    - No wait running: "By your own dates, no waiting period is running."
    - Then always the caveat: "This is your own reminder, worked out from the dates you gave. Each study sets its own rule, and some ask for longer, so ask the clinic before you book a screening." (W:11)
38. One card per Past study, longest wait first (server order; WW:13) (W:116-139):
    - Title: the label, or "A study" when the label is empty.
    - Facts line: "Ended {day}", then " · Last dose {day}" only if a last dose was given, then " · Wait {N} days" (always "days", even for 1).
    - Where line: "Waiting until {day}" when its free day is after today; otherwise "Wait over since {day}".
39. Tip jar, only when the list is not empty and tips are set up (W:140; TipJar.tsx:14): "Did GuineaPing help you find a study?" then " You can tip {name}, who runs GuineaPing. It's optional: everything here works the same whether you tip or not, and GuineaPing never sees who tipped." The name is the tip jar's name, or "the person who runs GuineaPing" when it has none (TipJar.tsx:15, :19).
40. Form hint: "The study ended on your last visit or check-out. Clinics count from that day; a study's own rules often count from your last dose. GuineaPing uses whichever is later. Change the 30 days if your clinic or the next study says another number (up to 365)." (W:161-163; numbers from SW:11-12)
41. Live preview line under the hint: "That wait would end on {day}." Shown only when the end day is a real day, the last dose is empty or a real day, and Days to wait is 1 to 3 digits; uses the later of the two days plus the wait (W:93-94, :164).
42. Form error line (W:165): the server's message, or the failed load or delete message. Server messages (SW, WW):
    - "Enter the day the study ended" (not a day, over 10 years back, or over a year ahead; SW:43)
    - "Enter the day of your last dose, or leave it empty" (SW:46)
    - "Enter a waiting period in whole days, 0 to 365" (SW:50)
    - "You can keep 50 past studies. Remove an old one first." (WW:22)
    - "Not found" (change or remove of a study that is not theirs or is gone; A:297, :302)

### Messages this screen causes elsewhere
43. When the wait is over the Member gets one note in the Alert list: "Your waiting period ended on {YYYY-MM-DD}, going by the dates you gave. Each study sets its own rule, so ask the clinic before you book a screening." (WW:84), announced by a Push that only says there is a note to read (CONTEXT.md: Push). Sent by tellWaitsOver, called from check.ts:204.

---

## 3. States

44. Profile: loading; failed load (error only, no form); loaded.
45. Profile loaded, never saved: the defaults of item 34.
46. Profile saving (button "Saving…", disabled); saved ("Saved."); save failed (error line).
47. Past studies: not yet loaded (no list, no callout, form shown); failed load (error shown in the form, list absent, form still usable); loaded and empty (no callout, no list, no tip jar, form only); loaded with studies (callout, list, tip jar if set).
48. Per study: waiting (free day after today) or over (free day today or earlier); with or without last dose; with or without a label.
49. Summary: waiting with 1 day left; waiting with many days left; no wait running.
50. Form: adding or changing; saving; with an error; with a preview or without.
51. Tip jar: nothing when it has no ways or its load fails (failure is silent; TipJar.tsx:13-14).
52. Wait-over note: told once per wait; a wait already over when written down is never announced (WW:24-27); a wait moved into the future is announced when it ends; one moved to already over is never announced late (WW:33-36, :45-47).

---

## 4. What the screen remembers and reads

53. Browser storage: none. No localStorage, sessionStorage or address query on this screen or its parts.
54. Address: /profile only; no query or hash used.
55. GET /api/profile on arrival (P:32; A:280). Returns only the signed-in Member's own Profile.
56. GET /api/past-studies on arrival and after every add, change and remove (W:42-45; A:288). Only the Member's own.
57. GET /api/tips from the tip jar (TipJar.tsx:12), only mounted when the list is not empty.
58. Writes: PUT /api/profile; POST /api/past-studies (answers 201); PUT /api/past-studies/{id}; DELETE /api/past-studies/{id} (answers 204). Bad input returns 400 with {error}.
59. "Today" for the screen is the Member's own day in the browser (todayHere, W:91), not UTC.
60. The server stores with a Past study the first free day (free_on) and the moment the Member was told (told_at); changing a study re-works both (SW:34-36; WW:37-52).

---

## 5. Rules it keeps that are easy to miss

61. Privacy: "Only you see this." appears on both the Profile intro and the waiting explainer. Every server query is by the signed-in Member's id; an id that is not theirs gives "Not found" (WW:55-58; A:279, :287).
62. Every Profile fact is optional; an empty Profile is a fine Profile (WP:34).
63. The distance is saved only when a ZIP code is given; with no ZIP the saved distance is empty (WP:50-58). The page still shows 50 for it.
64. A ZIP code must be a real known one: its point is looked up and stored for "near you" (WP:56, :83-90).
65. Height is typed as feet and inches and kept as inches; a stray letter is sent on as "x" so the server can answer with its own height message (P:56-57).
66. Heights and weights are rounded to one decimal on the server (WP:64-67).
67. Conditions: trimmed, cut to 100 characters each, repeats removed, at most 20 kept (WP:32, :59-61).
68. Healthy volunteer is saved as true only when exactly true (WP:62).
69. The hint on points to check says GuineaPing never decides whether the Member can join.
70. The explainer says clinics call the wait a "washout" (the glossary says to say it once, to explain).
71. The caveat appears with the summary every time the summary does: it is the Member's own reminder, each study sets its own rule, and the Member should ask the clinic. The same sentence closes the wait-over note (WW:84).
72. The wait is counted from the later of the end day and the last dose day, 30 days unless the Member says otherwise (SW:34-36, :11).
73. Dates are bounded: a study may have ended up to 10 years back and up to a year ahead; wait days 0 to 365, whole; blank wait days means 30 (SW:42-50).
74. No more than 50 Past studies per Member (SW:15; WW:21-22).
75. The list shows the longest wait first; the summary uses the latest end of any wait, not the first card.
76. Removing asks first and says the waiting period goes with it; adding and changing do not ask.
77. Removing the study being changed clears the form (W:87).
78. A donation is a Profile fact on this screen, not a Past study, and has no waiting period (CONTEXT.md: Profile).
79. The wait-over note names no study or Clinic, is told once, waits until the day has passed in UTC so it is never early for anyone in the United States, is told only if no other Past study still keeps the Member waiting, is one note per Member for the latest date, and is skipped for removed Members (WW:66-89).
80. The tip jar is offered only after the Member has written down a study, and says tipping changes nothing (TipJar.tsx:19).
81. Order of things on the page: back link, heading, intro, Profile form, "Your waiting period" heading, explainer, summary, cards, tip jar, add/change form.

---

## Easy to lose

- The caveat sentence beside the waiting summary, and the same words in the wait-over note (items 37, 71).
- The confirm "Remove this past study? Its waiting period goes with it." (item 18).
- The preview "That wait would end on {day}." and the hint explaining the later of two days (items 40, 41).
- "1 more day" versus "N more days", and the "Waiting until" / "Wait over since" line on each card (items 37, 38).
- The distance only means something with a ZIP code, and the "Add your ZIP code" prompts elsewhere point here (item 63; OpeningsPage.tsx:231, :388).
- The "For points to check" legend and hint, including "GuineaPing never decides whether you can join" (items 29, 30, 69).
- "Only you see this." in both places (item 61).
- Height as feet plus inches (kept as inches), the "x" pass-through for bad numbers, and the server's own messages shown as they are (items 32, 65).
- Healthy volunteer ticked by default for a Member with no saved Profile (items 34, 68).
- The tip jar below the list, only when a study exists, with its disclosure (items 39, 80).
- Change copies into the one form and scrolls to it, with a Cancel (items 17, 21).
- Links into this screen from other screens: the You row, Points to check, Openings (item 1).
- WaitingLine ("By your own dates, your waiting period runs until {day}. See your past studies") exists but is rendered nowhere (top note).
