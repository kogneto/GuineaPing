import { useEffect, useState } from "react";
import { ApiError } from "../api";
import { Link, navigate, useLocation, withQuery } from "../router";
import { ActionBar, Async, ChecksLine, Chip, Disclosure, Empty, Field, RowLink, Sheet, StatusLine, SwitchRow, TopBar, useChecks, useToast, type AsyncState } from ".";

/**
 * The kit on one page, for building and looking at its pieces. Only the dev machine reaches it
 * (App.tsx). The state is in the address so each can be shot: ?sheet=1, ?toast=1, ?async=loading
 * | error | offline | session | stale | data, ?top=back | hidden, ?short=1 (a screen with almost
 * nothing on it, for the action bar), ?theme=dark.
 */
export function KitPage() {
  const { query } = useLocation();
  const toast = useToast();
  const { status } = useChecks();
  const [on, setOn] = useState(true);
  const [pressed, setPressed] = useState(true);
  const [zip, setZip] = useState("5370");
  const [paid, setPaid] = useState(true);

  const theme = query.get("theme");
  useEffect(() => {
    if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
  }, [theme]);
  const ask = query.get("toast");
  useEffect(() => {
    if (ask === "plain") toast.say("Saved.");
    else if (ask) toast.say("Set aside: Medpace, Cincinnati, OH.", { undo: () => {}, byPointer: ask === "pointer" });
    // Said once when the address asks for it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  const mode = query.get("async") ?? "data";
  const reload = () => {};
  const states: Record<string, AsyncState<string[]>> = {
    data: { data: ["Opening one", "Opening two"], error: null, loading: false, reload },
    loading: { data: null, error: null, loading: true, reload },
    error: { data: null, error: new ApiError("Request failed (500)", 500), loading: false, reload },
    offline: { data: null, error: new ApiError("Couldn't reach GuineaPing", 0), loading: false, reload },
    session: { data: null, error: new ApiError("Your session may have ended", 401), loading: false, reload },
    stale: { data: ["Opening one", "Opening two"], error: new ApiError("Couldn't reach GuineaPing", 0), loading: false, reload },
  };

  const top = query.get("top");
  if (query.get("short")) {
    return (
      <div className="screen">
        <TopBar title="A short screen" back={{ to: "/kit", label: "Kit" }} />
        <p className="fs-14 muted">Almost nothing here, so the action bar rests on the tab bar and not under this line.</p>
        <ActionBar>
          <button type="button" className="btn">Open at Clinic ↗</button>
        </ActionBar>
      </div>
    );
  }
  return (
    <div className="screen">
      {top ? (
        <TopBar title="Opening" titleHidden={top === "hidden"} back={{ to: "/", label: "Openings" }} actions={<button type="button" className="btn quiet" aria-label="Next Opening">›</button>}>
          {top === "hidden" ? <p className="fs-20 strong">A study of a new medicine in healthy adult volunteers</p> : null}
        </TopBar>
      ) : null}
      <TopBar title="Kit" large actions={<button type="button" className="btn quiet">Clinics</button>}>
        <StatusLine lead>3 within 100 miles · 2 new today</StatusLine>
        <StatusLine>Lists read 12 minutes ago</StatusLine>
      </TopBar>
      <div className="chips">
        <Chip onClick={() => navigate(withQuery({ sheet: "1" }))} expanded={query.get("sheet") === "1"}>
          Best deal ▾
        </Chip>
        <Chip pressed={pressed} onClick={() => setPressed(!pressed)}>
          100 mi
        </Chip>
        <Chip count={2}>Filters</Chip>
      </div>

      <h2 className="group-head">Rows</h2>
      <div className="rows">
        <RowLink to="/kit">
          <div className="fs-16 strong" style={{ color: "var(--accent)", fontWeight: 800 }}>
            $4,300 for a 4-night stay <span className="tag new">New</span>
          </div>
          <div className="fs-16 strong clip2">A study of a new medicine in healthy adult volunteers, with a very long title that runs to a second line</div>
          <div className="fs-14 muted">Fortrea · Madison, WI · 1 mile</div>
          <div className="fs-14 muted clip1">Jan 5 to Jan 9 · 1 stay of 4 nights and 3 follow-up visits</div>
        </RowLink>
        <RowLink to="/kit">
          <div className="fs-16 muted">Pay not listed</div>
          <div className="fs-16 strong">Second row, no pay</div>
        </RowLink>
      </div>

      <h2 className="group-head">Switch</h2>
      <SwitchRow label="Push me when Fortrea, Madison, WI lists a new Opening" says="The Push shows the title, pay, dates and stay on your lock screen." checked={on} onChange={setOn} />
      <SwitchRow label="Busy switch" checked={false} onChange={() => {}} busy />

      <h2 className="group-head">Buttons</h2>
      <div className="chips">
        <button type="button" className="btn">Open at Clinic</button>
        <button type="button" className="btn ghost">Ghost</button>
        <button type="button" className="btn quiet">Quiet</button>
        <button type="button" className="btn" disabled>Disabled</button>
        <button type="button" className="btn quiet" onClick={() => toast.say("Set aside: Fortrea, Madison, WI.", { undo: () => {}, byPointer: true })}>
          Say a toast
        </button>
      </div>
      <p className="fs-14 muted">
        <Link to="/kit?theme=dark">dark</Link> · <Link to="/kit?theme=light">light</Link>
      </p>

      <h2 className="group-head">Fields</h2>
      <Field label="US ZIP code" hint="Leave empty for trials anywhere." error={zip.length === 5 ? undefined : "Use five digits, like 53703."}>
        {(p) => <input {...p} inputMode="numeric" value={zip} onChange={(e) => setZip(e.target.value)} />}
      </Field>
      <Field label="Note" optional hint="Only you see this.">
        {(p) => <textarea {...p} rows={3} />}
      </Field>
      <Field label="How far">
        {(p) => (
          <select {...p} defaultValue="100">
            <option value="50">50 miles</option>
            <option value="100">100 miles</option>
          </select>
        )}
      </Field>
      <label className="check-row">
        <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} /> Only trials that pay
      </label>

      <h2 className="group-head">Disclosure</h2>
      <Disclosure title="Entry criteria" says="12 lines">
        <p className="fs-16">Healthy adults, 18 to 55, with a body mass index between 18 and 30.</p>
      </Disclosure>
      <Disclosure title="Starts open" defaultOpen>
        <p className="fs-16">This one starts open.</p>
      </Disclosure>

      <h2 className="group-head">Async: {mode}</h2>
      <Async state={states[mode] ?? states.data!} what="the Openings">
        {(rows) => (
          <div className="rows">
            {rows.map((r) => (
              <div className="row" key={r}>
                {r}
              </div>
            ))}
          </div>
        )}
      </Async>

      <h2 className="group-head">Empty</h2>
      <Empty title="Nothing within 100 miles right now" action={<button type="button" className="btn ghost">Show farther</button>}>
        <p>Openings farther away are listed below.</p>
      </Empty>

      <h2 className="group-head">Checks</h2>
      <ChecksLine status={status} />
      <ChecksLine status={{ lastCheckedAt: new Date(Date.now() - 3 * 3_600_000).toISOString(), stale: true }} />

      {query.get("sheet") === "1" && (
        <Sheet
          title="Filters"
          onClose={() => navigate(withQuery({ sheet: null }), { replace: true })}
          footer={
            <>
              <button type="button" className="btn quiet">Clear</button>
              <button type="button" className="btn">Show 3 Openings</button>
            </>
          }
        >
          <p className="fs-14 muted">A sheet scrolls in its body and keeps its footer.</p>
          {Array.from({ length: 24 }, (_, i) => (
            <p key={i} className="fs-16">
              Line {i + 1}
            </p>
          ))}
        </Sheet>
      )}
      <ActionBar>
        <button type="button" className="btn quiet">Keep</button>
        <button type="button" className="btn">Open at Clinic ↗</button>
      </ActionBar>
    </div>
  );
}
