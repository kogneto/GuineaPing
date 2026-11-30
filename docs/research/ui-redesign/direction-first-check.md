# Gaps found in the direction (first check)

The direction is sound and can be built from, but not as written: five things in it cannot work as drawn (the router, the Opening address, the `/clinics` address, the stay reader for Best deal, and the Push disclosure), and the slice order leaves Members without Clinic Push switches, Put back and a truthful Push switch for a while. Fix those, and correct the tap claim and the "New" mark, before slice 4 starts.

## 1. [blocks the build]

The router cannot carry what section 7 and 3.3 ask of it, and no slice names the work. `usePath` in `src/client/router.tsx` reads only `location.pathname`, and `navigate` always calls `window.scrollTo(0,0)`. So sort, limit, "Show 25 more" and scroll "in the address", Back returning to the same row, and "a Sheet is a route" have no base. `ClinicsPage` also refetches `/api/clinics` on every mount and shows "Loading...", so Back would lose the row even with a query string. Section 7 gives the keep-data-in-memory fix only to the Alert list, which has had 0 Alerts ever.

**Fix:** In section 10, add the router work to slice 1 or 4: query-aware `usePath`, no scroll reset on Back, sheets as routes. In section 7, give the Openings home the same in-memory data as the Alert list. In section 3.1 say which of sort, limit, "Show 25 more" and the opened "158 farther" group go in the address.

## 2. [blocks the build]

An Opening's id cannot sit in `/openings/:id` as drawn. Ids are `${source}:${key}`, and for Fortrea the key is `new URL(url).pathname`, so ids hold colons and slashes. `App.tsx` matches routes with `[\w-]+`. Also, `listClinics` selects only `gone_at IS NULL`, so `GET /api/openings/:id` has to be written to serve a gone row, and it must return the Clinic's name, place and miles because the page shows them.

**Fix:** In 3.2 and slice 5, say the id is URL-encoded (or a short stored id is added) and the route pattern is widened. State that `GET /api/openings/:id` returns the Clinic fields and serves Openings that have left the list.

## 3. [blocks the build]

`/clinics` is left undefined, and the new Clinics screen has no address. Today `/clinics` is home and is the link in every Opening Push, including the summary Push (more than three at once) in `announce.ts`. Section 2 says old addresses keep working and `/clinics` "opens the new place" without naming it. Section 3.2 gives only the single-Opening Push a destination. The summary Push has none, and Pushes already sent land wherever `/clinics` now points. Section 2's list also omits `/devices` (the test Push in `push.ts` uses it), `/members`, `/profile`, `/watches/new` and `/watches/:id/edit`.

**Fix:** In section 2, give the Clinics screen its own address and say `/clinics` stays the Openings list, so old Pushes still land on Openings. In 3.2 give the summary Push the Openings list in Newest order. Complete the old-address list.

## 4. [blocks the build]

Best deal's "shortest stay" needs a new reader of the Clinic's words, and ADR 0003 allows exactly three: the highest pay figure, the number of Follow-up visits and the start day. `shared/openings.ts` has no reader for nights. The sample wording is hard to read: "1 stay of 4 to 8 nights", "4 separate 3-night stays", "7 stays totaling 58 nights", "8 Days / 7 Nights", "Overnight". Section 8 does not list this as a rule it changes, though 8's own test is "a rule broken without being named".

**Fix:** Add a bullet to section 8: a fourth figure is read from the Clinic's words, only to order, never shown, with ADR 0003's Rules and the Opening glossary entry updated in slice 4. Define the reading in section 7: stays added together, the lowest of a range, "Overnight" as 1, and no figure counts as "doesn't say", last.

## 5. [blocks the build]

The Push disclosure is lost. ADR 0003 says the Member is told, where they choose, that a Push shows the study's title, pay, dates and stay on the lock screen. That text is in "How this page works" and in the By Clinic paragraph, both of which go. The new switch rows (3.2, 3.5, section 5) say only "Push me when..." or "On for this phone". Nothing sits beside the switch where the Member chooses. This breaks a decided rule without naming it.

**Fix:** In section 8 name it, and in 3.2 and 3.5 add one 14px line under the switch: "The Push shows the title, pay, dates and stay on your lock screen."

## 6. [blocks the build]

The slices are not independent as written. (a) Slice 4 replaces the order chips with a list of four that has no "By Clinic", but the Clinics screen is slice 6. Until then Clinic Push switches, "Take off my list" and the not-read Clinics' links have no door. (b) Slice 5 removes the row buttons, but "Put back" and the set-aside list arrive in slice 7. Section 3.2 never draws an Opening that is already set aside, so after slice 5 a Member cannot put one back. (c) Slice 5 puts a Push switch on the page that is called "truthful" in slice 6. (d) Slice 3 puts "Keep" on the Alert page and in the chips, while "Interested" is renamed only in slice 7, so the app says both words for a while. (e) The slice 1 kit list leaves out the Top bar, Chip, Switch row, Sheet, Action bar, Status line and leave guard, though section 5 says one kit is "built first". Slice 2 removes the greeting, which carries the counts, before any Status line exists.

**Fix:** In section 10: do the Clinics screen (slice 6) before or with slice 4, or keep "By Clinic" until it lands. Move "Put back" and the "Set aside" list into slice 5 and draw the page's set-aside state in 3.2. Do the "Keep" rename in slice 3, or keep "Interested" through slice 6. Add the Status line to slice 2 and list the other kit pieces under the slice that first uses them.

## 7. [fix before shipping]

The tap claim in section 4 is wrong. Today the row has "Open at Clinic", "Not this time" and "Not for me" on it, so each is 1 tap. Section 3.1 moves all three to the page: open at Clinic becomes 2 taps, set aside becomes 2, and "Not for me" through the toast after "Not this time" is 3 taps from the row, not 2. Rows also drop Who and Study code, so judging, which today costs 0 taps for Who, now costs 1. The closing line "Everything for Openings is the same or fewer" is false.

**Fix:** In section 4, change "Against today" to say open at Clinic, set aside and Who each cost one tap more, and correct "2 taps in all" to 3. Or keep "Not this time" on the row's swipe or in the Keep column.

## 8. [fix before shipping]

The "New" mark is dropped without a word. Today an Opening is New for 7 days (`NEW_DAYS`), and `announce.ts` calls that mark the record for a missed Push. The direction shows "New today" only (3.1, the status line), and section 9 does not list the change. A Member who opens the app every second day sees nothing marked new.

**Fix:** In 3.1 and section 9, keep the 7-day mark: "New" for 7 days, with "2 new today" kept in the status line.

## 9. [fix before shipping]

The Keep data model is not enough for the Kept screen (3.4). `listClinics` returns only rows with `gone_at IS NULL`, so "Gone from the Clinic's list" needs a payload change. A read that finds a gone entry again sets `gone_at = NULL` and moves `first_seen_at`, so "Back on the Clinic's list" cannot be derived from `clinic_openings`: the claim "no new copying" holds for the words, not for the change record. The Clinic read's third kind of new, "dates changed", is not in "Changed". Nothing says when "Changed" clears or the dot goes off. Nothing says what a kept Opening does if it is also set aside, or at a Clinic taken off the list, where the glossary says its Openings "no longer show". The "count for two weeks" test in slice 7 has no count to read, since the Keep table is the only record and an un-keep deletes the row.

**Fix:** In 3.4 and slice 7, say the Keep row stores what the Member last saw (gone or listed, dates). "Changed" clears when the Member opens the Opening. A set-aside or off-list Clinic's kept Opening shows in Kept with its state in words, and set aside wins over Keep. Add "dates changed" to the Changed group. Add a created-at and an un-kept-at to the Keep table so the two-week count can be read.

## 10. [fix before shipping]

Previous and next on the Opening page (3.2) are undefined for a Push arriving cold, a reload, or after setting the Opening aside. The list "as it was left" is in memory, which a Push or reload does not have. Setting an Opening aside removes it from the list it is walking, so the page, the "2 of 3" count and the Undo toast contradict each other. Keep also does not say which list the arrows walk when the page is opened from Kept or a Clinic.

**Fix:** In 3.2: with no list the arrows and the count are hidden. After "Not this time" or "Not for me" the page moves to the next Opening, or back to the list at the end, with the Undo toast on that screen. Say the walk is the list the Member came from (Openings, Kept or Clinic).

## 11. [fix before shipping]

Clinic rows lose states the page shows today. Section 3.5 gives three states (switch, "Not read", switch off). Today's `ClinicRow` also says "its site stopped letting GuineaPing read it" (a refused source, ADR 0003's "A no is final"), "not read yet", "no link to its list yet" (a Clinic with no URL, which today shows no link at all), per-Clinic "Read 12 minutes ago", "N new" and "N hidden". A Clinic with the Push on that becomes refused loses its switch under "Not read", so the Member cannot turn the Push off. "Watch for its Trials" is kept only for not-read Clinics, but today it is on every Clinic.

**Fix:** In 3.5 list each state and its words. Keep the switch for any Clinic with `pushNew` on. Keep "Watch for Trials" on every Clinic. Show "N hidden by your limits" on a Clinic row so the distance limit hides nothing silently there.

## 12. [fix before shipping]

"Watch for its Trials" combined with the new auto-fill from the Profile (3.8) can build a Watch that matches nothing. Today `?clinic=<id>` sets only the Clinic, and fill-in is a button. In the direction the editor fills from the Profile on open. `withProfile` sets ZIP and distance (default 100 miles), age, sex and "healthy volunteers". A Watch for Nucleus Network (225 miles away) would then be limited to 100 miles of the Member's ZIP, and "12 match now" would read 0. The Clinics criterion also sits under the closed "More", so the Member does not see what the Watch is for.

**Fix:** In 3.8: when opened from a Clinic, fill only the Clinic (shown above "More" in the first group of fields) and leave the Profile's distance out. Keep the fill and the "Clear" line for a Watch opened from "New Watch".

## 13. [fix before shipping]

The Trials tab badge counts Alerts only (section 2) while today's count (`unread.ts`) also counts notes. The Waiting period's end is a note with its own Push ("a note to read"); with the badge counting Alerts only, a missed Push leaves no mark on the tab, which the ADR 0002 sentence "the Alert list is the record of truth when a Push is missed" says the list is for. Also, the "Sent by" line (`AlertsPage.tsx`) has no place in the new 110px row, and the "Nearest first" toggle is not in the new list. Section 9 reads like a bug ("dropping notes"), but the toggle itself is gone with no word.

**Fix:** In section 2, count unread notes in the Trials badge. In 3.6 add "Sent by name" to the row's third line and say whether "Nearest first" stays as a fourth chip or goes.

## 14. [fix before shipping]

The Member with no ZIP code is one of the two live Members, and the direction covers only the first screen for him. With no ZIP the home has 161 rows of 108 to 130px in one unpaged list; "25 at a time" is given only to the "158 farther" group, and "Any" distance has the same problem. Best deal loses its first key and falls to stay, follow-ups and pay with no word on how a Clinic's miles-less order is read (Clinics are in name order today). "Starts at the Profile's distance" has no rule for a Profile with a ZIP and no distance (`profile.miles` can be null; `withProfile` defaults to 100).

**Fix:** In 3.1 and section 7: page every list 25 at a time, not just the far group. For no ZIP, say what the order is. For a ZIP with no distance, say the limit starts at 100, as `withProfile` does today.

## 15. [worth noting]

The Filters sheet says "128 of 161 give no date and always show" (3.3). The Starts limit lets through every Opening it cannot read a start day from, not just those with no date. Row 3 ("13 or 14 December 2026") has a date but `startDay` returns null, since "or" is not a joiner. So the number is wrong in both directions and the wording "give no date" is false for some of them.

**Fix:** In 3.3 and section 6, count `startDay === null` as today's `LimitLine` does, and word it "N don't give a date GuineaPing can use".

## 16. [worth noting]

Keeping and the toast lose a built behaviour. Today the Undo takes focus for keyboard and screen-reader users, waits while the pointer or focus is on it, and lasts 10 seconds. Section 5's toast "takes no focus" and lasts 8 seconds, which would hand keyboard users a button they cannot reach before it goes.

**Fix:** In section 5's Toast: keep today's rule (focus moves to Undo when the change was made from the keyboard or a screen reader, the timer waits while it is held, 10 seconds).

## 17. [worth noting]

Small things that quietly disappear, or that the direction contradicts. (1) The signed-in email shows today only in the avatar link, which goes, so a Member cannot see which account they are in; add it to You. (2) "How this page works" on Openings explained orders, limits, Push and set-aside, and nothing replaces it for "Take off my list" or what a limit hides. (3) The Tip jar on Openings ("Did an Opening here work out?") moves to The group. (4) The critique's 1024px findings (a 977px Alert list, a 186-character line) are not addressed, and the direction says nothing about wide screens. (5) Section 3 says a top bar has "at most one action" while Openings has two ("Clinics", "Kept 2") and the Opening page has three controls. (6) The "Not interested?" heading on the Opening page uses the word that section 8 retires.

**Fix:** Add each to its own screen's section in one line: the email in 3.9, the explanation as the order list's and sheet's own lines in 3.1 and 3.3, a width rule (a 560px column) in section 5, the top-bar rule loosened in section 3, and the heading changed to "Set aside" in 3.2.
