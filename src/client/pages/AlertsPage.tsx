import { useRef, useState } from "react";
import type { AlertListItem, NoteItem, Watch } from "../../shared/api";
import { ago, api } from "../api";
import { useData, setCached } from "../cache";
import { failureReason } from "../changes";
import { TrialRow } from "../components/TrialRow";
import { TrialsTabs } from "../components/TrialsTabs";
import { Async, ChecksFoot, Chip, Empty, StatusLine, TopBar, useChecks, useToast } from "../kit";
import { Link, navigate, useLocation, useScreen, withQuery } from "../router";
import { alertsChanged } from "../unread";
import {
  ALERTS_URL,
  listIsCut,
  PAGE,
  alertLinkId,
  arrange,
  canOrderNearest,
  emptySays,
  focusAfterNote,
  inView,
  markCounts,
  noteOkId,
  nothingSays,
  okName,
  showFrom,
  showingSays,
  sourceSays,
  withNoteRead,
  type Show,
} from "./alertsView";
import "./alerts.css";
import { updateSays } from "./alertSays";

/** Gives focus to an element that may not be drawn yet, for a few frames. */
function focusSoon(id: string, tries = 10) {
  const el = document.getElementById(id);
  if (el) el.focus();
  else if (tries > 0) requestAnimationFrame(() => focusSoon(id, tries - 1));
}

const focusTitle = () => document.querySelector<HTMLElement>("main h1")?.focus();

/** The Alert list: every Alert and note, newest first. Under Trials, beside Watches. */
export function AlertsPage() {
  useScreen("Alerts");
  const state = useData<AlertListItem[]>(ALERTS_URL);
  return (
    <div className="screen">
      <TopBar title="Trials" large />
      <TrialsTabs />
      <Async state={state} what="your Alerts" rows={4}>
        {(items) => <AlertList items={items} />}
      </Async>
    </div>
  );
}

function AlertList({ items }: { items: AlertListItem[] }) {
  const { query } = useLocation();
  const { status } = useChecks();
  const { say } = useToast();
  const show = showFrom(query.get("show"));
  const near = query.get("near") === "1";
  const shown = Math.max(PAGE, Number(query.get("n")) || PAGE);
  // What a screen reader is told after the Member picks a view; a space on alternate times so the same words are heard again.
  const [heard, setHeard] = useState("");
  const tick = useRef(0);
  const hear = (words: string) => setHeard(`${words}${++tick.current % 2 ? "" : " "}`);
  const [pending, setPending] = useState<string | null>(null);

  const counts = markCounts(items);
  const view = inView(items, show);
  const ordered = arrange(view, near);
  const rows = ordered.slice(0, shown);
  const marked = counts.interested > 0 || counts.not_for_me > 0;

  const pick = (next: Show) => {
    if (next === show) return;
    navigate(withQuery({ show: next === "all" ? null : next, n: null }), { replace: true });
    hear(showingSays(next, inView(items, next)));
    // With no marks, "All" is not drawn again: focus goes to a chip that stays, else to the title.
    if (next === "all" && !marked) requestAnimationFrame(() => (document.querySelector<HTMLElement>(".al-chips button") ?? document.querySelector<HTMLElement>("main h1"))?.focus());
  };
  const toggleNear = () => {
    navigate(withQuery({ near: near ? null : "1", n: null }), { replace: true });
    hear(near ? "Newest first." : "Nearest first.");
  };
  const more = () => {
    const firstNew = ordered.slice(shown).find((i) => i.kind === "alert" || !i.read);
    navigate(withQuery({ n: String(shown + PAGE) }), { replace: true });
    if (firstNew) focusSoon(firstNew.kind === "alert" ? alertLinkId(firstNew.id) : noteOkId(firstNew.id));
  };

  const answer = async (note: NoteItem) => {
    if (pending) return;
    const to = focusAfterNote(rows, note.id);
    setPending(note.id);
    try {
      await api(`/api/notes/${note.id}/read`, "POST");
    } catch (e) {
      say(`Couldn't mark that note as read. ${failureReason(e)}`);
      return;
    } finally {
      setPending(null);
    }
    // Focus moves on before the OK that has it goes away.
    const next = to ? document.getElementById(to) : null;
    if (next) next.focus();
    else focusTitle();
    setCached<AlertListItem[]>(ALERTS_URL, (old) => withNoteRead(old, note.id));
    alertsChanged();
    say("Note marked as read.");
  };

  if (items.length === 0) {
    return (
      <>
        <NoAlerts />
        <ChecksFoot status={status} />
      </>
    );
  }

  return (
    <>
      {(marked || show !== "all" || canOrderNearest(view)) && (
        <div className="chips al-chips" role="group" aria-label="Show">
          {(marked || show !== "all") && (
            <>
              <Chip pressed={show === "all"} onClick={() => pick("all")}>
                All
              </Chip>
              {(marked || show === "interested") && (
                <Chip pressed={show === "interested"} onClick={() => pick("interested")}>
                  {`Interested (${counts.interested})`}
                </Chip>
              )}
              {(marked || show === "not_for_me") && (
                <Chip pressed={show === "not_for_me"} onClick={() => pick("not_for_me")}>
                  {`Not for me (${counts.not_for_me})`}
                </Chip>
              )}
            </>
          )}
          {canOrderNearest(view) && (
            <Chip pressed={near} onClick={toggleNear}>
              Nearest first
            </Chip>
          )}
        </div>
      )}
      <p className="visually-hidden" role="status">
        {heard}
      </p>
      {show === "not_for_me" && <StatusLine>Alerts you marked Not for me. They get no Updates.</StatusLine>}
      {rows.length === 0 ? (
        <p className="muted al-nothing">{nothingSays(show)}</p>
      ) : (
        <ul className="rows al-list">
          {rows.map((item) =>
            item.kind === "note" ? (
              <li key={item.id} className={item.read ? "al-note read" : "al-note"}>
                <span className="al-note-text">{item.message}</span>
                {!item.read && (
                  <button type="button" id={noteOkId(item.id)} className="btn quiet" aria-label={okName(item.message)} aria-busy={pending === item.id} onClick={() => void answer(item)}>
                    OK
                  </button>
                )}
              </li>
            ) : (
              <li key={item.id}>
                <TrialRow
                  id={alertLinkId(item.id)}
                  to={`/alerts/${item.id}`}
                  trial={item.trial}
                  unread={!item.read}
                  lead={item.update ? updateSays(item.update, ago(item.update.at)) : undefined}
                  foot={
                    <>
                      {[sourceSays(item), ago(item.createdAt)].filter(Boolean).join(" · ")}
                      {item.mark === "interested" && <span className="al-tag">Interested</span>}
                    </>
                  }
                />
              </li>
            ),
          )}
        </ul>
      )}
      {ordered.length > shown && (
        <button type="button" className="btn quiet al-more" onClick={more}>
          Show {Math.min(PAGE, ordered.length - shown)} more
        </button>
      )}
      {listIsCut(items) && <p className="muted al-cap">Showing your 200 newest.</p>}
      <ChecksFoot status={status} />
    </>
  );
}

/** No Alerts at all: what to expect, how many Watches the Member follows, and the way to them. */
function NoAlerts() {
  const { status } = useChecks();
  const watches = useData<Watch[]>("/api/watches");
  const followed = watches.data ? watches.data.filter((w) => w.following).length : null;
  const checked = status === null ? undefined : status.lastCheckedAt ? ago(status.lastCheckedAt) : null;
  return (
    <Empty
      art="alertBell"
      title="No Alerts yet"
      action={
        followed === 0 ? (
          <Link to="/watches/new" className="btn">
            Make a Watch
          </Link>
        ) : (
          <Link to="/watches" className="btn">
            See your Watches
          </Link>
        )
      }
    >
      <p>An Alert appears here when a Watch you follow finds a new Trial.</p>
      <p>{emptySays(followed, checked)}</p>
    </Empty>
  );
}
