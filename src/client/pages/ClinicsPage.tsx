import { useEffect, useState, type ReactNode } from "react";
import type { ClinicItem, Opening } from "../../shared/api";
import { dayOf, daysAgo, todayHere } from "../../shared/days";
import { FOLLOW_UP_LIMITS, OPENING_MARK_LABELS, inOrder, limitedTo, payAmount, timeframeOf, type FollowUpLimit, type LimitCount, type Limited, type OpeningMark, type Timeframe, type Unapplied } from "../../shared/openings";
import { ago, api } from "../api";
import { Greeting } from "../components/Greeting";
import { Illustration } from "../components/Illustration";
import { Out } from "../components/Out";
import { TipJar } from "../components/TipJar";
import { WaitingLine } from "../components/WaitingPeriods";
import { Link } from "../router";

/** An Opening is new for a week after GuineaPing first sees it. */
const NEW_DAYS = 7;
const isNew = (o: Opening) => Date.now() - Date.parse(o.firstSeenAt) < NEW_DAYS * 24 * 60 * 60 * 1000;

/** Pay wording longer than this is set smaller, so a Clinic's full sentence doesn't fill the card. */
const LONG_PAY = 24;

type SetAside = (opening: Opening, mark: OpeningMark | null) => void;
type ClinicActions = { onPush: (clinic: ClinicItem, on: boolean) => void; onOffList: (clinic: ClinicItem, off: boolean) => void };

/** What each mark means for an Opening that carries it, said where the Member sees it set aside. */
const MARK_MEANS: Record<OpeningMark, string> = {
  not_this_time: "It shows again if the Clinic lists it again, with new dates or a new group.",
  not_for_me: "Every Opening of this study at this Clinic stays set aside, later groups too.",
};

const where = (clinic: ClinicItem) => `${clinic.name} · ${clinic.place}${clinic.miles !== null ? ` · ${clinic.miles} miles` : ""}`;

/**
 * One Opening, in the Clinic's own words, linking to its page on the Clinic's site. The pay comes
 * first because it is what a Member scans for; it is the Clinic's wording, not a figure worked out.
 */
function OpeningCard({ opening, onMark, clinic }: { opening: Opening; onMark: SetAside; clinic?: ClinicItem }) {
  const facts = [opening.when, opening.stay].filter(Boolean);
  return (
    <article className={opening.mark ? "opening aside" : "opening"}>
      <div className="opening-head">
        {opening.pay ? <p className={opening.pay.length > LONG_PAY ? "pay long" : "pay"}>{opening.pay}</p> : <p className="pay none">No pay given on its list</p>}
        {isNew(opening) && !opening.mark && <span className="new">New</span>}
      </div>
      {clinic && <p className="opening-clinic">{where(clinic)}</p>}
      <p className="opening-title">{opening.title}</p>
      {facts.length > 0 && <p className="facts">{facts.join(" · ")}</p>}
      {opening.who && <p className="facts">{opening.who}</p>}
      <p className="meta">
        {/* The Member's own day, so an Opening seen this evening is not "in 1 day" by UTC's count. */}
        First seen {daysAgo(dayOf(opening.firstSeenAt), todayHere())}
        {opening.code && ` · ${opening.code}`}
      </p>
      {opening.mark && (
        <p className="muted small">
          Set aside: {OPENING_MARK_LABELS[opening.mark]}. {MARK_MEANS[opening.mark]}
        </p>
      )}
      <p className="opening-actions">
        <Out href={opening.url}>Open at Clinic</Out>
        {opening.mark ? (
          <button type="button" className="link" onClick={() => onMark(opening, null)}>
            Put back
          </button>
        ) : (
          // The two ways to set aside stay together when the row has to wrap.
          <span className="set-aside">
            <button type="button" className="link quiet" onClick={() => onMark(opening, "not_this_time")}>
              {OPENING_MARK_LABELS.not_this_time}
            </button>
            {opening.canMarkStudy && (
              <button type="button" className="link quiet" onClick={() => onMark(opening, "not_for_me")}>
                {OPENING_MARK_LABELS.not_for_me}
              </button>
            )}
          </span>
        )}
      </p>
    </article>
  );
}

/** Where the page scrolls to when a Member asks, from the top, to see what they set aside. */
const ASIDE_ID = "set-aside";

/**
 * Openings that are listed, then a count of those set aside, which can be shown and put back.
 * Whether they show is the list's own business unless the page says (`aside`): the page does when
 * it offers the set-aside Openings from the top as well.
 */
function OpeningList({ openings, onMark, clinicOf, empty, aside: fromPage }: { openings: Opening[]; onMark: SetAside; clinicOf?: Map<string, ClinicItem>; empty?: string; aside?: { shown: boolean; show: (shown: boolean) => void } }) {
  const [own, setOwn] = useState(false);
  const showAside = fromPage ? fromPage.shown : own;
  const setShowAside = fromPage ? fromPage.show : setOwn;
  const listed = openings.filter((o) => !o.mark);
  const aside = openings.filter((o) => o.mark);
  const cards = (list: Opening[]) => (
    <div className="stack openings">
      {list.map((o) => (
        <OpeningCard key={o.id} opening={o} onMark={onMark} clinic={clinicOf?.get(o.id)} />
      ))}
    </div>
  );
  return (
    <>
      {listed.length > 0 ? cards(listed) : empty && <p className="muted">{aside.length ? "You have set every Opening here aside." : empty}</p>}
      {aside.length > 0 && (
        <p className="muted small aside-count" id={fromPage ? ASIDE_ID : undefined} tabIndex={fromPage ? -1 : undefined}>
          {aside.length} set aside by you.{" "}
          <button type="button" className="link" onClick={() => setShowAside(!showAside)}>
            {showAside ? "Hide" : "Show"}
          </button>
        </p>
      )}
      {showAside && aside.length > 0 && cards(aside)}
    </>
  );
}

/** The orders a Member can choose between, each with what it does, said under "How this page works". */
const VIEWS = [
  { view: "pay", label: "Top pay", says: "puts the highest pay first. Where a Clinic gives a range or several figures, the highest is used for ordering; Openings that name no figure come last." },
  { view: "newest", label: "Newest", says: "puts the most recently listed first. Clinics don't say when they listed an Opening, so this is the day GuineaPing first saw each one." },
  { view: "nearest", label: "Nearest", says: "puts the nearest Clinic first, and the better paid first at each Clinic." },
  { view: "clinics", label: "By Clinic", says: "lists the Clinics themselves, nearest first. Open one to see its Openings and what you can do about that Clinic." },
] as const;
type View = (typeof VIEWS)[number]["view"];

/** What the Member last chose on this device under `key`: null if nothing, or if the browser won't say. */
function remembered(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
/** Keeps a choice on this device, or forgets it when given null. */
function remember(key: string, choice: string | null): void {
  try {
    if (choice === null) localStorage.removeItem(key);
    else localStorage.setItem(key, choice);
  } catch {
    // The choice just isn't remembered.
  }
}

const VIEW_KEY = "guineaping.clinics.view";
function rememberedView(): View {
  const was = remembered(VIEW_KEY);
  return VIEWS.find((x) => x.view === was)?.view ?? "pay";
}

const FOLLOW_UPS_KEY = "guineaping.clinics.followUps";
/** The limit on Follow-up visits the Member last chose on this device, or none. */
function rememberedFollowUps(): FollowUpLimit | null {
  const was = remembered(FOLLOW_UPS_KEY);
  return FOLLOW_UP_LIMITS.find((n) => String(n) === was) ?? null;
}
const followUpsLabel = (most: FollowUpLimit | null) => (most === null ? "Any" : most === 0 ? "None" : `Up to ${most}`);

const STARTS_KEY = "guineaping.clinics.starts";
/** What the two date boxes hold, as the browser writes it: a day as YYYY-MM-DD, or nothing. */
type DateBoxes = { from: string; to: string };
const EMPTY_BOXES: DateBoxes = { from: "", to: "" };
/**
 * What the Member last put in the date boxes on this device, kept as "first day/last day". A box
 * left half typed comes back empty, and so do both once the last day has passed: those are done with.
 */
function rememberedDates(): DateBoxes {
  const [from = "", to = ""] = (remembered(STARTS_KEY) ?? "").split("/");
  const today = todayHere();
  if (timeframeOf(from, to, today).unapplied === "passed") return EMPTY_BOXES;
  const whole = (box: string) => (timeframeOf(box, "", today).frame.from === box ? box : "");
  return { from: whole(from), to: whole(to) };
}
/** Why the dates in the boxes are not applied, said where the Member sees them. */
const UNAPPLIED_SAYS: Record<Exclude<Unapplied, null>, string> = {
  crossed: "The first date is after the last, so these dates are not applied.",
  passed: "The last of these dates has passed, so they are no longer applied.",
};
/** How the line about hidden Openings names where they start, for the ends of the timeframe that are set. */
const outside = (starts: Timeframe) => (starts.from && starts.to ? "outside those dates" : starts.from ? "before that date" : "after that date");

/**
 * The line under a limit that is set: how many Openings it hides, with a way to show them all,
 * and how many it lets through only because they don't say. No limit hides anything without one.
 * It stays on the page while the filters are folded away, so nothing is hidden out of sight.
 */
function LimitLine({ count, hides, unsaid, onShowAll }: { count: LimitCount; hides: (n: number) => string; unsaid: (n: number) => string; onShowAll: () => void }) {
  return (
    <p className="muted small limit-line">
      {count.heldBack ? hides(count.heldBack) : "That hides no Opening right now."}
      {count.dontSay > 0 && ` ${unsaid(count.dontSay)}`}
      {count.heldBack > 0 && (
        <>
          {" "}
          <button type="button" className="link" onClick={onShowAll}>
            Show all
          </button>
        </>
      )}
    </p>
  );
}

/** Every Opening from every Clinic on the Member's list as one list, each naming its Clinic. */
function AllOpenings({ clinics, by, onMark, empty, aside }: { clinics: ClinicItem[]; by: Exclude<View, "clinics">; onMark: SetAside; empty: string; aside: { shown: boolean; show: (shown: boolean) => void } }) {
  const clinicOf = new Map(clinics.flatMap((c) => c.openings.map((o) => [o.id, c] as const)));
  const all = clinics.flatMap((c) => c.openings);
  // `clinics` arrives nearest first, so "nearest" keeps that order and sorts only within a Clinic.
  const ordered = by === "nearest" ? clinics.flatMap((c) => inOrder(c.openings, "pay")) : inOrder(all, by);
  return <OpeningList openings={ordered} onMark={onMark} clinicOf={clinicOf} empty={empty} aside={aside} />;
}

/** One Clinic as a row that opens: its Openings, and what the Member can do about the Clinic. */
function ClinicRow({ clinic, onMark, onPush, onOffList }: { clinic: Limited<ClinicItem>; onMark: SetAside } & ClinicActions) {
  const [open, setOpen] = useState(false);
  const listed = clinic.openings.filter((o) => !o.mark);
  const fresh = listed.filter(isNew).length;
  // A Clinic whose site said no is not read again until someone clears that by hand.
  const reading = clinic.read && !clinic.refused;
  // A Member who has the Push on there keeps the switch, or they could not turn it off.
  const hasSwitch = reading || (clinic.read && clinic.pushNew);
  const sub = [
    clinic.miles !== null ? `${clinic.miles} miles` : null,
    !clinic.read ? (clinic.url ? "not read by GuineaPing" : "no link to its list yet") : clinic.refused ? "its site stopped letting GuineaPing read it" : !clinic.lastReadAt ? "not read yet" : listed.length === 1 ? "1 Opening" : `${listed.length} Openings`,
    reading && fresh ? `${fresh} new` : null,
    clinic.heldBack ? `${clinic.heldBack} hidden` : null,
  ].filter(Boolean);
  const label = `${clinic.name}, ${clinic.place}`;
  return (
    <section className={open ? "clinic-row open" : "clinic-row"}>
      <div className="clinic-row-head">
        <button type="button" className="clinic-row-main" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="clinic-row-name">
            {clinic.name} <span className="muted">· {clinic.place}</span>
          </span>
          <span className={reading && fresh ? "clinic-row-sub fresh" : "clinic-row-sub"}>{sub.join(" · ")}</span>
        </button>
        {hasSwitch ? (
          <label className="switch">
            <input type="checkbox" role="switch" checked={clinic.pushNew} onChange={(e) => onPush(clinic, e.target.checked)} aria-label={`Push me new Openings at ${label}`} />
            <span className="switch-track" aria-hidden="true" />
            {/* The switch says what it is on every row: a phone shows no tip on hover. */}
            <span className="switch-says" aria-hidden="true">
              Push
            </span>
          </label>
        ) : clinic.url ? (
          <Out href={clinic.url} className="clinic-row-link">
            Open its list
          </Out>
        ) : null}
        <button type="button" className="chevron" aria-label={open ? `Close ${label}` : `Open ${label}`} onClick={() => setOpen(!open)}>
          {open ? "⌄" : "›"}
        </button>
      </div>
      {open && (
        <div className="clinic-row-body">
          {reading && clinic.lastReadAt && <p className="muted small">Read {ago(clinic.lastReadAt)}</p>}
          {clinic.read && <OpeningList openings={clinic.openings} onMark={onMark} empty={clinic.heldBack ? "Every Opening here is hidden by your filters." : reading && clinic.lastReadAt ? "Nothing on its list right now." : undefined} />}
          <p className="clinic-row-actions">
            {clinic.url && <Out href={clinic.url}>Open its list</Out>}
            <Link to={`/watches/new?clinic=${clinic.id}`}>Watch for Trials</Link>
            <button type="button" className="link quiet off" onClick={() => onOffList(clinic, true)}>
              Take off my list
            </button>
          </p>
        </div>
      )}
    </section>
  );
}

/** How many Clinics GuineaPing doesn't read show before "Show more": the nearest few are the ones worth a look. */
const UNREAD_SHOWN = 3;

/** A group of Clinics that GuineaPing doesn't read: the nearest few, and the rest on asking. */
function UnreadGroup({ label, says, clinics, row }: { label: string; says?: string; clinics: Limited<ClinicItem>[]; row: (c: Limited<ClinicItem>) => ReactNode }) {
  const [all, setAll] = useState(false);
  if (!clinics.length) return null;
  return (
    <>
      <h2 className="group-label">{label}</h2>
      <div className="stack">{(all ? clinics : clinics.slice(0, UNREAD_SHOWN)).map(row)}</div>
      {clinics.length > UNREAD_SHOWN && (
        <p className="show-more">
          <button type="button" className="link" onClick={() => setAll(!all)}>
            {all ? "Show fewer" : `Show ${clinics.length - UNREAD_SHOWN} more`}
          </button>
        </p>
      )}
      {says && <p className="muted small">{says}</p>}
    </>
  );
}

function ByClinic({ clinics, onMark, onPush, onOffList }: { clinics: Limited<ClinicItem>[]; onMark: SetAside } & ClinicActions) {
  const read = clinics.filter((c) => c.read);
  const toOpen = clinics.filter((c) => !c.read && c.url);
  const noLink = clinics.filter((c) => !c.read && !c.url);
  const row = (c: Limited<ClinicItem>) => <ClinicRow key={c.id} clinic={c} onMark={onMark} onPush={onPush} onOffList={onOffList} />;
  return (
    <>
      {read.length > 0 && (
        <>
          <h2 className="group-label">Clinics GuineaPing reads</h2>
          {/* Above the rows, so the switches are explained before the first one is met. */}
          <p className="muted small group-says">Turn a Clinic's Push switch on to hear on your Devices when it lists a new Opening. The Push names the Clinic and gives the study's title, pay, dates and stay, so it shows on your lock screen.</p>
          <div className="stack">{read.map(row)}</div>
        </>
      )}
      <UnreadGroup label="Clinics you open yourself" clinics={toOpen} row={row} />
      <UnreadGroup
        label="Clinics with no list to open yet"
        says="GuineaPing has no address for these Clinics' own lists of studies yet. “Watch for Trials” still tells you when a new Trial on ClinicalTrials.gov names one."
        clinics={noLink}
        row={row}
      />
      {!clinics.length && <p className="muted">You have taken every Clinic off your list.</p>}
    </>
  );
}

/** One request that changes something of the Member's: the address it is sent to, and what it says. */
type Step = [path: string, body: object];
/** What was just done, said in the bar that offers to undo it, and the requests that would undo it. */
type Undo = { says: string; steps: Step[] };
/** How long the offer to undo stays. Nothing is lost when it goes: whatever was set aside can still be shown and put back. */
const UNDO_MS = 10_000;

export function ClinicsPage() {
  const [view, setView] = useState<View>(rememberedView);
  const [followUps, setFollowUps] = useState<FollowUpLimit | null>(rememberedFollowUps);
  const [dates, setDates] = useState<DateBoxes>(rememberedDates);
  // The boxes keep whatever the Member types. It is applied only once it makes a timeframe.
  const { frame: starts, unapplied } = timeframeOf(dates.from, dates.to, todayHere());
  const [clinics, setClinics] = useState<ClinicItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [markError, setMarkError] = useState<string | null>(null);
  const [showOff, setShowOff] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showAside, setShowAside] = useState(false);
  const [undo, setUndo] = useState<Undo | null>(null);
  // What a screen reader is told about the last change. The words stay put after the bar has gone.
  const [heard, setHeard] = useState("");
  // The offer waits while the pointer or the keyboard is on it.
  const [held, setHeld] = useState(false);

  useEffect(() => {
    api<ClinicItem[]>("/api/clinics").then(setClinics, (e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!undo || held) return;
    const timer = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [undo, held]);

  const choose = (v: View) => {
    setView(v);
    remember(VIEW_KEY, v);
  };
  const chooseFollowUps = (most: FollowUpLimit | null) => {
    setFollowUps(most);
    remember(FOLLOW_UPS_KEY, most === null ? null : String(most));
  };
  const chooseDates = (boxes: DateBoxes) => {
    setDates(boxes);
    remember(STARTS_KEY, boxes.from || boxes.to ? `${boxes.from}/${boxes.to}` : null);
  };
  /**
   * Sends one change, or several in order, then shows the page as the server now has it, whether
   * or not every step went through. `then` is what to say once it has, and how to undo it.
   */
  const change = async (steps: Step[], then: { heard: string; undo?: Undo }) => {
    setMarkError(null);
    setUndo(null);
    setHeld(false);
    let failed: string | null = null;
    try {
      for (const [path, body] of steps) await api(path, "POST", body);
    } catch (e) {
      failed = (e as Error).message;
    }
    try {
      setClinics(await api<ClinicItem[]>("/api/clinics"));
    } catch (e) {
      failed ??= (e as Error).message;
    }
    if (failed) {
      setMarkError(failed);
      setHeard("");
      return;
    }
    setHeard(then.heard);
    setUndo(then.undo ?? null);
  };
  const setAside: SetAside = (opening, mark) => {
    const step = (to: OpeningMark | null): Step => ["/api/openings/mark", { id: opening.id, mark: to }];
    // Only an Opening that isn't set aside can be set aside, so putting it back undoes either mark exactly.
    if (mark) void change([step(mark)], { heard: `${opening.title}: set aside, ${OPENING_MARK_LABELS[mark]}.`, undo: { says: `Set aside: ${OPENING_MARK_LABELS[mark]}.`, steps: [step(null)] } });
    else void change([step(null)], { heard: `${opening.title}: put back.` });
  };
  const setPush = (clinic: ClinicItem, on: boolean) => void change([["/api/clinics/push", { id: clinic.id, on }]], { heard: "" });
  const setOffList = (clinic: ClinicItem, off: boolean) => {
    const name = `${clinic.name}, ${clinic.place}`;
    const step = (to: boolean): Step => ["/api/clinics/off-list", { id: clinic.id, off: to }];
    // Taking a Clinic off the list turns its Push off for good, so Undo asks for the Push again, after the Clinic is back.
    const back: Step[] = [step(false), ...(clinic.pushNew ? [["/api/clinics/push", { id: clinic.id, on: true }] as Step] : [])];
    if (off) void change([step(true)], { heard: `${name}: taken off your list.`, undo: { says: `${name} taken off your list.`, steps: back } });
    else void change([step(false)], { heard: `${name}: put back on your list.` });
  };
  /** Opens the set-aside Openings at the foot of the list and goes there. */
  const goToAside = () => {
    setShowAside(true);
    requestAnimationFrame(() => {
      const at = document.getElementById(ASIDE_ID);
      at?.scrollIntoView({ block: "start" });
      at?.focus({ preventScroll: true });
    });
  };

  if (error) return <p className="error">{error}</p>;
  if (!clinics)
    return (
      <div className="empty compact">
        <Illustration name="reading" size="sm" />
        <p className="muted">Loading…</p>
      </div>
    );
  const measured = clinics.some((c) => c.miles !== null);
  const mine = clinics.filter((c) => !c.offList);
  const off = clinics.filter((c) => c.offList);
  const lastRead = mine.map((c) => c.lastReadAt).filter((x): x is string => !!x).sort().pop();
  // The Member's limits apply to everything below: the greeting and every view.
  const { clinics: within, heldBack, followUps: byVisits, starts: byStart } = limitedTo(mine, { followUps, starts });
  // The greeting counts what the Member would see: on their list, within their limits, and not set aside.
  const listed = within.flatMap((c) => c.openings).filter((o) => !o.mark);
  const asideCount = within.flatMap((c) => c.openings).length - listed.length;
  // "Today" is the Member's own day, not UTC's, which turns over in the middle of a US evening.
  const today = todayHere();
  const newToday = listed.filter((o) => dayOf(o.firstSeenAt) === today).length;
  // The highest figure in any Clinic's wording, as "Top pay" orders them. The cards keep the Clinic's own words.
  const topPay = Math.max(0, ...listed.map((o) => payAmount(o.pay) ?? 0));
  // A limit counts as set while its boxes hold anything, applied or not: the Member put it there.
  const limitsSet = (followUps !== null ? 1 : 0) + (dates.from || dates.to ? 1 : 0);
  return (
    <>
      <Greeting
        art="lookout"
        title={newToday ? `${newToday} new ${newToday === 1 ? "Opening" : "Openings"} today` : listed.length === 1 ? "1 Opening listed" : `${listed.length} Openings listed`}
        sub={[topPay ? `Top pay right now $${topPay.toLocaleString("en-US")}` : null, lastRead ? `Read ${ago(lastRead)}` : null].filter(Boolean).join(" · ")}
      />
      <WaitingLine />
      <div className="views order" role="group" aria-label="Order and filters">
        {VIEWS.map((v) => (
          <button type="button" key={v.view} className="chip" aria-pressed={view === v.view} onClick={() => choose(v.view)}>
            {v.label}
          </button>
        ))}
        {view !== "clinics" && asideCount > 0 && (
          <button type="button" className="link quiet aside-jump" onClick={goToAside}>
            {asideCount} set aside
          </button>
        )}
        <button type="button" className={limitsSet ? "chip filters-chip set" : "chip filters-chip"} aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>
          {limitsSet ? `Filters · ${limitsSet}` : "Filters"}
        </button>
      </div>
      {filtersOpen && (
        <div className="filters">
          <div className="views limits" role="group" aria-label="Follow-up visits">
            <span className="views-label">Follow-up visits</span>
            {[null, ...FOLLOW_UP_LIMITS].map((most) => (
              <button type="button" key={String(most)} className="chip" aria-pressed={followUps === most} onClick={() => chooseFollowUps(most)}>
                {followUpsLabel(most)}
              </button>
            ))}
          </div>
          <div className="views limits" role="group" aria-label="Starts">
            <span className="views-label">Starts</span>
            <label className="date-limit">
              from
              <input type="date" value={dates.from} onChange={(e) => chooseDates({ ...dates, from: e.target.value })} />
            </label>
            <label className="date-limit">
              to
              <input type="date" value={dates.to} onChange={(e) => chooseDates({ ...dates, to: e.target.value })} />
            </label>
          </div>
        </div>
      )}
      {followUps !== null && (
        <LimitLine
          count={byVisits}
          hides={(n) => `${n === 1 ? "1 Opening" : `${n} Openings`} with ${followUps === 0 ? "follow-up visits" : `more than ${followUps} follow-up visits`} ${n === 1 ? "is" : "are"} hidden.`}
          unsaid={(n) => `${n} of those shown ${n === 1 ? "doesn't" : "don't"} say how many.`}
          onShowAll={() => chooseFollowUps(null)}
        />
      )}
      {unapplied ? (
        <p className="muted small limit-line">
          {UNAPPLIED_SAYS[unapplied]}{" "}
          <button type="button" className="link" onClick={() => chooseDates(EMPTY_BOXES)}>
            Clear them
          </button>
        </p>
      ) : (
        (starts.from || starts.to) && (
          <LimitLine
            count={byStart}
            hides={(n) => `${n === 1 ? "1 Opening that starts" : `${n} Openings that start`} ${outside(starts)} ${n === 1 ? "is" : "are"} hidden.`}
            unsaid={(n) => `${n} of those shown ${n === 1 ? "gives" : "give"} no start date.`}
            onShowAll={() => chooseDates(EMPTY_BOXES)}
          />
        )
      )}
      {!measured && (view === "nearest" || view === "clinics") && (
        <p className="muted small">
          <Link to="/profile">Add your ZIP code</Link> to see the nearest first. Until then Clinics are in name order.
        </p>
      )}
      {markError && (
        <p className="error" role="alert">
          {markError}
        </p>
      )}
      {view === "clinics" ? (
        <ByClinic clinics={within} onMark={setAside} onPush={setPush} onOffList={setOffList} />
      ) : (
        <AllOpenings clinics={within} by={view} onMark={setAside} empty={heldBack ? "Every Opening is hidden by your filters." : "No Clinic's list has been read yet."} aside={{ shown: showAside, show: setShowAside }} />
      )}
      {off.length > 0 && (
        <p className="muted small aside-count">
          {off.length === 1 ? "1 Clinic" : `${off.length} Clinics`} taken off your list.{" "}
          <button type="button" className="link" onClick={() => setShowOff(!showOff)}>
            {showOff ? "Hide" : "Show"}
          </button>
        </p>
      )}
      {showOff && off.length > 0 && (
        <ul className="off-list">
          {off.map((c) => (
            <li key={c.id}>
              <span>
                {c.name} <span className="muted">· {c.place}</span>
              </span>
              <button type="button" className="link" onClick={() => setOffList(c, false)}>
                Put back
              </button>
            </li>
          ))}
        </ul>
      )}
      <TipJar lead="Did an Opening here work out?" />
      <details className="about">
        <summary>How this page works</summary>
        <p>Research clinics that pay healthy volunteers. What each one says about pay, dates and stays is in its own words; open it at the Clinic for the details.</p>
        <p>The chips at the top choose the order:</p>
        <ul>
          {VIEWS.map((v) => (
            <li key={v.view}>
              "{v.label}" {v.says}
            </li>
          ))}
        </ul>
        <p>GuineaPing reads only some Clinics' lists, once an hour. A list can change sooner than that, so check the Clinic's own page before you plan around it. The others are under "By Clinic": "Clinics you open yourself" link to their own lists, and "Clinics with no list to open yet" are those GuineaPing has no address for.</p>
        <p>
          Under "By Clinic", the Push switch beside a Clinic sends a Push to your Devices when its list shows a new Opening, or new dates or a new group for one it had. That Push names the Clinic and gives the study's
          title, pay, dates and stay.
        </p>
        <p>
          Set an Opening aside when it isn't one you'd take. "Not this time" is for a reason that will change, such as the dates: the Opening shows again if the Clinic lists the study again. "Not for me" is for a reason
          that won't: that study stays set aside at that Clinic, later groups too. Only you see what you set aside. "Undo" shows for a few seconds after you set one aside, and after that you can always show what you
          set aside and put it back.
        </p>
        <p>
          "Filters" holds the limits you can put on what you see. A limit that is set says, under the chips, how many Openings it hides, with "Show all" beside it, so nothing is hidden without your knowing. Each is
          kept on this phone or computer, and a Push about a new Opening is sent whatever you choose there.
        </p>
        <p>
          "Follow-up visits" shows only Openings that ask for no more of them than you choose. It counts outpatient, return and follow-up visits, not screening visits or phone calls. GuineaPing reads the number from the
          Clinic's own words and takes the lowest it could mean, so check the Clinic's page before you count on it. An Opening that doesn't say how many is always shown.
        </p>
        <p>
          "Starts" shows only Openings that start between the two dates you give. Leave either one empty to leave that side open. An Opening passes by its first date, however long it then runs. GuineaPing reads that
          date from the Clinic's own words, so check the Clinic's page before you count on it. An Opening that gives no date, or one GuineaPing can't be sure of, is always shown. The dates are kept until the last one
          has passed.
        </p>
        <p>
          Under "By Clinic", open a Clinic to find "Take off my list". It removes the Clinic from this page for you alone, for instance one too far to travel to. Its Openings leave every list, and your Push for it is
          turned off. Clinics you took off are counted at the foot of the page, where you can put them back.
        </p>
        <p>"Watch for Trials" starts a Watch that sends an Alert when a new Trial on ClinicalTrials.gov names that Clinic. It works for every Clinic, because it never visits the Clinic's site.</p>
      </details>
      {/* Always on the page, so a screen reader hears it when its words change. */}
      <p className="visually-hidden" role="status">
        {heard}
      </p>
      {undo && (
        <div className="undo-bar" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span>{undo.says}</span>
          <button type="button" onClick={() => void change(undo.steps, { heard: "Undone." })}>
            Undo
          </button>
        </div>
      )}
    </>
  );
}
