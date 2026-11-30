import "./profile.css";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DISTANCES, type Profile, type Sex } from "../../shared/api";
import { todayHere } from "../../shared/days";
import type { PastStudy } from "../../shared/waiting";
import { api } from "../api";
import { dropCached, setCached, useData } from "../cache";
import { failureReason } from "../changes";
import { ActionBar, Async, Field, RowLink, TopBar, useToast } from "../kit";
import { useLeaveGuard, useScreen } from "../router";
import { bodyFrom, fieldOfProblem, formFrom, isChanged, type ProfileField, type ProfileForm as Form } from "./profileView";
import { rowState } from "./waitingView";

/** The Member's Profile: a few facts about them, which only they see. */
export function ProfilePage() {
  useScreen("Profile");
  const profile = useData<Profile>("/api/profile");
  return (
    <div className="screen pf">
      <TopBar title="Profile" back={{ to: "/settings", label: "You" }} />
      <Async state={profile} what="your Profile" rows={4}>
        {(p) => <ProfileForm initial={p} />}
      </Async>
    </div>
  );
}

/** Puts focus on the screen's h1 when the control that had it has just gone (the bar after a save), so it never falls to the body. */
function focusTitleIfLost() {
  requestAnimationFrame(() => {
    const at = document.activeElement;
    if (at && at !== document.body && at.isConnected) return;
    document.querySelector<HTMLElement>("main h1, h1")?.focus({ preventScroll: true });
  });
}

/**
 * The form. It is filled in once, from the Profile as it was when the screen opened: the cached Profile
 * changing under it (the refresh on arrival, or the answer to its own save) never overwrites what is typed.
 */
function ProfileForm({ initial }: { initial: Profile }) {
  const { say } = useToast();
  const studies = useData<PastStudy[]>("/api/past-studies");
  const [was, setWas] = useState<Form>(() => formFrom(initial));
  const [form, setForm] = useState<Form>(was);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ field: ProfileField | null; text: string } | null>(null);
  const refs = useRef<Partial<Record<ProfileField, HTMLElement | null>>>({});
  const reg = (k: ProfileField) => (el: HTMLElement | null) => {
    refs.current[k] = el;
  };

  const dirty = isChanged(form, was);
  useLeaveGuard(dirty);
  // A problem belongs to the changes that were sent: with nothing changed there is nothing to show it against.
  const shown = dirty ? problem : null;
  const set = <K extends ProfileField>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setProblem((p) => (p?.field === k ? null : p));
  };
  const errorOf = (k: ProfileField) => (shown?.field === k ? shown.text : undefined);

  // The field the server named takes focus once its problem is on the page.
  useEffect(() => {
    if (problem?.field) refs.current[problem.field]?.focus();
  }, [problem]);

  const save = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy || !dirty) return;
    setBusy(true);
    setProblem(null);
    const sent = form;
    try {
      const saved = await api<Profile>("/api/profile", "PUT", bodyFrom(sent));
      setCached<Profile>("/api/profile", () => saved);
      // Distances come from the ZIP code.
      dropCached("/api/clinics");
      dropCached("/api/kept");
      setWas(sent);
      say("Profile saved.");
      focusTitleIfLost();
    } catch (err) {
      setProblem({ field: fieldOfProblem(err instanceof Error ? err.message : ""), text: failureReason(err) });
    } finally {
      setBusy(false);
    }
  };
  const undo = () => {
    setForm(was);
    setProblem(null);
    say("Changes undone.");
    focusTitleIfLost();
  };

  const today = todayHere();
  const waiting = rowState(studies.data, today);

  return (
    <>
      <p className="pf-lead">Only you see this. It sets where distances are measured from, and fills in new Watches. Everything is optional.</p>
      <form id="pf-form" onSubmit={save} noValidate>
        <h2 className="group-head">Where you are</h2>
        <Field label="US ZIP code" error={errorOf("zip")}>
          {(p) => <input {...p} ref={reg("zip")} value={form.zip} onChange={(e) => set("zip", e.target.value)} inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="02139" />}
        </Field>
        <Field label="How far you'd travel" hint="Where the distance limit on Openings starts, and what a new Watch is filled in with. Kept only with a ZIP code." error={errorOf("miles")}>
          {(p) => (
            <select {...p} ref={reg("miles")} value={form.miles} onChange={(e) => set("miles", Number(e.target.value))}>
              {DISTANCES.map((d) => (
                <option key={d} value={d}>
                  {d} miles
                </option>
              ))}
            </select>
          )}
        </Field>

        <h2 className="group-head">About you</h2>
        <p className="pf-says">
          Many studies set limits on BMI, weight, nicotine and recent donations. Give what you like, and each Alert shows your own fact beside the study's line. GuineaPing never decides whether you can join.
        </p>
        <Field label="Year you were born" error={errorOf("birthYear")}>
          {(p) => <input {...p} ref={reg("birthYear")} value={form.birthYear} onChange={(e) => set("birthYear", e.target.value)} inputMode="numeric" maxLength={4} placeholder="1980" />}
        </Field>
        <Field label="Sex" error={errorOf("sex")}>
          {(p) => (
            <select {...p} ref={reg("sex")} value={form.sex} onChange={(e) => set("sex", e.target.value as Sex | "")}>
              <option value="">Not given</option>
              <option value="FEMALE">Female</option>
              <option value="MALE">Male</option>
            </select>
          )}
        </Field>
        <Field label="Height" error={errorOf("feet")}>
          {(p) => (
            <div className="pf-height">
              <input {...p} ref={reg("feet")} aria-label="Height, feet" value={form.feet} onChange={(e) => set("feet", e.target.value)} inputMode="numeric" maxLength={1} placeholder="5" />
              <span aria-hidden="true">feet</span>
              <input
                aria-label="Height, inches"
                aria-describedby={p["aria-describedby"]}
                aria-invalid={p["aria-invalid"]}
                value={form.inches}
                onChange={(e) => {
                  set("inches", e.target.value);
                  setProblem((q) => (q?.field === "feet" ? null : q));
                }}
                inputMode="decimal"
                maxLength={4}
                placeholder="9"
              />
              <span aria-hidden="true">inches</span>
            </div>
          )}
        </Field>
        <Field label="Weight, pounds" error={errorOf("weight")}>
          {(p) => <input {...p} ref={reg("weight")} value={form.weight} onChange={(e) => set("weight", e.target.value)} inputMode="decimal" maxLength={5} placeholder="165" />}
        </Field>
        <Field label="Do you use nicotine?" error={errorOf("nicotine")}>
          {(p) => (
            <select {...p} ref={reg("nicotine")} value={form.nicotine} onChange={(e) => set("nicotine", e.target.value as "yes" | "no" | "")}>
              <option value="">Not given</option>
              <option value="no">No</option>
              <option value="yes">Yes: smoking, vaping, patches or other</option>
            </select>
          )}
        </Field>

        <h2 className="group-head">What you'd join</h2>
        <label className="check-row">
          <input type="checkbox" checked={form.healthy} onChange={(e) => set("healthy", e.target.checked)} />
          I'd join studies as a healthy volunteer
        </label>
        <Field label="Conditions you have" optional hint="Only for studies that look for people with a condition. Separate several with commas.">
          {(p) => <input {...p} value={form.conditions} onChange={(e) => set("conditions", e.target.value)} placeholder="asthma" />}
        </Field>

        <h2 className="group-head">Last donation</h2>
        <Field label="Last blood or plasma donation" optional error={errorOf("lastDonation")}>
          {(p) => <input {...p} ref={reg("lastDonation")} type="date" value={form.lastDonation} onChange={(e) => set("lastDonation", e.target.value)} />}
        </Field>
      </form>

      <div className="rows pf-foot">
        <RowLink to="/waiting">
          <span className="pf-row">
            <span className="pf-row-text">
              <span className="strong">Waiting period</span>
              {waiting && <span className="muted fs-14">{waiting}</span>}
            </span>
            <span className="pf-chevron" aria-hidden="true">
              ›
            </span>
          </span>
        </RowLink>
      </div>

      {dirty && (
        <ActionBar>
          {shown && !shown.field && (
            <p className="pf-bar-error" role="alert">
              {shown.text}
            </p>
          )}
          <button type="button" className="btn quiet" onClick={undo}>
            Undo changes
          </button>
          <button type="submit" form="pf-form" className="btn" aria-busy={busy}>
            {busy ? "Saving…" : "Save"}
          </button>
        </ActionBar>
      )}
    </>
  );
}
