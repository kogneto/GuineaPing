import "./you.css";
import { useState } from "react";
import type { Me } from "../../shared/api";
import { todayHere } from "../../shared/days";
import type { PastStudy } from "../../shared/waiting";
import { api } from "../api";
import { useData } from "../cache";
import { Chip, RowLink, StatusLine, TopBar } from "../kit";
import { useScreen } from "../router";
import { THEMES, THEME_LABELS, setTheme, storedTheme, type Theme } from "../theme";
import { Members } from "./MembersPage";
import { rowState } from "./waitingView";

const ROWS = [
  { to: "/profile", name: "Profile", says: "Where you live, how far you'd travel, your facts" },
  { to: "/waiting", name: "Waiting period", says: null },
  { to: "/devices", name: "Pushes", says: "Which phones and computers get them" },
  { to: "/clinics/all", name: "Clinics", says: "Which Clinics push you a new Opening" },
];

/** The You tab: where to change what GuineaPing knows about the Member, how it looks on this device, and the group. */
export function SettingsPage({ me }: { me: Me | null }) {
  useScreen("You");
  const [theme, setChosen] = useState<Theme>(storedTheme);
  const [error, setError] = useState<string | null>(null);
  // The Waiting period row says where it stands; while that is not known it says nothing.
  const waiting = rowState(useData<PastStudy[]>("/api/past-studies").data, todayHere());
  const choose = (t: Theme) => {
    setTheme(t);
    setChosen(t);
  };
  const leave = async () => {
    if (!me || !confirm("Leave GuineaPing? You'll stop getting Alerts. Watches you own pass to whoever has followed them longest, or are deleted if nobody else follows them.")) return;
    try {
      await api(`/api/members/${me.memberId}`, "DELETE");
      location.reload();
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <div className="screen you">
      <TopBar title="You" large>
        {me && <StatusLine>{me.email}</StatusLine>}
      </TopBar>
      <div className="rows">
        {ROWS.map((r) => (
          <RowLink key={r.to} to={r.to}>
            <span className="you-row">
              <span className="you-row-text">
                <span className="strong">{r.name}</span>
                {(r.to === "/waiting" ? waiting : r.says) && <span className="muted fs-14">{r.to === "/waiting" ? waiting : r.says}</span>}
              </span>
              <span className="you-chevron" aria-hidden="true">
                ›
              </span>
            </span>
          </RowLink>
        ))}
      </div>
      <h2 className="group-head">Appearance</h2>
      <div className="chips" role="group" aria-label="Light or dark">
        {THEMES.map((t) => (
          <Chip key={t} pressed={theme === t} onClick={() => choose(t)}>
            {THEME_LABELS[t]}
          </Chip>
        ))}
      </div>
      <p className="muted fs-14 you-note">Kept on this phone or computer only, so each of your devices can differ.</p>
      <h2 className="group-head">The group</h2>
      <div className="you-group">
        {me?.organiser && <Members />}
        {me && !me.organiser && (
          <section>
            <h3>Leave the group</h3>
            <p className="muted">You'll stop getting Alerts and can no longer sign in. The Member who runs the group can invite you back.</p>
            <p className="actions">
              <button type="button" className="danger" onClick={leave}>
                Leave GuineaPing
              </button>
            </p>
            {error && <p className="error">{error}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
