/** The Openings home: every Opening on the Member's Clinics' lists, the best deal first, within the distance they chose. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ClinicItem, KeptList, Opening, Profile } from "../../shared/api";
import { dayOf, sayDay, todayHere } from "../../shared/days";
import { DISTANCE_CHOICES, ORDERS, ORDER_LABELS, byDistance, openingRef, orderFrom, orderSays, ordered, type DistanceLimit, type Order } from "../../shared/deal";
import { FOLLOW_UP_LIMITS, limitedTo, startDay, timeframeOf, type FollowUpLimit } from "../../shared/openings";
import { freeOn, type PastStudy } from "../../shared/waiting";
import { ago } from "../api";
import { useOpeningActions } from "../actions";
import { OpeningRow, milesSays, openingRowId } from "../components/OpeningRow";
import { TipJar } from "../components/TipJar";
import { useData } from "../cache";
import { Async, Chip, Empty, RowLink, Sheet, StatusLine, TopBar } from "../kit";
import { DISTANCE_KEY, EMPTY_BOXES, FOLLOW_UPS_KEY, STARTS_KEY, UNAPPLIED_SAYS, VIEW_KEY, distanceChosen, distanceLimit, followUpsLabel, remember, remembered, rememberedDates, rememberedFollowUps, type DateBoxes } from "../limits";
import { Link, goBack, navigate, entryNumber, useLocation, useScreen, withQuery } from "../router";
import { lastOpened, saveWalk } from "../walk";
import "./openings.css";

/** Whether the Member opened a row of this screen and it has not yet come back to it. Kept here and not in the walk, so a row opened from another list never moves this one. */
let awayFromRow = false;

/** How many rows show at a time, in the near list and in the farther one. */
const PAGE = 25;

/** An Opening with its Clinic and what the order and the distance need of it, at the top where they look. */
type Item = { opening: Opening; clinic: ClinicItem; title: string; pay: string | null; stay: string | null; firstSeenAt: string; miles: number | null };

/** How many rows the address asks for: at least a page, and not more than a Member could scroll to. */
const countFrom = (asked: string | null): number => Math.min(Math.max(Number.parseInt(asked ?? "", 10) || PAGE, PAGE), 5000);

const plural = (n: number, one: string, many: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

/** A day as the Openings home says it: without the year while it is this year. */
const sayDayHere = (day: string, today: string) => (day.slice(0, 4) === today.slice(0, 4) ? sayDay(day).replace(/, \d{4}$/, "") : sayDay(day));

/** A way into something that is not a row: a link in a line of text, with a 44px place to press. */
function Go({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="go">
      {children} <span aria-hidden="true">›</span>
    </Link>
  );
}

export function OpeningsPage() {
  useScreen("Openings");
  const clinics = useData<ClinicItem[]>("/api/clinics");
  const profile = useData<Profile>("/api/profile");
  const studies = useData<PastStudy[]>("/api/past-studies");
  const kept = useData<KeptList>("/api/kept");

  // Until the Profile says how far, and the Member has not chosen, the rows wait rather than show a list limited by a guess.
  const waitingForProfile = profile.loading && distanceChosen(remembered(DISTANCE_KEY)) === undefined;
  const keptCount = kept.data?.openings.length ?? 0;
  const changed = (kept.data?.changed ?? 0) > 0;
  return (
    <div className="screen openings">
      <TopBar
        title="Openings"
        large
        actions={
          <>
            <Link to="/clinics/all" className="btn quiet">
              Clinics
            </Link>
            <Link to="/kept" className="btn quiet">
              Kept{keptCount > 0 && ` ${keptCount}`}
              {changed && (
                <>
                  <span className="changed-dot" aria-hidden="true" />
                  <span className="visually-hidden">, something changed</span>
                </>
              )}
            </Link>
          </>
        }
      />
      <Async state={waitingForProfile ? { ...clinics, data: null, loading: clinics.error === null } : clinics} what="the Openings" rows={5}>
        {(list) => <Home clinics={list} profile={profile.data} studies={studies.data} />}
      </Async>
    </div>
  );
}

function Home({ clinics, profile, studies }: { clinics: ClinicItem[]; profile: Profile | null; studies: PastStudy[] | null }) {
  const { query } = useLocation();
  const actions = useOpeningActions();
  const today = todayHere();

  const [savedOrder, setSavedOrder] = useState<Order>(() => orderFrom(remembered(VIEW_KEY)));
  const [chosenDistance, setChosenDistance] = useState<DistanceLimit | undefined>(() => distanceChosen(remembered(DISTANCE_KEY)));
  const [followUps, setFollowUps] = useState<FollowUpLimit | null>(rememberedFollowUps);
  const [dates, setDates] = useState<DateBoxes>(() => rememberedDates(today));

  // Without a Profile to say, a ZIP code is known by whether any Clinic has a distance.
  const hasZip = profile ? !!profile.zip : clinics.some((c) => c.miles !== null);
  // A sort in the address wins over the one the phone remembers. "Nearest" needs a ZIP code to mean anything.
  const asked = ORDERS.find((o) => o === query.get("sort"));
  const wanted = asked ?? savedOrder;
  const order: Order = wanted === "nearest" && !hasZip ? "deal" : wanted;
  // A Profile that did not arrive, with nothing chosen, gives no distance to start from: nothing is held back on a guess.
  const limit: DistanceLimit = hasZip && (chosenDistance !== undefined || profile) ? distanceLimit(chosenDistance, true, profile?.miles ?? null) : null;

  const { frame: starts, unapplied } = useMemo(() => timeframeOf(dates.from, dates.to, today), [dates, today]);
  const mine = useMemo(() => clinics.filter((c) => !c.offList), [clinics]);
  const off = clinics.length - mine.length;
  const limited = useMemo(() => limitedTo(mine, { followUps, starts }), [mine, followUps, starts]);
  const { near, far } = useMemo(() => {
    const items: Item[] = limited.clinics.flatMap((c) => c.openings.filter((o) => !o.mark).map((o) => ({ opening: o, clinic: c, title: o.title, pay: o.pay, stay: o.stay, firstSeenAt: o.firstSeenAt, miles: c.miles })));
    return byDistance(ordered(items, order), limit);
  }, [limited, order, limit]);

  const total = near.length + far.length;
  const newOf = (items: Item[]) => items.filter((i) => dayOf(i.opening.firstSeenAt) === today).length;
  const newToday = newOf(near) + newOf(far);
  const notAside = mine.flatMap((c) => c.openings).filter((o) => !o.mark);
  const asideCount = mine.reduce((n, c) => n + c.openings.length, 0) - notAside.length;
  const noStartDay = notAside.filter((o) => startDay(o.when, o.firstSeen) === null).length;
  const limitsSet = (followUps !== null ? 1 : 0) + (dates.from || dates.to ? 1 : 0);
  const lastRead = mine.map((c) => c.lastReadAt).filter((x): x is string => !!x).sort().pop();
  const clinicsWithOpenings = new Set([...near, ...far].map((i) => i.clinic.id)).size;
  const waitingUntil = (studies ?? []).map((s) => freeOn(s.endedOn, s.lastDoseOn, s.waitDays)).filter((day) => day > today).sort().pop() ?? null;

  const sheet = query.get("sheet");
  const farOpen = far.length > 0 && query.get("far") === "1";
  const nearCount = countFrom(query.get("n"));
  const farCount = countFrom(query.get("fn"));
  const nearShown = near.slice(0, nearCount);
  const farShown = farOpen ? far.slice(0, farCount) : [];
  // With nothing within the distance, the nearest two farther ones show even while the rest is folded, so the screen is never only a heading.
  const peek = near.length === 0 && !farOpen ? ordered(far, "nearest").slice(0, 2) : [];
  const walkRefs = [...nearShown, ...peek, ...farShown].map((i) => openingRef(i.opening.id));

  const openRow = (item: Item) => {
    awayFromRow = true;
    // A "Show 25 more" under the list the row was in: the Opening page says the walk goes on past the last ref.
    const more = nearShown.includes(item) ? near.length > nearCount : farOpen && far.length > farCount;
    saveWalk({ from: withQuery({ sheet: null }), label: "Openings", refs: walkRefs, ...(more && { more }) }, openingRef(item.opening.id));
  };
  const row = (item: Item) => <OpeningRow key={item.opening.id} opening={item.opening} clinic={item.clinic} onOpen={() => openRow(item)} onKeep={(kept) => void actions.keep(item.opening, kept)} />;

  // After "Show more" focus goes to the first row it added, since the button the Member pressed has gone.
  const focusNext = useRef<string | null>(null);
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(openingRowId(focusNext.current))?.focus({ preventScroll: true });
    focusNext.current = null;
  }, [nearCount, farCount]);
  const showMore = (key: "n" | "fn", shown: Item[], from: number) => {
    const first = shown[from];
    if (first) focusNext.current = openingRef(first.opening.id);
    navigate(withQuery({ [key]: String(from + PAGE) }), { replace: true });
  };

  // Coming back from an Opening, once: the router puts the page where it was, and this makes sure that row is on screen and holds focus.
  useEffect(() => {
    // A screen the Member came to afresh starts at the top, and has nothing to come back to.
    const cameBack = typeof (history.state as { scrollY?: unknown } | null)?.scrollY === "number";
    const ref = awayFromRow && cameBack ? lastOpened() : null;
    if (!ref) {
      awayFromRow = false;
      return;
    }
    let frames = 0;
    let frame = 0;
    const settle = () => {
      if (++frames < 3) {
        frame = requestAnimationFrame(settle);
        return;
      }
      awayFromRow = false;
      const at = document.getElementById(openingRowId(ref));
      if (!at) return;
      const box = at.getBoundingClientRect();
      // The title bar is over the top of the screen and the tab bar over its foot.
      if (box.top < 72 || box.bottom > window.innerHeight - 72) at.scrollIntoView({ block: "center" });
      at.focus({ preventScroll: true });
    };
    frame = requestAnimationFrame(settle);
    return () => cancelAnimationFrame(frame);
  }, []);

  const openSheet = (name: "order" | "filters") => navigate(withQuery({ sheet: name }));
  const closeSheet = () => goBack(withQuery({ sheet: null }));
  /** Closes the Order sheet by going back to the page under it, and then sets the order there, so Back does not stop on a page the Member never chose. */
  const chooseOrder = (by: Order) => {
    setSavedOrder(by);
    remember(VIEW_KEY, by);
    if (entryNumber(history.state) > 0) {
      window.addEventListener("popstate", () => navigate(withQuery({ sort: by }), { replace: true }), { once: true });
      history.back();
    } else {
      navigate(withQuery({ sort: by, sheet: null }), { replace: true });
    }
  };
  const chooseDistance = (miles: DistanceLimit) => {
    setChosenDistance(miles);
    remember(DISTANCE_KEY, miles === null ? "any" : String(miles));
  };
  const chooseFollowUps = (most: FollowUpLimit | null) => {
    setFollowUps(most);
    remember(FOLLOW_UPS_KEY, most === null ? null : String(most));
  };
  const chooseDates = (boxes: DateBoxes) => {
    setDates(boxes);
    remember(STARTS_KEY, boxes.from || boxes.to ? `${boxes.from}/${boxes.to}` : null);
  };
  const showAllLimits = () => {
    chooseFollowUps(null);
    chooseDates(EMPTY_BOXES);
  };
  const clearFilters = () => {
    setChosenDistance(undefined);
    remember(DISTANCE_KEY, null);
    showAllLimits();
  };

  const lead = [limit !== null ? `${near.length.toLocaleString("en-US")} within ${milesSays(limit)}` : plural(total, "Opening", "Openings"), newToday > 0 && `${newToday.toLocaleString("en-US")} new today`].filter(Boolean).join(" · ");
  const nearestFar = far.reduce<Item | null>((best, i) => (best === null || (i.miles ?? 0) < (best.miles ?? 0) ? i : best), null);
  const farNew = newOf(far);

  return (
    <>
      <StatusLine lead>{lead}</StatusLine>
      {waitingUntil ? (
        <StatusLine>
          <Go to="/waiting">Your waiting period runs until {sayDayHere(waitingUntil, today)}</Go>
        </StatusLine>
      ) : !hasZip ? (
        <StatusLine>
          <Go to="/profile">Add your ZIP code to see distances</Go>
        </StatusLine>
      ) : lastRead ? (
        <StatusLine>Lists read {ago(lastRead)}</StatusLine>
      ) : null}
      {limited.heldBack > 0 && (
        <StatusLine>
          Your limits hide {limited.heldBack.toLocaleString("en-US")} ·{" "}
          <button type="button" className="link go" onClick={showAllLimits}>
            Show all
          </button>
        </StatusLine>
      )}

      <div className="chips">
        <Chip expanded={sheet === "order"} aria-label={`${ORDER_LABELS[order]}, order`} onClick={() => openSheet("order")}>
          {ORDER_LABELS[order]} <span aria-hidden="true">▾</span>
        </Chip>
        {hasZip ? (
          <Chip expanded={sheet === "filters"} aria-label={`${limit === null ? "Any distance" : `${limit} mi`}, distance limit`} onClick={() => openSheet("filters")}>
            {limit === null ? "Any distance" : `${limit} mi`} <span aria-hidden="true">▾</span>
          </Chip>
        ) : (
          <Link to="/profile" className="pill">
            Add ZIP
          </Link>
        )}
        <Chip expanded={sheet === "filters"} count={limitsSet} onClick={() => openSheet("filters")}>
          Filters
        </Chip>
      </div>

      {total === 0 ? (
        limited.heldBack > 0 ? (
          <Empty title="Your limits hide every Opening" action={<button type="button" className="btn" onClick={showAllLimits}>Show all</button>} />
        ) : asideCount > 0 ? (
          <Empty title="You have set every Opening aside" />
        ) : (
          <Empty title="No Openings on any list right now">A Clinic's list can change at any time. GuineaPing reads them about once an hour.</Empty>
        )
      ) : (
        <>
          {near.length === 0 && limit !== null && <Empty title={`Nothing within ${milesSays(limit)} right now`} />}
          <div className="rows">{nearShown.map(row)}</div>
          {near.length > nearCount && (
            <button type="button" className="btn quiet block more" onClick={() => showMore("n", near, nearCount)}>
              {near.length - nearCount > PAGE ? `Show ${PAGE} more · ${(near.length - nearCount).toLocaleString("en-US")} left` : `Show ${near.length - nearCount} more`}
            </button>
          )}
          {far.length > 0 && limit !== null && nearestFar && (
            <>
              <button type="button" className="far-row" aria-expanded={farOpen} aria-controls="far-rows" onClick={() => navigate(withQuery({ far: farOpen ? null : "1", fn: null }), { replace: true })}>
                <span className="far-text">
                  <span className="far-title">
                    {far.length.toLocaleString("en-US")} farther than {milesSays(limit)}
                    {farNew > 0 && ` · ${farNew.toLocaleString("en-US")} new`}
                  </span>
                  <span className="far-sub">
                    Nearest: {nearestFar.clinic.name}, {nearestFar.clinic.place}, {milesSays(nearestFar.miles ?? 0)}
                  </span>
                </span>
                <span className="far-chev" aria-hidden="true">
                  {farOpen ? "▴" : "▾"}
                </span>
              </button>
              <div id="far-rows">
                {peek.length > 0 && (
                  <>
                    <h2 className="group-head">Nearest right now</h2>
                    <div className="rows">{peek.map(row)}</div>
                  </>
                )}
                {farOpen && <div className="rows">{farShown.map(row)}</div>}
                {farOpen && far.length > farCount && (
                  <button type="button" className="btn quiet block more" onClick={() => showMore("fn", far, farCount)}>
                    {far.length - farCount > PAGE ? `Show ${PAGE} more · ${(far.length - farCount).toLocaleString("en-US")} left` : `Show ${far.length - farCount} more`}
                  </button>
                )}
              </div>
            </>
          )}
        </>
      )}

      {(asideCount > 0 || off > 0) && (
        <div className="rows ends">
          {asideCount > 0 && (
            <RowLink to="/aside">
              <span className="end-row">
                Set aside · {asideCount.toLocaleString("en-US")} <span aria-hidden="true">›</span>
              </span>
            </RowLink>
          )}
          {off > 0 && (
            <RowLink to="/clinics/all?off=1">
              <span className="end-row">
                Taken off your list · {off.toLocaleString("en-US")} <span aria-hidden="true">›</span>
              </span>
            </RowLink>
          )}
        </div>
      )}

      <p className="foot">
        {plural(total, "Opening", "Openings")} at {plural(clinicsWithOpenings, "Clinic", "Clinics")}
        {lastRead && ` · lists read ${ago(lastRead)}`}. Lists are read about once an hour. Check the Clinic's page before you plan around one.
      </p>
      <TipJar lead="Did an Opening here work out?" />

      {sheet === "order" && (
        <Sheet title="Order" onClose={closeSheet}>
          <div className="choices" role="group" aria-label="Order">
            {ORDERS.map((by) => {
              const unavailable = by === "nearest" && !hasZip;
              return (
                <button key={by} type="button" className="choice" aria-pressed={order === by} aria-disabled={unavailable || undefined} onClick={() => !unavailable && chooseOrder(by)}>
                  <span className="choice-name">{ORDER_LABELS[by]}</span>
                  <span className="choice-says">{orderSays(by, hasZip)}</span>
                </button>
              );
            })}
          </div>
        </Sheet>
      )}

      {sheet === "filters" && (
        <Sheet
          title="Filters"
          onClose={closeSheet}
          footer={
            <>
              <button type="button" className="btn quiet" onClick={clearFilters}>
                Clear
              </button>
              <button type="button" className="btn wide" onClick={closeSheet}>
                Show {plural(near.length, "Opening", "Openings")}
              </button>
            </>
          }
        >
          <h3 className="group-head">Distance</h3>
          {hasZip ? (
            <>
              <div className="chips" role="group" aria-label="Distance">
                {DISTANCE_CHOICES.map((miles) => (
                  <Chip key={miles} pressed={limit === miles} onClick={() => chooseDistance(miles)}>
                    {miles}
                  </Chip>
                ))}
                <Chip pressed={limit === null} onClick={() => chooseDistance(null)}>
                  Any
                </Chip>
              </div>
              <p className="sheet-says">How far a Clinic is from your ZIP code{profile?.zip ? `, ${profile.zip}` : ""}. Kept on this phone. Your Profile sets where it starts.</p>
            </>
          ) : (
            <p className="sheet-says">
              <Go to="/profile">Add your ZIP code in your Profile to limit by distance</Go>
            </p>
          )}

          <h3 className="group-head">Starts between</h3>
          <div className="date-boxes">
            <label>
              <span>From</span>
              <input type="date" value={dates.from} onChange={(e) => chooseDates({ ...dates, from: e.target.value })} />
            </label>
            <label>
              <span>To</span>
              <input type="date" value={dates.to} onChange={(e) => chooseDates({ ...dates, to: e.target.value })} />
            </label>
          </div>
          {unapplied && (
            <p className="sheet-says">
              {UNAPPLIED_SAYS[unapplied]}{" "}
              <button type="button" className="link go" onClick={() => chooseDates(EMPTY_BOXES)}>
                Clear them
              </button>
            </p>
          )}
          <p className="sheet-says">An Opening passes by the day it starts, however long it then runs.</p>
          <p className="sheet-says">
            {noStartDay.toLocaleString("en-US")} of {notAside.length.toLocaleString("en-US")} {noStartDay === 1 ? "doesn't" : "don't"} give a start day GuineaPing can read. {noStartDay === 1 ? "It always shows." : "They always show."}
          </p>

          <h3 className="group-head">Follow-up visits, at most</h3>
          <div className="chips" role="group" aria-label="Follow-up visits, at most">
            {[null, ...FOLLOW_UP_LIMITS].map((most) => (
              <Chip key={String(most)} pressed={followUps === most} onClick={() => chooseFollowUps(most)}>
                {followUpsLabel(most)}
              </Chip>
            ))}
          </div>
          <p className="sheet-says">Counts outpatient, return and follow-up visits, not the screening visit or phone calls. Where a Clinic gives a range, the lowest number counts. Openings that don't say always show.</p>

          <p className="sheet-says last">GuineaPing reads these from the Clinic's own words, so check the Clinic's page. Your limits are kept on this phone or computer. A Push about a new Opening is sent whatever your limits are.</p>
        </Sheet>
      )}
    </>
  );
}
