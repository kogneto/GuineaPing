import { useEffect, useRef, useState, type FormEvent } from "react";
import { MARKS, MAX_NOTE_CHARS, type AlertItem, type AlertListItem, type Mark } from "../../shared/api";
import { MARK_LABELS, criteriaSections, type CriteriaSection } from "../../shared/plain";
import { ago, api } from "../api";
import { setCached, useData } from "../cache";
import { failureReason } from "../changes";
import { TrialClinics } from "../components/TrialCard";
import { PointsToCheck } from "../components/PointsToCheck";
import { Out } from "../components/Out";
import { ActionBar, Async, Disclosure, Empty, Field, StatusLine, TopBar, changeByPointer, useToast } from "../kit";
import { goBack, Link, useLeaveGuard, useScreen } from "../router";
import { alertsChanged } from "../unread";
import "./alert.css";
import { factsSays, foundBySays, markAfter, markFailedSays, markSays, nearestSays, noteChanged, noteFailedSays, noteSavedSays, sendFailedSays, sentSays, undoneSays, updateSays, withAlertChange } from "./alertSays";

const LIST_URL = "/api/alerts";

export function AlertPage({ id }: { id: string }) {
  return <AlertScreen key={id} id={id} />;
}

function AlertScreen({ id }: { id: string }) {
  const url = `/api/alerts/${id}`;
  const loaded = useData<AlertItem>(url);
  const alert = loaded.data;
  // An Alert that is not the Member's, or is not there, answers 404: that is a page of its own, not a failure to load.
  const missing = !alert && loaded.error?.status === 404;
  useScreen(alert ? alert.trial.title : missing ? "Alert" : null);

  // Opening an Alert marks it read, once per visit. A copy that says read is left alone until a fresh one says otherwise (an Update turns it unread).
  const posted = useRef(false);
  const unread = alert ? !alert.read : false;
  useEffect(() => {
    if (!unread || posted.current) return;
    posted.current = true;
    api(`${url}/read`, "POST").then(
      () => {
        setCached<AlertItem>(url, (old) => old && { ...old, read: true });
        setCached<AlertListItem[]>(LIST_URL, (old) => old && old.map((i) => (i.kind === "alert" && i.id === id ? { ...i, read: true } : i)));
        alertsChanged();
      },
      () => {},
    );
  }, [unread, url, id]);

  const state = {
    data: alert ? { alert } : missing ? { alert: null } : null,
    error: missing ? null : loaded.error,
    loading: loaded.loading,
    reload: loaded.reload,
  };

  return (
    <div className="screen">
      {!state.data?.alert && <TopBar title="Alert" titleHidden={missing} back={{ to: "/alerts", label: "Alerts" }} />}
      <Async state={state} what="the Alert" rows={4}>
        {(data) =>
          data.alert ? (
            <AlertBody alert={data.alert} />
          ) : (
            <Empty title="No such Alert" action={<Link to="/alerts" className="btn">See Alerts</Link>}>
              <p>It may have been sent to another Member, or it may not exist.</p>
            </Empty>
          )
        }
      </Async>
    </div>
  );
}

/** What a change to this Alert writes through to: its own cached copy and the same Alert in the cached list. Then the tab's count is read again. */
function writeThrough(reply: AlertItem) {
  setCached<AlertItem>(`/api/alerts/${reply.id}`, () => reply);
  setCached<AlertListItem[]>(LIST_URL, (old) => withAlertChange(old, reply));
  alertsChanged();
}

const SECTION_TITLES: Record<CriteriaSection["kind"], string> = {
  include: "You may be able to join if",
  exclude: "You can't join if",
  other: "What the study asks for",
};

function AlertBody({ alert }: { alert: AlertItem }) {
  const t = alert.trial;
  const nearest = nearestSays(t);
  const sections = t.eligibility?.criteria ? criteriaSections(t.eligibility.criteria) : [];
  return (
    <>
      <header className="topbar">
        <div className="topbar-row">
          <button type="button" className="topbar-back" aria-label="Back to Alerts" onClick={() => goBack("/alerts")}>
            <span aria-hidden="true">‹</span> Alerts
          </button>
        </div>
      </header>

      <h1 tabIndex={-1} className="ap-title">
        {t.title}
      </h1>
      {alert.update && <StatusLine tone="warn">{updateSays(alert.update, ago(alert.update.at))}</StatusLine>}
      <p className="ap-facts">{factsSays(t)}</p>
      {nearest && <p className="ap-nearest">{nearest}</p>}
      <div className="ap-clinics">
        <TrialClinics trial={t} />
      </div>
      <p className="ap-found">{foundBySays(alert, t)}</p>

      {t.eligibility?.criteria && <PointsToCheck text={t.eligibility.criteria} />}

      <div className="ap-rows">
        {(t.summary || t.sponsor) && (
          <Disclosure title="What the study says about itself">
            {t.summary && <p className="ap-text">{t.summary}</p>}
            {t.sponsor && <p className="ap-small">Run by {t.sponsor}</p>}
          </Disclosure>
        )}
        {t.locations.length > 0 && (
          <Disclosure title="Where" says={t.locations.length === 1 ? "1 site" : `${t.locations.length} sites`}>
            <ul className="ap-list">
              {t.locations.map((site, i) => (
                <li key={i}>{site}</li>
              ))}
            </ul>
          </Disclosure>
        )}
        {t.conditions.length > 0 && (
          <Disclosure title="Conditions">
            <p className="ap-text">{t.conditions.join(", ")}</p>
          </Disclosure>
        )}
        {sections.length > 0 && (
          <Disclosure title="Entry criteria">
            <p className="ap-small">
              In the study's own words, from <Out href={t.url}>its listing</Out>. Only the study team can say whether you qualify.
            </p>
            {sections.map((s, i) => (
              <div key={i}>
                <p className="ap-h3">{SECTION_TITLES[s.kind]}</p>
                <ul className="ap-list">
                  {s.items.map((item, j) => (
                    <li key={j}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </Disclosure>
        )}
        <NoteRow alert={alert} />
        <SendRow alert={alert} />
      </div>

      <p className="ap-foot">The study team decides who can join. Use the contacts on the listing to ask, and talk to your own doctor first if you have any health concerns.</p>

      <MarkBar alert={alert} />
    </>
  );
}

// ---- The action bar: the two marks and the way out ----

const NOT_FOR_ME_ID = "ap-not-for-me";

function MarkBar({ alert }: { alert: AlertItem }) {
  const { say } = useToast();
  const [working, setWorking] = useState(false);
  // A request in flight is not a reason to disable the button just pressed (it would lose focus): a second press waits for the first to land.
  const running = useRef(false);

  const press = async (mark: Mark) => {
    if (running.current) return;
    running.current = true;
    setWorking(true);
    const byPointer = changeByPointer();
    const was = alert.mark;
    const next = markAfter(was, mark);
    const url = `/api/alerts/${alert.id}`;
    try {
      writeThrough(await api<AlertItem>(url, "PUT", { mark: next }));
      const undo =
        next === "not_for_me"
          ? async () => {
              writeThrough(await api<AlertItem>(url, "PUT", { mark: was }));
              say(undoneSays(was));
            }
          : undefined;
      say(markSays(mark, next !== null, was), { undo, byPointer, focusBack: () => document.getElementById(NOT_FOR_ME_ID) });
    } catch (e) {
      say(markFailedSays(mark, next !== null, failureReason(e)), { byPointer });
    } finally {
      running.current = false;
      setWorking(false);
    }
  };

  return (
    <ActionBar>
      {MARKS.map((m) => (
        <button key={m} type="button" id={m === "not_for_me" ? NOT_FOR_ME_ID : undefined} className="btn quiet ap-mark" aria-pressed={alert.mark === m} aria-busy={working || undefined} onClick={() => void press(m)}>
          {MARK_LABELS[m]}
        </button>
      ))}
      <a className="btn ap-open" href={alert.trial.url} target="_blank" rel="noreferrer" aria-label={`Open ${alert.trial.nctId} on ClinicalTrials.gov, opens in a new tab`}>
        ClinicalTrials.gov <span aria-hidden="true">↗</span>
      </a>
    </ActionBar>
  );
}

// ---- Your note ----

function NoteRow({ alert }: { alert: AlertItem }) {
  const { say } = useToast();
  // null: the Member has not typed; the field shows the saved note, so a fresher copy of the Alert shows through.
  const [draft, setDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const [startsOpen] = useState(!!alert.note);
  const text = draft ?? alert.note;
  const unsaved = draft !== null && noteChanged(draft, alert.note);
  const [problem, setProblem] = useState<string | null>(null);
  useLeaveGuard(unsaved);

  const save = async () => {
    if (busy) return;
    const byPointer = changeByPointer();
    setBusy(true);
    try {
      const reply = await api<AlertItem>(`/api/alerts/${alert.id}`, "PUT", { note: text });
      writeThrough(reply);
      setDraft(null);
      setProblem(null);
      say(noteSavedSays(reply.note), { byPointer });
      // "Save note" goes now that nothing is unsaved: focus stays in the row.
      field.current?.focus();
    } catch (e) {
      const words = noteFailedSays(failureReason(e));
      setProblem(words);
      say(words, { byPointer });
      field.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Disclosure title="Your note" says={unsaved ? "Not saved" : undefined} defaultOpen={startsOpen}>
      <Field
        label="Note"
        error={problem}
        hint={
          <>
            Only you see this.
            <span className="ap-count">
              {text.length} of {MAX_NOTE_CHARS}
            </span>
          </>
        }
      >
        {(p) => <textarea {...p} ref={field} value={text} maxLength={MAX_NOTE_CHARS} rows={3} onChange={(e) => {
          setDraft(e.target.value);
          setProblem(null);
        }} />}
      </Field>
      {unsaved && (
        <button type="button" className="btn" aria-busy={busy || undefined} onClick={() => void save()}>
          Save note
        </button>
      )}
    </Disclosure>
  );
}

// ---- Send to a Member ----

function SendRow({ alert }: { alert: AlertItem }) {
  const { say } = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !email.trim()) return;
    const byPointer = changeByPointer();
    setBusy(true);
    try {
      await api(`/api/alerts/${alert.id}/send`, "POST", { email });
      say(sentSays(email), { byPointer });
      setEmail("");
      setProblem(null);
      // "Send" is off again with the field empty: focus goes to the field, not to the body.
      field.current?.focus();
    } catch (err) {
      const words = sendFailedSays(failureReason(err));
      setProblem(words);
      say(words, { byPointer });
      field.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Disclosure title="Send to a Member">
      <form onSubmit={(e) => void send(e)}>
        <Field label="Send to another Member" error={problem} hint={alert.viaPrivateWatch ? "This came from your Private watch. Sending shares the trial, not the Watch." : undefined}>
          {(p) => <input {...p} ref={field} type="email" value={email} placeholder="their email address" autoComplete="off" onChange={(e) => {
          setEmail(e.target.value);
          setProblem(null);
        }} />}
        </Field>
        <button type="submit" className="btn quiet" disabled={!email.trim()} aria-busy={busy || undefined}>
          Send
        </button>
      </form>
    </Disclosure>
  );
}
