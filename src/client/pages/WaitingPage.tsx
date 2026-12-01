import "./waiting.css";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { ClinicItem } from "../../shared/api";
import { isDay, sayDay, todayHere } from "../../shared/days";
import { timeframeOf } from "../../shared/openings";
import { DEFAULT_WAIT_DAYS, MAX_LABEL_CHARS, MAX_WAIT_DAYS, type PastStudy } from "../../shared/waiting";
import { api } from "../api";
import { setCached, useData } from "../cache";
import { failureReason } from "../changes";
import { TipJar } from "../components/TipJar";
import { Async, Empty, Field, Sheet, TopBar, useToast } from "../kit";
import { STARTS_KEY, remember, rememberedDates } from "../limits";
import { useScreen } from "../router";
import {
  CAVEAT,
  CROSSED_SAYS,
  EXPLAINER,
  addedSays,
  changedSays,
  countStarts,
  daysLeftSays,
  encodeBoxes,
  fieldOfStudyProblem,
  nameOf,
  newestEnded,
  periodSays,
  removedSays,
  sayDayShort,
  startsButton,
  startsNow,
  startsReplaces,
  startsState,
  startsStays,
  studyBody,
  studyFacts,
  studyFormFrom,
  studyWhere,
  waitingUntil,
  withFirstDay,
  withoutFirstDay,
  wouldEndOn,
  type StudyField,
  type StudyForm,
} from "./waitingView";

const LIST = "/api/past-studies";
const rowId = (id: string) => `wa-study-${id}`;
const ADD_ID = "wa-add";
const STARTS_ID = "wa-starts";

/** The Waiting period: what the Member's Past studies add up to, and where they are written down. Only they see it. */
export function WaitingPage() {
  useScreen("Waiting period");
  const studies = useData<PastStudy[]>(LIST);
  return (
    <div className="screen wa">
      <TopBar title="Waiting period" back={{ to: "/settings", label: "You" }} />
      <Async state={studies} what="your past studies" rows={3}>
        {(list) => <Waiting studies={list} />}
      </Async>
    </div>
  );
}

type Sheeted = { kind: "add" } | { kind: "edit"; id: string };

function Waiting({ studies }: { studies: PastStudy[] }) {
  const { say } = useToast();
  const today = todayHere();
  const [sheet, setSheet] = useState<Sheeted | null>(null);
  const sorted = useMemo(() => newestEnded(studies), [studies]);
  const until = waitingUntil(studies, today);
  const editing = sheet?.kind === "edit" ? studies.find((s) => s.id === sheet.id) ?? null : null;

  // Focus goes to the row that was added or changed once the sheet has closed and given focus back, and after a removal to "Add a past study", since the row has gone.
  const focusNext = useRef<string | null>(null);
  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    requestAnimationFrame(() => (document.getElementById(id) ?? document.getElementById(ADD_ID))?.focus());
  });

  /** Writes the list through to the cache, so the Openings home, an Opening page and an Alert's Points to check see it at once. */
  const write = (next: PastStudy[]) => setCached<PastStudy[]>(LIST, () => next);

  const saved = (study: PastStudy, adding: boolean) => {
    const next = adding ? [...studies, study] : studies.map((s) => (s.id === study.id ? study : s));
    write(next);
    focusNext.current = rowId(study.id);
    setSheet(null);
    const now = waitingUntil(next, today);
    say(adding ? addedSays(study.label, now) : changedSays(study.label, now));
  };
  const removed = (study: PastStudy) => {
    const next = studies.filter((s) => s.id !== study.id);
    write(next);
    focusNext.current = ADD_ID;
    setSheet(null);
    say(removedSays(study.label, waitingUntil(next, today)));
  };

  return (
    <>
      <p className="wa-period">{periodSays(until)}</p>
      {until && <p className="wa-left">{daysLeftSays(until, today)}</p>}
      <p className="wa-says">{EXPLAINER}</p>
      {studies.length > 0 && <p className="wa-says">{CAVEAT}</p>}

      <button type="button" id={ADD_ID} className="btn block wa-add" aria-haspopup="dialog" onClick={() => setSheet({ kind: "add" })}>
        Add a past study
      </button>
      {until && <Starts day={until} today={today} />}

      {sorted.length === 0 ? (
        <Empty title="No past studies">Add a study you took part in to see when its waiting period ends.</Empty>
      ) : (
        <div className="wa-rows">
          {sorted.map((s) => (
            <button key={s.id} type="button" id={rowId(s.id)} className="wa-row" aria-haspopup="dialog" onClick={() => setSheet({ kind: "edit", id: s.id })}>
              <span className="wa-row-text">
                <span className="wa-row-name">{nameOf(s.label)}</span>
                <span className="wa-row-line">{studyFacts(s)}</span>
                <span className="wa-row-line">{studyWhere(s, today)}</span>
              </span>
              <span className="wa-chevron" aria-hidden="true">
                ›
              </span>
            </button>
          ))}
        </div>
      )}
      {studies.length > 0 && (
        <div className="wa-tips">
          <TipJar lead="Did GuineaPing help you find a study?" />
        </div>
      )}

      {sheet?.kind === "add" && <StudySheet key="add" study={null} onClose={() => setSheet(null)} onSaved={(s) => saved(s, true)} onRemoved={removed} />}
      {editing && <StudySheet key={editing.id} study={editing} onClose={() => setSheet(null)} onSaved={(s) => saved(s, false)} onRemoved={removed} />}
    </>
  );
}

/** The form in a sheet, to add a study or to change or remove one. It closes when the change is made. */
function StudySheet({ study, onClose, onSaved, onRemoved }: { study: PastStudy | null; onClose: () => void; onSaved: (study: PastStudy) => void; onRemoved: (study: PastStudy) => void }) {
  const [form, setForm] = useState<StudyForm>(() => studyFormFrom(study));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ field: StudyField | null; text: string } | null>(null);
  const refs = useRef<Partial<Record<StudyField, HTMLElement | null>>>({});
  const reg = (k: StudyField) => (el: HTMLElement | null) => {
    refs.current[k] = el;
  };
  const set = (k: keyof StudyForm, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setProblem((p) => (p?.field === k ? null : p));
  };
  const errorOf = (k: StudyField) => (problem?.field === k ? problem.text : undefined);
  useEffect(() => {
    if (problem?.field) refs.current[problem.field]?.focus();
  }, [problem]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!isDay(form.endedOn)) {
      setProblem({ field: "endedOn", text: "Enter the day the study ended." });
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      const body = studyBody(form);
      const answer = study ? await api<PastStudy>(`${LIST}/${study.id}`, "PUT", body) : await api<PastStudy>(LIST, "POST", body);
      onSaved(answer);
    } catch (err) {
      setProblem({ field: fieldOfStudyProblem(err instanceof Error ? err.message : ""), text: failureReason(err) });
      setBusy(false);
    }
  };
  const remove = async () => {
    if (busy || !study) return;
    if (!confirm("Remove this past study? Its waiting period goes with it.")) return;
    setBusy(true);
    setProblem(null);
    try {
      await api(`${LIST}/${study.id}`, "DELETE");
      onRemoved(study);
    } catch (err) {
      setProblem({ field: null, text: failureReason(err) });
      setBusy(false);
    }
  };

  const ends = wouldEndOn(form);
  const was = studyFormFrom(study);
  const differs = (Object.keys(was) as (keyof StudyForm)[]).some((k) => form[k] !== was[k]);
  // Escape, the scrim and Cancel alike ask before throwing away what was typed.
  const leave = () => {
    if (!busy && differs && !confirm("Discard what you typed?")) return;
    onClose();
  };
  return (
    <Sheet
      title={study ? "Change this study" : "Add a past study"}
      closeLabel="Cancel"
      onClose={leave}
      footer={
        <>
          {problem && !problem.field && (
            <p className="wa-sheet-error" role="alert">
              {problem.text}
            </p>
          )}
          {study && (
            <button type="button" className="btn quiet" aria-busy={busy} onClick={remove}>
              Remove {study.label || "this study"}
            </button>
          )}
          <button type="submit" form="wa-form" className="btn" aria-busy={busy}>
            {busy ? "Saving…" : study ? "Save changes" : "Add"}
          </button>
        </>
      }
    >
      <form id="wa-form" onSubmit={submit} noValidate>
        <Field label="What you call it" optional>
          {(p) => <input {...p} value={form.label} onChange={(e) => set("label", e.target.value)} maxLength={MAX_LABEL_CHARS} placeholder="Celerion, October" />}
        </Field>
        <Field label="Day the study ended" error={errorOf("endedOn")}>
          {(p) => <input {...p} ref={reg("endedOn")} type="date" value={form.endedOn} onChange={(e) => set("endedOn", e.target.value)} />}
        </Field>
        <Field label="Day of your last dose" optional error={errorOf("lastDoseOn")}>
          {(p) => <input {...p} ref={reg("lastDoseOn")} type="date" value={form.lastDoseOn} onChange={(e) => set("lastDoseOn", e.target.value)} />}
        </Field>
        <Field
          label="Days to wait"
          hint={`The study ended on your last visit or check-out. Clinics count from that day; a study's own rules often count from your last dose. GuineaPing uses whichever is later. Change the ${DEFAULT_WAIT_DAYS} days if your clinic or the next study says another number (up to ${MAX_WAIT_DAYS}).`}
          error={errorOf("waitDays")}
        >
          {(p) => <input {...p} ref={reg("waitDays")} value={form.waitDays} onChange={(e) => set("waitDays", e.target.value)} inputMode="numeric" maxLength={3} />}
        </Field>
        {ends && <p className="wa-preview">That wait would end on {sayDay(ends)}.</p>}
      </form>
    </Sheet>
  );
}

/**
 * The one control that touches the Openings: it sets the first day of the Starts limit the Filters sheet
 * uses to the day the wait ends, and says what that did. A press, never automatic. The same button
 * clears it again, so focus stays where it is.
 */
function Starts({ day, today }: { day: string; today: string }) {
  const { say } = useToast();
  const clinics = useData<ClinicItem[]>("/api/clinics").data;
  const [boxes, setBoxes] = useState(() => rememberedDates(today));
  const state = startsState(boxes, day, today);
  const short = sayDayShort(day, today);

  const countFor = (b: typeof boxes) => (clinics ? countStarts(clinics, timeframeOf(b.from, b.to, today).frame) : null);
  const choose = (next: typeof boxes) => {
    remember(STARTS_KEY, encodeBoxes(next));
    setBoxes(next);
  };
  const replaces = startsReplaces(boxes, day);
  const press = () => {
    const prev = boxes;
    const next = withFirstDay(boxes, day);
    choose(next);
    say(startsState(next, day, today) === "crossed" ? `The first day is set to ${short}. ${CROSSED_SAYS}` : startsNow(day, today, countFor(next)), { undo: () => choose(prev), focusBack: () => document.getElementById(STARTS_ID) });
  };
  const clear = () => {
    choose(withoutFirstDay(boxes));
    say(`Openings no longer need to start on or after ${short}.`);
  };

  return (
    <div className="wa-starts">
      {state === "on" && <p className="wa-starts-says">{startsStays(day, today, countFor(boxes))}</p>}
      {state === "crossed" && <p className="wa-starts-says">{`The first day is set to ${short}. ${CROSSED_SAYS}`}</p>}
      <button type="button" id={STARTS_ID} className="btn quiet" onClick={state === "off" ? press : clear}>
        {state === "off" ? startsButton(day, today, replaces) : "Clear that limit"}
      </button>
    </div>
  );
}
