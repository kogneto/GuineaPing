# Tonight's build (2026-11-30)

The owner answered the direction with "Go bolder" and asked for a build deployed by morning. This
is the build spec for that night. It takes `direction.md` (beside this file) as its base and says
where it goes further or cuts. Where the two disagree, this file wins.

## What "bolder" means here

- The whole Openings side of the direction ships at once, not slice by slice: the new home, the
  Opening page, the Clinics screen, three tabs, then Keep. The direction's slice 1 alone would have
  changed nothing a Member can see.
- The look is tightened hard: one type scale, one row, pay as the figure the eye lands on, a large
  page title, no wordmark, no greeting, no cards on lists.
- Nothing that lost on the evidence comes back: the Alert list stays, and home always shows rows.

## What happened

The build was planned as two deploys and went out as one. The server side of Keep was finished in
the first round, so the star, Kept and Set aside were built with the other screens and everything
shipped together, with one new table (`keeps`, migration 0017, applied before the deploy). The
build stopped for six and a half hours in the night when the session reached its usage limit, so
it shipped late in the morning and not by 10:00. After the screens were built, eight readers
reviewed them, each finding was checked by a second reader, and the confirmed faults were fixed
before the deploy. The plan as first written follows.

## Two deploys

1. **Deploy 1, no database change.** Order logic (Best deal, nights of stay), router, cache, kit,
   three tabs, Openings home, Filters and Order sheets, Opening page, Clinics screen, Clinic page,
   You. The Worker changes only: where a Push for a new Opening links to, and "Newest" by moment.
2. **Deploy 2, one new table (`keeps`).** Keep star on rows and the Opening page, Kept, Set aside.

Not tonight (named in the morning report): the Alert list and Alert page redesign, Profile,
Waiting period, Pushes, Watch pages, the `ref` column (replaced by `openingRef`, below), the
Kept "Changed" group for Trials.

## Rules for every builder

- Read `CONTEXT.md` (the glossary) first. Use its words in the interface: Opening, Clinic, Push,
  Member, Watch, Alert, Trial, Follow-up visit, Clinic read. Never "notification", "study site",
  "listing", "deal score".
- What a Clinic says is shown in its own words, never rewritten, never summed up. A number read
  from the words (pay figure, nights, follow-up visits, start day) is used only to order or limit
  and is never shown.
- Nothing is hidden silently. Whatever a limit hides is counted in a line with a way to show it.
- No verdict on whether a Member qualifies.
- Plain words. No em dashes in interface text. Sentence case.
- Colours come only from the tokens in `src/client/styles.css` (`var(--accent)` and so on), so dark
  works. No hex colours in new CSS, no new colour tokens.
- Every control is 44px or more in its smallest dimension, has a visible `:focus-visible` state,
  a hover and a pressed state. Every button names what it acts on for a screen reader.
- Type sizes only from `--fs-12`, `--fs-14`, `--fs-16`, `--fs-20`, `--fs-26`; weights 400, 700,
  800; gaps only from `--s-1` (4px) to `--s-5` (24px). These tokens are added by builder A3.
- Phone first, 375 by 812. On a screen wider than 600px a screen is a 560px column, centred.
- Pure logic is written test first (vitest, `src/**/*.test.ts`). Components have no test runner;
  check them by eye (below).
- **File ownership is strict.** Touch only the files your brief gives you. If you need a change in
  someone else's file, say so in your report; do not make it.
- Do not commit, push, deploy, or touch production. Do not run `wrangler` with `--remote`. Do not
  use the Browser pane tools. Do not stop or start the dev server (it runs on port 5173).
- Other builders are editing other files in this same folder while you work. A type or test error
  in a file you do not own is not yours: report it, do not fix it.
- To see your work: `"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new
  --hide-scrollbars --window-size=375,812 --virtual-time-budget=6000 --screenshot="<absolute
  .png path in your scratch folder>" "http://localhost:5173/<path>"`, then Read the PNG. Screen
  state is in the address (`?sort=`, `?far=1`, `?sheet=`), so each state can be shot. Local data:
  98 Openings, a Profile with ZIP 53703 and 100 miles, one Past study.
- Check with `npx tsc -b` and `npx vitest run <your test file>`.
- Report: the files you changed, what you checked and how, what you could not check, anything you
  need from another builder. Keep it under 300 words. Do not claim a check you did not run.

## Interfaces fixed up front

### `src/shared/deal.ts` (A1)

```ts
/** Nights of stay read from a Clinic's wording. Null: the wording names no night it can read. Only to order. */
export function stayNights(stay: string | null): number | null;
/** A short, stable name for an Opening, for its page's address: 11 lowercase base-36 characters worked out from its id. */
export function openingRef(id: string): string;
export const ORDERS = ["deal", "newest", "pay", "nearest"] as const;
export type Order = (typeof ORDERS)[number];
export const ORDER_LABELS: Record<Order, string>; // "Best deal", "Newest", "Highest pay", "Nearest"
/** What each order does and what comes last, one or two short sentences, for the Order sheet. */
export function orderSays(by: Order, hasZip: boolean): string;
export type Rankable = { title: string; pay: string | null; stay: string | null; firstSeenAt: string; miles: number | null };
/** The Openings in the order asked for; the list given is left untouched. */
export function ordered<T extends Rankable>(openings: T[], by: Order): T[];
/** null means any distance. */
export type DistanceLimit = number | null;
export const DISTANCE_CHOICES = [10, 25, 50, 100, 250] as const;
/** Openings within the limit, and those farther. An Opening with no miles is always near. */
export function byDistance<T extends { miles: number | null }>(openings: T[], limit: DistanceLimit): { near: T[]; far: T[] };
/** An old stored order ("pay", "newest", "nearest", "clinics", null) read as an Order: "clinics" and null are "deal". */
export function orderFrom(stored: string | null): Order;
```

Order rules:

- **deal**: fewest miles first (an Opening with no miles after those with; if none has miles the
  key is dropped). Then fewest nights (`stayNights`; null after those that say). Then fewest
  Follow-up visits (`followUpVisits` from `openings.ts`; null after those that say). Then highest
  pay figure (`payAmount`; null last). Then newest `firstSeenAt`, then title.
- **newest**: newest `firstSeenAt` (the moment, not the day) first, then title.
- **pay**: highest `payAmount` first, none last, then title. (As `inOrder(..., "pay")` today.)
- **nearest**: fewest miles first, then as **deal** from nights on.

`stayNights` cases (each a test; rows are `mock/CONTENT.md`):

- "1 stay of 4 to 8 nights & 12 to 16 outpatient visits" is 4 (a range counts its lowest).
- "1 stay of 20 nights & 1 follow-up visit" is 20. "Overnight" is 1.
- "... 18 outpatient visits (includes screening) plus 4 separate 3-night stays ..." is 12; "2
  separate 8-night stays" is 16 (a count in front of a per-stay figure multiplies it).
- "1 Screening visit, 1 Stay of 7 nights, 4 Outpatient visits" is 7.
- "1 Screening visit, 1 in-house stay of 8 Days / 7 Nights and 7 follow-up visits" is 7.
- "7 stays totaling 58 nights & 25-27 out-patient visits" is 58 (a total is the figure).
- "1 in-house stay of 4 days/3 nights, 1 in-house stay of 3 days/2 nights" is 5 (stays add up).
- "5 return visits", null, "", "—", and any wording it does not understand: null. Visits are not
  nights. Days alone ("3 days") are not nights: null. A doubt is null, never a guess and never 0.

After the tests pass, run `stayNights` over every distinct stay wording in the local data
(`curl -s http://localhost:5173/api/clinics`) and list each wording with its reading in the
report, flagging any reading you are not sure of. A wrong confident number is worse than null.

### `src/client/router.tsx` (A2)

Keeps today's exports working (`Link`, `navigate`, `usePath`) and adds:

```ts
export type Where = { path: string; query: URLSearchParams; search: string };
export function useLocation(): Where;
export function navigate(to: string, opts?: { replace?: boolean; state?: Record<string, unknown>; keepScroll?: boolean }): void;
/** history.back() when this session came here from inside the app; otherwise navigate(fallback, { replace: true }). */
export function goBack(fallback: string): void;
/** The page's own address with these query changes (null removes one), as a string to pass to navigate. */
export function withQuery(changes: Record<string, string | null>): string;
/** Sets document.title to "<title> - GuineaPing"; after a change of path moves focus to the page's h1 and announces the title. */
export function useScreen(title: string | null): void;
export function Link(props: { to: string; className?: string; children: ReactNode; replace?: boolean; "aria-label"?: string; "aria-current"?: "page" | undefined; id?: string; onClick?: () => void }): JSX.Element;
```

- A push to a new path starts at the top. Scroll position is saved per history entry (in
  `history.state`, written on scroll end and before a navigation) and restored on Back and
  Forward, after the page has had a chance to render its rows (retry over a few frames until the
  document is tall enough, give up after about a second). A query-only change keeps the scroll.
- `history.state` carries `{ app: true, n: <a counter> }` on every entry the app makes, so `goBack`
  can tell whether there is an entry of the app behind this one.
- A live region (`role="status"`, visually hidden, one for the app, id `route-says`) says the new
  title on a path change. Focus goes to the first `h1` in `main` (given `tabindex="-1"`) on a path
  change, not on a query change, and not on first load.

### `src/client/cache.ts` (A2)

```ts
/** The last data of a GET, kept in memory by its whole address. Shows cached data at once and refreshes behind it. */
export function useData<T>(url: string | null): { data: T | null; error: ApiError | null; loading: boolean; reload: () => Promise<void> };
export function setCached<T>(url: string, update: (old: T | null) => T | null): void; // write-through; re-renders users
export function dropCached(url: string): void;
```

`error` is set only when there is no data to show, or alongside stale data (the page decides).
An `ApiError` with status 401, or a response that is not JSON (Cloudflare Access sending its
sign-in page), is given `status` 401 so the shell can say "Your session may have ended" with a
Reload button; a network failure is `status` 0.

### `src/client/kit/` (A3), all exported from `src/client/kit/index.ts`

```tsx
/** The top of a screen: back control (a chevron and the name of where it goes), the one h1, up to two actions. */
<TopBar title="Openings" back={{ to: "/", label: "Openings" }} large actions={<>…</>} />
// `back` absent on tab roots. `large` draws the 26px title (tab roots); otherwise 20px.
// The back control calls goBack(back.to).
<Chip onClick pressed? expanded? controls? count?>Best deal</Chip>          // 44px, pill
<Sheet title="Filters" onClose footer={<button className="btn">Show 3 Openings</button>}>…</Sheet>
// A bottom sheet over a scrim: role="dialog", aria-modal, focus trapped, Escape and the scrim call onClose, body scroll locked.
<ActionBar>…</ActionBar>                                                    // 72px sticky bar that takes the tab bar's place
<Async state={{ data, error, loading, reload }} what="the Openings" rows={3}>{(data) => …}</Async>
// loading: grey rows after 200ms; failure: "Couldn't load the Openings." + reason + "Try again"; 401: "Your session may have ended." + "Reload".
<Empty art="lookout" title="Nothing within 100 miles right now">…</Empty>
<StatusLine>…</StatusLine>                                                  // 14px muted line(s) under the title
<RowLink to="/openings/abc" label?>…</RowLink>                              // a flat full-width row that is one link, hairline under it
<SwitchRow label="Push for Fortrea, Madison, WI" checked onChange busy? says?="On for this phone" />
<Toast />  and  useToast(): { say(message: string, undo?: { label?: string; run: () => void }): void }
// One per app, mounted by the shell above the tab bar or action bar. Keeps today's Undo rules (10 s, held by hover or focus,
// keyboard users get focus on Undo, Escape closes, a hidden role="status" line stays). Lift them from ClinicsPage.tsx.
```

CSS classes the kit defines for page builders (in `styles.css`): `.screen` (the 560px column and
side gutter), `.rows` (a list of rows with hairlines), `.row`, `.tag` (the "New" tag),
`.btn`, `.btn.quiet`, `.btn.ghost`, `.muted`, `.fs-12` to `.fs-26`, `.strong`, `.clip1`,
`.clip2`, `.visually-hidden`, `.group-head` (a 12px upper-case label over a group of rows).

## Navigation and addresses

Three tabs: **Openings** (`/`), **Trials** (`/alerts`), **You** (`/settings`). On a phone the tab
bar is fixed at the bottom; the wordmark and the avatar are gone on every screen. On a wide
screen a slim header carries the wordmark and the three tabs. The Opening page and the Alert page
keep the tab bar tonight (the action bar sits above it) unless the builder finds hiding it safe.

| Address | Screen | Tab |
| --- | --- | --- |
| `/` and `/clinics` | Openings home. Both keep working: old Pushes and Home Screen icons open `/clinics`. | Openings |
| `/openings/<ref>` | Opening page | Openings |
| `/clinics/all` | Clinics screen | Openings |
| `/clinics/<clinic id>` | Clinic page (any id but `all`) | Openings |
| `/kept`, `/aside` | Deploy 2 | Openings |
| `/alerts`, `/alerts/<id>`, `/watches`, `/watches/new`, `/watches/<id>`, `/watches/<id>/edit` | As today, with an "Alerts / Watches" pair of segment links at the top of `/alerts` and `/watches` | Trials |
| `/settings`, `/members`, `/profile`, `/devices` | You and its pages | You |

The Trials tab carries the unread number as the Alerts tab does today, and an amber dot (with
hidden words "ClinicalTrials.gov checks are late") when `status.stale`. The 88px banner goes; the
same sentence is one status line at the top of `/alerts` and `/watches` only. The footer "Last
checked ..." moves to those two screens as well.

Query state on Openings home: `sort` (an Order; absent means the one the phone remembers, else
"deal"), `far=1` (the farther group is open), `n` (rows shown, default 25), `sheet=filters` or
`sheet=order`. `n`, `far`, `sort` and closing a sheet replace the history entry; opening a sheet
pushes one, so Back closes it.

## Screens

### Openings home (B1) — `src/client/pages/OpeningsPage.tsx`, `openings.css`

Data: `useData<ClinicItem[]>("/api/clinics")`, `useData<Profile>("/api/profile")`,
`useData<PastStudy[]>("/api/past-studies")`. Openings at a Clinic the Member took off their list
are not listed. Openings the Member set aside are not listed.

Top to bottom at 375 wide:

1. `TopBar` large, title "Openings", one action: a text button "Clinics" (to `/clinics/all`).
   (Deploy 2 adds "Kept 3".)
2. Status, line 1 (16px): with a ZIP and a distance limit "3 within 100 miles · 2 new today";
   with a ZIP and "Any" "161 Openings · 2 new today"; with no ZIP "161 Openings · 2 new today".
   "· N new today" is left out when N is 0. New today: first seen on the Member's own day
   (`dayOf(firstSeenAt) === todayHere()`), among Openings listed and not set aside (near and far).
   Line 2 (14px, muted): while a waiting period runs "Your waiting period runs until December 18 ›"
   (a link to `/profile`; the day from `freeOn` over the Past studies, the latest one, only if it is
   after today); otherwise with no ZIP "Add your ZIP code to see distances ›" (to `/profile`);
   otherwise "Lists read 12 minutes ago" (the most recent `lastReadAt` over Clinics, with `ago`).
   When the Starts or Follow-up limit hides Openings, one more 14px line: "Your limits hide 12 ·
   Show all" (a button that clears both; the count is `limitedTo(...).heldBack`).
3. Chips, one row, 44px: the order ("Best deal ▾", opens `?sheet=order`); the distance ("100 mi ▾"
   or "Any distance ▾", opens `?sheet=filters`; with no ZIP it reads "Add ZIP" and links to
   `/profile`); "Filters" or "Filters · 2" (opens `?sheet=filters`; the number counts the Starts
   and Follow-up limits that are set).
4. Rows: the near group in the chosen order, 25 at a time ("Show 25 more · 133 left", which
   raises `n`).
5. The farther row, when the limit leaves any farther: "158 farther than 100 miles" and under it
   "Nearest: Medpace, Cincinnati, OH, 372 miles"; "· 2 new" at the end of line 1 when some were
   first seen today. A button with `aria-expanded`. Open (`far=1`) it stays as the group's header
   and the farther rows follow it in the same order, 25 at a time with their own "Show 25 more".
   When the near group is empty: `Empty` "Nothing within 100 miles right now" above the row, and
   the farther group's first two rows are shown under the heading "Nearest right now" even while
   it is closed.
6. "Set aside · 2 ›" when the Member has set any aside. Tonight it opens `?sheet=aside`: a sheet
   listing them (Clinic line, title, which mark) each with "Put back <title>". (Deploy 2 moves it
   to `/aside`.)
7. "Taken off your list · 1 ›" when any Clinic is off, to `/clinics/all?off=1`.
8. Foot (12px muted): "161 Openings at 27 Clinics · lists read 12 minutes ago. Check the Clinic's
   page before you plan around one." Then the Tip jar as today (`TipJar`), unchanged.

**The row** (`OpeningRow`, exported from `src/client/components/OpeningRow.tsx`, owned by B1, used
by B3 and deploy 2): one `RowLink` to `/openings/<openingRef(id)>`.

- Line 1: the pay in the Clinic's words, 18px 800 `--accent`, up to 2 lines; "Pay not listed" in
  muted 16px 400 when null. At the right the "New" tag when first seen within 7 days (today's rule).
- Line 2: the title, 16px 700, up to 2 lines.
- Line 3: "Fortrea · Madison, WI · 1 mile" 14px muted ("1 mile", "85 miles", "1,070 miles" with a
  comma; no miles part with no ZIP). On a Clinic page this line is left out.
- Line 4: when and stay in the Clinic's words joined by " · ", 14px muted, one line with an
  ellipsis; left out when the Clinic gives neither.
- Opening a row saves the walk: the refs of the rows on screen, in order, and the address to come
  back to, in `sessionStorage` under `guineaping.walk` as `{ from: string, label: string, refs: string[] }`
  (inside try/catch). `src/client/walk.ts` (B1 owns) exports `saveWalk`, `readWalk`.
- Coming back, the row last opened is scrolled into view and focused if the router did not
  restore the scroll.

**Order sheet** (`?sheet=order`): title "Order". Four choices as radio-like buttons, each with its
name and `orderSays(order, hasZip)` under it. Choosing one sets `sort`, remembers it on the phone
(key `guineaping.openings.order`, a new key so that every phone starts on Best deal once; read with `orderFrom`) and closes the sheet. "Nearest" is disabled
with no ZIP ("Needs your ZIP code").

**Filters sheet** (`?sheet=filters`): title "Filters".

- "Distance": chips 10, 25, 50, 100, 250 and "Any". With a ZIP the limit starts at the Profile's
  miles (50 if it has none) until the Member chooses here; the choice is kept on the phone under
  `guineaping.openings.distance` ("any" or a number). One 14px line: "How far a Clinic is from your
  ZIP code, 53703. Kept on this phone. Your Profile sets where it starts." With no ZIP: "Add your
  ZIP code in your Profile to limit by distance ›".
- "Starts between": the two date boxes as today, with `timeframeOf` and its two notices
  (`UNAPPLIED_SAYS`), then "N of 161 don't give a start day GuineaPing can read. They always show."
  (N counted over every Opening not set aside for which `startDay` is null).
- "Follow-up visits, at most": Any, None, Up to 2, Up to 5, Up to 10, as today. "Openings that
  don't say always show."
- One 14px paragraph: "GuineaPing reads these from the Clinic's own words, so check the Clinic's
  page. A Push about a new Opening is sent whatever your limits are."
- Pinned footer: a primary button "Show 3 Openings" (the count of the near group under the limits
  as set in the sheet, live) which closes the sheet, and a quiet "Clear" that sets distance back to
  the Profile's, and clears Starts and Follow-ups.
- The limits apply as they change; the sheet has no separate apply step. Keys for Starts and
  Follow-ups stay `guineaping.clinics.starts` and `guineaping.clinics.followUps`.

### Opening page (B2) — `src/client/pages/OpeningPage.tsx`, `opening.css`

Address `/openings/<ref>`. Data: the cached `/api/clinics`; the Opening is the one whose
`openingRef(id)` is the ref. Also `/api/past-studies` for the waiting line.

- Not found in the list once loaded: `TopBar` back "Openings", title "Opening", and `Empty` "This
  Opening isn't on the Clinic's list any more" with "A Clinic takes an Opening down when it fills or
  ends." and a button "See Openings".
- `TopBar`: back to the walk's `from` (label from the walk, "Openings" by default); title is the
  word "Opening" visually hidden as the h1 is the Opening's title below (see next); at the right,
  when there is a walk holding this ref, "2 of 3" (14px) and two 44px arrow buttons "Previous
  Opening", "Next Opening" (disabled at the ends) which navigate with `replace`.
- Pay, 26px 800 accent, in the Clinic's words, wrapping; "The Clinic's list doesn't give the pay."
  14px muted when null. "New" tag as on rows.
- The title as the `h1`, 20px 800.
- "Fortrea · Madison, WI · 1 mile" as a link to `/clinics/<id>`.
- "First seen today" / "First seen 12 days ago" (14px muted; the words and helper today's card uses).
- A definition list, label 12px upper-case muted, value 16px:
  - **Dates**: the Clinic's words, or "The Clinic's list doesn't give dates." Under a value, while
    a waiting period runs: "Your waiting period runs until December 18, 2026." (14px; no verdict).
  - **Stay**: the words, or "The Clinic's list doesn't say how long the stay is."
  - **Who it's for**: the words, or "The Clinic's list doesn't say who it's for."
  - **Study code**: the words; left out when null.
  - For a Clinic whose id starts with `pfizer`, Dates and Stay are not drawn; one line instead:
    "For this Clinic GuineaPing keeps only the title, pay, who it's for and its study code. Open
    its page for dates and stay."
- Push row (only when the Clinic is read and not taken off the list): `SwitchRow` "Push me when
  Fortrea, Madison, WI lists a new Opening", and under it "The Push shows the title, pay, dates and
  stay on your lock screen." Posts `/api/clinics/push`, writes through to the cached Clinics, says
  failures in a line under the row. If the Clinic is off the list: "You took Fortrea, Madison, WI
  off your list." with a button "Put it back".
- "Set aside" (a `group-head`), then two full-width quiet buttons, each with its meaning under the
  name: "Not this time" / "Shows again if the Clinic lists it with new dates or a new group.";
  "Not for me" / "Hides this study at Fortrea, Madison, WI, every group, now and later." With no
  study code only the first, and "No study code on this entry, so it can't be set aside for good."
  Setting aside posts `/api/openings/mark` (use `markChange` from `src/client/changes.ts`), writes
  through to the cache, then goes to the next Opening in the walk with `replace` (or back to the
  list at the end), drops the ref from the saved walk, and says it on the Toast with Undo. Undo puts
  it back and returns to this page.
- A set-aside Opening opened by its address: a line at the top "Set aside: Not this time. It shows
  again if the Clinic lists it with new dates or a new group." (or the Not for me words), and
  instead of the two buttons one "Put back".
- One 12px muted line at the end: "Lists are read about once an hour and can change sooner. Check
  the Clinic's page before you plan around this."
- `ActionBar`: primary "Open at Clinic ↗" (the `Out` link styled as a button, says it opens a new
  tab). Deploy 2 adds "Keep" at its left.

### Clinics screen and Clinic page (B3) — `src/client/pages/ClinicsPage.tsx` (rewritten), `ClinicPage.tsx`, `clinics.css`

**`/clinics/all`.** `TopBar` back "Openings", title "Clinics".

- Status: "46 Clinics · 27 with Openings · Push on at 2".
- One 14px line: "A Push for a new Opening shows the title, pay, dates and stay on your lock
  screen." If any Push is on and this browser has no way to get one, a line that links to
  `/devices`: "Turn on Pushes for this phone ›".
- One row per Clinic on the Member's list, nearest first (as `/api/clinics` sends them). The left
  part is a link to `/clinics/<id>`: name and place (16px 700), then a 14px muted line from this
  table. The right part is the Push switch (`aria-label` "Push for Fortrea, Madison, WI") or a link.

| The Clinic | Second line | Right |
| --- | --- | --- |
| Read, has been read | "1 mile · 2 Openings", then "· 1 new" when some were first seen within 7 days | Switch |
| Read, not read yet | "1 mile · not read yet" | Switch |
| Read, refused | "1 mile · its site stopped GuineaPing reading" | Switch only if the Push is on, else "Its list ↗" |
| Not read, has a link | "225 miles · you read this one yourself" | "Its list ↗" |
| Not read, no link | "225 miles · no link yet" | nothing |

  Clinics that are read come first as a group ("Read by GuineaPing"), then "Lists you open
  yourself", each nearest first. No miles part with no ZIP.
- Foot: "Taken off your list · 1" (a button, `aria-expanded`; `?off=1` opens it), listing each with
  "Put back <name>". Put back posts `/api/clinics/off-list` and, as today, nothing else.
- A switch posts `/api/clinics/push`, writes through to the cache, and on failure flips back and
  says why on the Toast.

**`/clinics/<id>`.** `TopBar` back "Clinics" (to `/clinics/all`), title the Clinic's name; under it
the place and miles. Unknown id: `Empty` "No such Clinic" with a link to Clinics.

- State in full words: read and when ("Read 12 minutes ago"), or "GuineaPing doesn't read this
  Clinic's list. Open it yourself.", or "This Clinic's site asked GuineaPing to stop reading, so it
  did.", or "Not read yet."
- `SwitchRow` "Push me when <name> lists a new Opening" with the lock-screen line (read Clinics).
- Its Openings as `OpeningRow`s without the Clinic line, in "newest" order, set-aside ones left
  out, with "N set aside ›" opening home's aside sheet (`/?sheet=aside`). None: "No Openings on its
  list right now."
- "Its own list ↗" (`Out`), when it has a link.
- "Watch for its Trials ›" to `/watches/new?clinic=<id>` exactly as today's page builds that link
  (keep today's behaviour and words; read the old `ClinicsPage.tsx` before rewriting it).
- "Take off my list" (a quiet button) with "Takes this Clinic and its Openings off your lists and
  turns its Push off. Put it back from the foot of Clinics." Uses `offListChange` from
  `changes.ts`, Toast with Undo, then goes back to Clinics.

### You (A3) — `src/client/pages/SettingsPage.tsx`

`TopBar` large "You", the Member's email under it (14px muted). Rows, in this order: "Profile and
waiting period" (`/profile`; "Where you live, how far you'd travel, your facts, your past
studies"), "Pushes" (`/devices`; "Which phones and computers get them"), "Clinics" (`/clinics/all`;
"Which Clinics push you a new Opening"), then "Appearance" (today's control), then "The group"
(today's Members list, invite, Tip and Leave, kept as they are, below the rest). Read today's page
first and keep every function it has.

## Deploy 2: Keep

In `direction.md` section 3.4, cut to: a `keeps` table (member, opening id, created_at, unkept_at,
seen), `POST /api/openings/keep`, `kept` on each Opening in `/api/clinics`, `GET /api/kept`
(kept Openings, gone ones included, with `goneAt` and a `change` of kind gone, dates, code or back),
`POST /api/openings/seen`, the star column on `OpeningRow`, "Keep"/"Kept" on the Opening page's bar,
`/kept` with its Changed group for Openings, `/aside` as a screen. Trials are not in Kept tonight.
The stored label "Interested" on Alerts is not renamed tonight.

## What was built differently

A review on 30 November 2026 compared the build with this file. The lines above are left as they
were written. Where the build differs, this section says what was built and why.

Recorded when it was built:

- **`goBack`.** This file says: "history.back() when this session came here from inside the app;
  otherwise navigate(fallback, { replace: true })". Built, in the words of the comment on `goBack`
  in `src/client/router.tsx`: history.back() when this entry was pushed from the place the control
  names (its own query and scroll come back); a push to the fallback when the app has entries
  behind but they lead elsewhere; a replace on a cold open.

Decided in the review (each can be reversed):

- **The waiting period on an Opening's page.** This file says: "Your waiting period runs until
  December 18, 2026." Built: "By your own dates, your waiting period runs until December 18,
  2026." Kept as built: this page has no room for the line that says the date is the Member's own
  reminder, so the sentence says it. `openingSays.test.ts` holds the words.
- **The line about this browser on the Clinics screen.** This file says: "Turn on Pushes for this
  phone ›". Built: "Turn on Pushes for this device ›", and a line for each other state ("Add
  GuineaPing to your Home Screen to get Pushes ›", "This browser can't get Pushes.", "This device
  blocks Pushes. See Pushes ›"), each a link to `/devices`. Kept as built: Device is the
  glossary's word, the line also shows on a computer, and `direction.md` asks for the other
  states.

- **Kept's empty state.** `direction.md` has "Nothing kept yet. Tap the star on an Opening." Built
  at first with "Tap the star on an Opening to keep it here."; the review changed it to "Tap Keep
  on an Opening to see it here." The glossary lists "star" among the words to avoid for Keep, and
  Keep is the word beside the star on a row and on an Opening's page.

Changed in the review to match this file:

- **A failed Push switch on an Opening's page** now also says so in a line under the row
  ("Couldn't turn the Push on. Try the switch again."), as this file asks. The Toast still says
  why. The line goes at the next press and when the page moves to another Opening.
