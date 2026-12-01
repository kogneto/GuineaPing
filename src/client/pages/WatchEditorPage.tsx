import { useEffect, useRef, useState, type FormEvent } from "react";
import { KINDS, PHASES, STATUSES, WATCH_DISTANCES, type Profile, type Sex, type Trial, type Watch } from "../../shared/api";
import { CLINICS, MAX_WATCH_CLINICS, clinicById, clinicLabel } from "../../shared/clinics";
import { criteriaOf, formOf, narrows, newForm, withProfile, withProfilePerson, type CriteriaForm } from "../../shared/criteria";
import { PHASE_LABELS, STATUS_LABELS, byNearest, kindLabel } from "../../shared/plain";
import { api } from "../api";
import { useData, dropCached, setCached } from "../cache";
import { failureReason } from "../changes";
import { Illustration } from "../components/Illustration";
import { TrialRow } from "../components/TrialRow";
import { ActionBar, Async, Chip, Disclosure, Field, Sheet, StatusLine, TopBar, changeByPointer, useToast } from "../kit";
import { goBack, leaveNow, navigate, useLeaveGuard, useLocation, useScreen, withQuery } from "../router";
import { MatchExtras } from "./WatchPage";
import { WATCHES_URL, capSays, postedSays, withWatch } from "./watchSays";
import { formProblem, matchButton, moreSet, nothingToAsk, overwritten, placeProblem, privateSays, profileHasSomething, replaceAsk, type EditorField, type PreviewState, type Problem } from "./watchEditor";
import "./watch-editor.css";

const SHOWN_AT_A_TIME = 25;
/** The "Within" choice that is no number: the form holds it as null miles. */
const ANY_DISTANCE = "any";
const NOT_PRIVATE_SAYS = "A Watch that is not Private shows what it looks for to every Member.";
const WHAT_MATCHES_MEAN =
  "Posted in the last 30 days. Saving won't send Alerts for these, or for anything else that matches today: only for trials that start to match from now on. If the Watch matches more than 1,000 trials, it alerts only on newly posted ones, so narrow it to also catch older trials that change.";

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** What the form held when it opened (or was last filled on open): leaving is only asked about when it differs. */
type Snapshot = { name: string; form: CriteriaForm; isPrivate: boolean };
const same = (a: Snapshot, b: Snapshot) => JSON.stringify(a) === JSON.stringify(b);

/** Moves focus to an element once it is on the page. */
function focusSoon(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

/** Creates a Watch, or edits one `id` the signed-in Member owns. */
export function WatchEditorPage({ id }: { id?: string }) {
  const { query } = useLocation();
  // The Clinics page links here with ?clinic=<id> to start a Watch for one Clinic. An id GuineaPing does not know is ignored.
  const asked = id ? null : (query.get("clinic") ?? "");
  const clinicId = asked && clinicById(asked) ? asked : null;
  return <Editor key={`${id ?? "new"}:${clinicId ?? ""}`} id={id} clinicId={clinicId} />;
}

function Editor({ id, clinicId }: { id?: string; clinicId: string | null }) {
  const toast = useToast();
  const { query } = useLocation();
  const plain = !id && !clinicId;
  const watchState = useData<Watch>(id ? `/api/watches/${id}` : null);
  const profileState = useData<Profile>("/api/profile");
  const profile = profileState.data;
  const hasProfile = !!profile && profileHasSomething(profile);

  const startName = clinicId ? clinicLabel(clinicById(clinicId)!) : "";
  const [name, setName] = useState(startName);
  const [form, setForm] = useState<CriteriaForm>(() => newForm(clinicId));
  const [isPrivate, setPrivate] = useState(false);
  const [base, setBase] = useState<Snapshot>(() => ({ name: startName, form: newForm(clinicId), isPrivate: false }));
  const [original, setOriginal] = useState<Watch | null>(null);
  const [ready, setReady] = useState(!id);
  const [moreOpen, setMoreOpen] = useState(false);
  const [moreKey, setMoreKey] = useState(0);
  /** Disclosure reads defaultOpen only when it mounts, so a fill that sets age or sex remounts it open. */
  const openMore = () => {
    setMoreOpen(true);
    setMoreKey((k) => k + 1);
  };
  const [filled, setFilled] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [preview, setPreview] = useState<PreviewState>({ kind: "idle" });
  const [tried, setTried] = useState(false);
  const [serverProblem, setServerProblem] = useState<Problem | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showing, setShowing] = useState(SHOWN_AT_A_TIME);
  const [nearestFirst, setNearestFirst] = useState(false);
  const inputs = useRef<Partial<Record<EditorField, HTMLElement | null>>>({});
  const set = (patch: Partial<CriteriaForm>) => {
    setServerProblem(null);
    setForm((f) => ({ ...f, ...patch }));
  };
  const rename = (value: string) => {
    setServerProblem(null);
    setName(value);
  };

  useScreen(!id ? "New Watch" : original ? `Edit ${original.name}` : null);

  // An edited Watch fills the form when it first arrives. That may be a copy kept from an earlier visit, so the
  // fresh answer behind it fills the form again when it differs, but only while nothing has been changed here:
  // a refresh must not undo what has been typed.
  useEffect(() => {
    if (!id || !watchState.data) return;
    const w = watchState.data;
    const loaded = formOf(w.criteria);
    const arrived: Snapshot = { name: w.name, form: loaded, isPrivate: w.private };
    if (ready && (same(arrived, base) || !same({ name, form, isPrivate }, base))) return;
    setOriginal(w);
    setName(w.name);
    setForm(loaded);
    setPrivate(w.private);
    setBase(arrived);
    if (!ready) setMoreOpen(moreSet(loaded) > 0);
    else if (moreSet(loaded) > 0) openMore();
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, watchState.data]);

  // A plain New Watch is filled in from the Profile once it has loaded, and what the form then held is what leaving is measured against.
  const askedProfile = useRef(false);
  useEffect(() => {
    if (!plain || askedProfile.current || !profile) return;
    askedProfile.current = true;
    if (!profileHasSomething(profile)) return;
    const year = new Date().getFullYear();
    // A Profile that comes late fills only a form nobody has touched; the button is there for the rest.
    if (!same({ name, form, isPrivate }, base)) return;
    const after = withProfile(form, profile, year);
    if (JSON.stringify(after) === JSON.stringify(form)) return;
    setForm(after);
    setBase((b) => ({ ...b, form: after }));
    setFilled(true);
    if (after.age || after.sex) openMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plain, profile]);

  const dirty = ready && !same({ name, form, isPrivate }, base);
  useLeaveGuard(dirty);

  const fillFromProfile = () => {
    if (!profile) return;
    const year = new Date().getFullYear();
    const filledForm = clinicId ? withProfilePerson(form, profile, year) : withProfile(form, profile, year);
    // On an edit the Watch's own healthy-volunteers tick stays: the question below does not list it.
    const after = id ? { ...filledForm, healthy: form.healthy } : filledForm;
    if (JSON.stringify(after) === JSON.stringify(form)) {
      toast.say("Nothing to fill in. Your Profile has nothing the form lacks.", { byPointer: changeByPointer() });
      return;
    }
    const labels = overwritten(form, after);
    if (labels.length && !window.confirm(replaceAsk(labels))) return;
    setServerProblem(null);
    setForm(after);
    if (after.age !== form.age || after.sex !== form.sex) openMore();
    if (plain) {
      setFilled(true);
      focusSoon("we-clear");
    }
    toast.say(clinicId ? "Filled in age, sex and conditions from your Profile." : "Filled in from your Profile.", { byPointer: changeByPointer() });
  };
  const clear = () => {
    setServerProblem(null);
    setForm(newForm(null));
    // The cleared form is the start again: leaving it untouched must not ask.
    setBase((b) => ({ ...b, form: newForm(null) }));
    setFilled(false);
    toast.say("Cleared. The form is back to its usual start.", { byPointer: changeByPointer() });
    focusSoon("we-fill");
  };

  const { conditions, terms, phases, kinds, statuses, zip, miles, age, sex, healthy, clinics } = form;
  // A half-typed ZIP code or age is left out of the preview rather than shown as an error.
  const criteria = criteriaOf(form);
  const key = JSON.stringify(criteria);

  // Suggestions for the condition being typed: the text after the last comma.
  const typing = conditions.split(/[,;]/).pop()!.trim();
  useEffect(() => {
    if (typing.length < 2) {
      setSuggestions([]);
      return;
    }
    let live = true;
    const timer = setTimeout(() => {
      api<string[]>(`/api/suggest?q=${encodeURIComponent(typing)}`).then(
        (list) => live && setSuggestions(list.filter((x) => x.toLowerCase() !== typing.toLowerCase())),
        () => live && setSuggestions([]),
      );
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [typing]);
  const pick = (suggestion: string) => {
    const done = conditions.split(/[,;]/).slice(0, -1).map((x) => x.trim()).filter(Boolean);
    set({ conditions: [...done, suggestion].join(", ") + ", " });
    setSuggestions([]);
    inputs.current.conditions?.focus();
  };

  // What the Watch finds now: asked as the Member types, so they can see whether the words find the right trials.
  useEffect(() => {
    if (!narrows(criteria)) {
      setPreview({ kind: "idle" });
      return;
    }
    setPreview({ kind: "asking" });
    setShowing(SHOWN_AT_A_TIME);
    let live = true;
    const timer = setTimeout(() => {
      api<Trial[]>("/api/preview", "POST", { criteria }).then(
        (trials) => live && setPreview({ kind: "list", trials }),
        (e: Error) => live && setPreview({ kind: "failed", message: e.message }),
      );
    }, 600);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Clinics: removing one or filling the list takes the pressed control away, so focus goes on to the next.
  const addRef = useRef<HTMLSelectElement | null>(null);
  const removeClinic = (clinic: string) => {
    const at = clinics.indexOf(clinic);
    const rest = clinics.filter((x) => x !== clinic);
    set({ clinics: rest });
    const nextId = rest[at] ?? rest[at - 1];
    if (nextId) focusSoon(`we-clinic-${nextId}`);
    else requestAnimationFrame(() => (addRef.current ?? document.getElementById("we-clinics"))?.focus());
  };
  const addClinic = (clinic: string) => {
    set({ clinics: [...clinics, clinic] });
    if (clinics.length + 1 >= MAX_WATCH_CLINICS) focusSoon(`we-clinic-${clinic}`);
  };

  // A problem is drawn under its field as soon as a save has failed, and goes as soon as it is put right.
  const live = tried ? formProblem(name, form) : null;
  const problem = live ?? serverProblem;
  const under = (field: EditorField) => (problem?.field === field ? problem.message : undefined);
  const inBar = problem && !problem.field ? problem.message : null;
  useEffect(() => {
    if (!focusTick || !problem?.field) return;
    const el = inputs.current[problem.field] ?? (problem.field === "clinics" ? document.getElementById("we-clinics") : null);
    // A field folded under More opens it, so the field can be seen.
    el?.closest("details")?.setAttribute("open", "");
    el?.focus();
    // Only a new failed save moves focus; typing the problem away does not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTick]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || deleting) return;
    setTried(true);
    setServerProblem(null);
    if (formProblem(name, form)) {
      setFocusTick((t) => t + 1);
      return;
    }
    setSaving(true);
    const byPointer = changeByPointer();
    try {
      const body = { name, criteria, private: isPrivate };
      const saved = id ? await api<Watch>(`/api/watches/${id}`, "PUT", body) : await api<Watch>("/api/watches", "POST", body);
      // Write through so the list and the Watch's page show the change at once, then mark them out of date.
      setCached<Watch[]>(WATCHES_URL, (old) => old && (old.some((w) => w.id === saved.id) ? withWatch(old, saved) : [saved, ...old]));
      setCached<Watch>(`/api/watches/${saved.id}`, () => saved);
      setCached<Trial[]>(`/api/watches/${saved.id}/recent`, () => null);
      dropCached(WATCHES_URL);
      dropCached(`/api/watches/${saved.id}`);
      dropCached(`/api/watches/${saved.id}/recent`);
      leaveNow();
      navigate(`/watches/${saved.id}`);
      toast.say(id ? `Saved ${saved.name}.` : `Created ${saved.name}. You follow it.`, { byPointer });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setServerProblem({ field: placeProblem(message), message });
      setFocusTick((t) => t + 1);
      toast.say(`Couldn't save ${name.trim() || "the Watch"}. ${failureReason(err)}`, { byPointer });
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!id || !original || deleting || saving) return;
    if (!window.confirm(`Delete “${original.name}”? Anyone following it will stop getting Alerts for it.`)) return;
    setDeleting(true);
    const byPointer = changeByPointer();
    try {
      await api(`/api/watches/${id}`, "DELETE");
      setCached<Watch[]>(WATCHES_URL, (old) => old && old.filter((w) => w.id !== id));
      dropCached(WATCHES_URL);
      setCached<Watch>(`/api/watches/${id}`, () => null);
      leaveNow();
      navigate("/watches");
      toast.say(`Deleted ${original.name}.`, { byPointer });
    } catch (err) {
      toast.say(`Couldn't delete ${original.name}. ${failureReason(err)}`, { byPointer });
      setDeleting(false);
    }
  };

  const sheetOpen = ready && query.get("sheet") === "matches";
  const openSheet = () => navigate(withQuery({ sheet: "matches" }));
  const closeSheet = () => goBack(withQuery({ sheet: null }));
  const warnPrivate = privateSays({ editing: !!id, wasPrivate: original?.private ?? false, isPrivate });
  const more = moreSet(form);
  const chosen = clinics.map((c) => ({ id: c, clinic: clinicById(c) }));

  const body = (
    <form id="we-form" className="we-form" noValidate onSubmit={(e) => void save(e)}>
      {id && original && !original.isOwner && <StatusLine tone="warn">Only the Watch's Owner can change it.</StatusLine>}
      {hasProfile && (
        <div className="we-fill">
          {plain && filled ? (
            <>
              <span>Filled in from your Profile.</span>
              <button type="button" className="btn quiet" id="we-clear" onClick={clear}>
                Clear
              </button>
            </>
          ) : (
            <button type="button" className="btn quiet" id="we-fill" onClick={fillFromProfile}>
              Fill in from my Profile
            </button>
          )}
        </div>
      )}
      {plain && filled && !isPrivate && <p className="fs-14 muted we-fill-says">{NOT_PRIVATE_SAYS}</p>}

      <Field label="Name" error={under("name")}>
        {(p) => <input {...p} ref={(el) => void (inputs.current.name = el)} value={name} onChange={(e) => rename(e.target.value)} placeholder="Studies near me" maxLength={100} autoComplete="off" />}
      </Field>

      <Field label="Conditions" optional hint="Leave empty for any healthy-volunteer study near you. Separate several with commas; a trial matching any of them counts." error={under("conditions")}>
        {(p) => <input {...p} ref={(el) => void (inputs.current.conditions = el)} value={conditions} onChange={(e) => set({ conditions: e.target.value })} placeholder="asthma, hay fever" autoComplete="off" />}
      </Field>
      {suggestions.length > 0 && (
        <div className="we-suggest" role="group" aria-label="Suggested conditions">
          <span className="fs-14 muted">Suggestions:</span>
          <div className="chips">
            {suggestions.map((x) => (
              <Chip key={x} onClick={() => pick(x)}>
                {x}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <Field label="Keywords" optional hint="Drug names, treatments, hospitals… also any-of.">
        {(p) => <input {...p} value={terms} onChange={(e) => set({ terms: e.target.value })} placeholder="ocrelizumab" autoComplete="off" />}
      </Field>

      <label className="check-row">
        <input type="checkbox" checked={healthy} onChange={(e) => set({ healthy: e.target.checked })} />
        Only trials that take healthy volunteers
      </label>

      <h2 className="group-head">Where</h2>
      <Field label="US ZIP code" hint="Leave the ZIP code empty for trials anywhere. A Watch with no condition, keyword or Clinic needs one." error={under("zip")}>
        {(p) => <input {...p} ref={(el) => void (inputs.current.zip = el)} value={zip} onChange={(e) => set({ zip: e.target.value })} inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder="02139" />}
      </Field>
      <Field label="Within" error={under("miles")}>
        {(p) => (
          <select {...p} ref={(el) => void (inputs.current.miles = el)} value={miles ?? ANY_DISTANCE} onChange={(e) => set({ miles: e.target.value === ANY_DISTANCE ? null : Number(e.target.value) })}>
            {WATCH_DISTANCES.map((d) => (
              <option key={d} value={d}>
                {d.toLocaleString("en-US")} miles
              </option>
            ))}
            <option value={ANY_DISTANCE}>Any distance</option>
          </select>
        )}
      </Field>

      <div className="we-clinics" id="we-clinics" role="group" aria-labelledby="we-clinics-title" aria-describedby="we-clinics-hint" tabIndex={-1}>
        <h2 className="group-head" id="we-clinics-title">
          Clinics
        </h2>
        <p className="fs-14 muted we-hint" id="we-clinics-hint">
          Only trials at one of these Clinics. Leave empty for any site. A Clinic is found by the name its trials give their site, so a trial that names no site is missed.
        </p>
        {chosen.length > 0 && (
          <div className="chips">
            {chosen.map(({ id: chosenId, clinic }) => {
              const label = clinic ? clinicLabel(clinic) : chosenId;
              return (
                <Chip key={chosenId} id={`we-clinic-${chosenId}`} aria-label={`Remove ${label}`} onClick={() => removeClinic(chosenId)}>
                  {label} ×
                </Chip>
              );
            })}
          </div>
        )}
        {clinics.length < MAX_WATCH_CLINICS ? (
          <Field label="Add a Clinic">
            {(p) => (
              <select {...p} ref={addRef} value="" onChange={(e) => e.target.value && addClinic(e.target.value)}>
                <option value="">Choose…</option>
                {[...CLINICS]
                  .filter((clinic) => !clinics.includes(clinic.id))
                  .sort((a, b) => clinicLabel(a).localeCompare(clinicLabel(b)))
                  .map((clinic) => (
                    <option key={clinic.id} value={clinic.id}>
                      {clinicLabel(clinic)}
                    </option>
                  ))}
              </select>
            )}
          </Field>
        ) : (
          <p className="fs-14 muted we-hint">A Watch can name at most {MAX_WATCH_CLINICS} Clinics.</p>
        )}
        {under("clinics") && (
          <div className="field-error" role="alert">
            {under("clinics")}
          </div>
        )}
      </div>

      <Disclosure key={moreKey} title="More" says={more > 0 ? `${more} set` : undefined} defaultOpen={moreOpen}>
        <fieldset className="we-group" aria-describedby="we-phases-hint">
          <legend>Phases</legend>
          <p className="fs-14 muted we-hint" id="we-phases-hint">
            Leave all unticked for any phase. Observation-only studies have no phase, so ticking one leaves them out.
          </p>
          {PHASES.map((p) => (
            <label key={p} className="check-row">
              <input type="checkbox" checked={phases.includes(p)} onChange={() => set({ phases: toggle(phases, p) })} />
              {PHASE_LABELS[p]}
            </label>
          ))}
        </fieldset>
        <fieldset className="we-group" aria-describedby="we-kinds-hint">
          <legend>Kind of study</legend>
          <p className="fs-14 muted we-hint" id="we-kinds-hint">
            Leave all unticked for any kind. Tick several to see trials of any of them.
          </p>
          {KINDS.map((k) => (
            <label key={k} className="check-row">
              <input type="checkbox" checked={kinds.includes(k)} onChange={() => set({ kinds: toggle(kinds, k) })} />
              {kindLabel(k)}
            </label>
          ))}
        </fieldset>
        <fieldset className="we-group" aria-describedby="we-status-hint">
          <legend>Status</legend>
          <p className="fs-14 muted we-hint" id="we-status-hint">
            Leave all unticked for any of these.
          </p>
          {STATUSES.map((s) => (
            <label key={s} className="check-row">
              <input type="checkbox" checked={statuses.includes(s)} onChange={() => set({ statuses: toggle(statuses, s) })} />
              {STATUS_LABELS[s]}
            </label>
          ))}
        </fieldset>
        <fieldset className="we-group" aria-describedby="we-who-hint">
          <legend>Who it's for</legend>
          <p className="fs-14 muted we-hint" id="we-who-hint">
            Only trials this person could join. Leave empty to see all.
          </p>
          <Field label="Age" error={under("age")}>
            {(p) => <input {...p} ref={(el) => void (inputs.current.age = el)} value={age} onChange={(e) => set({ age: e.target.value })} inputMode="numeric" maxLength={3} placeholder="Any" />}
          </Field>
          <Field label="Sex">
            {(p) => (
              <select {...p} value={sex} onChange={(e) => set({ sex: e.target.value as Sex | "" })}>
                <option value="">Anyone</option>
                <option value="FEMALE">Female</option>
                <option value="MALE">Male</option>
              </select>
            )}
          </Field>
        </fieldset>
      </Disclosure>

      <div className="we-private">
        <label className="check-row">
          <input type="checkbox" checked={isPrivate} onChange={(e) => setPrivate(e.target.checked)} aria-describedby={warnPrivate ? "we-private-says" : undefined} />
          Private: only I can see and follow this Watch
        </label>
        {warnPrivate && (
          <p className="fs-14 muted we-hint" id="we-private-says">
            {warnPrivate}
          </p>
        )}
      </div>
    </form>
  );

  const trials = preview.kind === "list" ? preview.trials : null;
  const measured = !!trials?.some((t) => t.nearest);
  const listed = trials ? (nearestFirst && measured ? [...trials].sort(byNearest) : trials) : [];
  const back = id && original ? { to: `/watches/${id}`, label: original.name } : { to: "/watches", label: "Watches" };

  return (
    <div className="screen">
      <TopBar title={!id ? "New Watch" : original ? `Edit ${original.name}` : "Edit Watch"} back={back} />
      {id ? <Async state={watchState} what="the Watch">{() => (ready ? body : null)}</Async> : body}
      {ready && id && original?.isOwner && (
        <div className="we-delete-row">
          <button type="button" className="btn quiet we-delete" onClick={() => void remove()} disabled={deleting || saving}>
            Delete this Watch
          </button>
        </div>
      )}
      {ready && (
        <ActionBar>
          {inBar && (
            <p className="we-bar-problem" role="alert">
              {inBar}
            </p>
          )}
          <button type="button" className="btn quiet" onClick={openSheet} aria-haspopup="dialog" aria-label={`${matchButton(preview)}. Opens Recent matches.`}>
            {matchButton(preview)}
          </button>
          <button type="submit" form="we-form" className="btn" disabled={saving || deleting}>
            {saving ? "Saving…" : id ? "Save" : "Create and follow"}
          </button>
        </ActionBar>
      )}
      {sheetOpen && (
        <Sheet title="Recent matches" onClose={closeSheet}>
          <p className="fs-14 muted we-matches-says">{WHAT_MATCHES_MEAN}</p>
          {preview.kind === "idle" || preview.kind === "failed" ? (
            <div className="we-note">
              <Illustration name="makingWatch" size="sm" />
              <p className="muted" role={preview.kind === "failed" ? "alert" : undefined}>
                {preview.kind === "failed" ? preview.message : nothingToAsk(form)}
              </p>
            </div>
          ) : preview.kind === "asking" ? (
            <div className="we-note" role="status">
              <Illustration name="reading" size="sm" />
              <p className="muted">Asking ClinicalTrials.gov…</p>
            </div>
          ) : preview.trials.length === 0 ? (
            <div className="we-note">
              <Illustration name="lookout" size="sm" />
              <p className="muted">Nothing posted in the last 30 days matches yet.</p>
            </div>
          ) : (
            <>
              {measured && preview.trials.length > 1 && (
                <div className="chips">
                  <Chip pressed={nearestFirst} onClick={() => setNearestFirst(!nearestFirst)}>
                    Nearest first
                  </Chip>
                </div>
              )}
              <div className="rows we-rows">
                {listed.slice(0, showing).map((t, i) => (
                  <TrialRow key={t.nctId} id={`we-row-${i}`} trial={t} href={t.url} foot={postedSays(t)} wrap>
                    <MatchExtras trial={t} />
                  </TrialRow>
                ))}
              </div>
              {listed.length <= showing && capSays(listed.length) && <p className="fs-14 muted we-cap">{capSays(listed.length)}</p>}
              {listed.length > showing && (
                <button type="button" className="btn quiet we-more" onClick={() => { focusSoon(`we-row-${showing}`); setShowing(showing + SHOWN_AT_A_TIME); }}>
                  Show {Math.min(SHOWN_AT_A_TIME, listed.length - showing)} more
                </button>
              )}
            </>
          )}
        </Sheet>
      )}
    </div>
  );
}
