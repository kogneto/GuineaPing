import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import type { CheckStatus, Me } from "../shared/api";
import { api, type ApiError } from "./api";
import { toApiError } from "./cache";
import { Illustration } from "./components/Illustration";
import { TabIcon, type TabName } from "./components/TabIcon";
import { StatusContext, Toast, ToastProvider } from "./kit";
import { AlertPage } from "./pages/AlertPage";
import { AlertsPage } from "./pages/AlertsPage";
import { AsidePage } from "./pages/AsidePage";
import { ClinicPage } from "./pages/ClinicPage";
import { ClinicsPage } from "./pages/ClinicsPage";
import { DevicesPage } from "./pages/DevicesPage";
import { KeptPage } from "./pages/KeptPage";
import { OpeningPage } from "./pages/OpeningPage";
import { OpeningsPage } from "./pages/OpeningsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";
import { WaitingPage } from "./pages/WaitingPage";
import { WatchEditorPage } from "./pages/WatchEditorPage";
import { WatchesPage } from "./pages/WatchesPage";
import { WatchPage } from "./pages/WatchPage";
import { Link, useLocation, useScreen } from "./router";
import { useUnread } from "./unread";

// The kit's drawing board, for building and looking at the pieces. It exists on a developer's machine only.
const isLocal = typeof location !== "undefined" && location.hostname === "localhost";
const KitPage = lazy(() => import("./kit/KitPage").then((m) => ({ default: m.KitPage })));

function route(path: string, me: Me | null) {
  let m: RegExpExecArray | null;
  if ((m = /^\/alerts\/([\w-]+)$/.exec(path))) return <AlertPage id={m[1]!} />;
  // The app opens on Openings: they change every hour, and are what most Members come for.
  // "/clinics" was this page's address before the Clinics screen had its own: old Pushes and Home Screen icons still open it.
  if (path === "/" || path === "/clinics") return <OpeningsPage />;
  if ((m = /^\/openings\/([0-9a-z]{1,20})$/.exec(path))) return <OpeningPage openingRef={m[1]!} />;
  if (path === "/clinics/all") return <ClinicsPage />;
  if ((m = /^\/clinics\/([\w-]+)$/.exec(path))) return <ClinicPage id={m[1]!} />;
  if (path === "/kept") return <KeptPage />;
  if (path === "/aside") return <AsidePage />;
  if (path === "/devices") return <DevicesPage />;
  // "/members" is where the group list used to live; old links and Home Screen shortcuts still land somewhere.
  if (path === "/settings" || path === "/members") return <SettingsPage me={me} />;
  if (path === "/profile") return <ProfilePage />;
  if (path === "/waiting") return <WaitingPage />;
  if (path === "/watches") return <WatchesPage />;
  if (path === "/watches/new") return <WatchEditorPage />;
  if ((m = /^\/watches\/([\w-]+)\/edit$/.exec(path))) return <WatchEditorPage id={m[1]!} />;
  if ((m = /^\/watches\/([\w-]+)$/.exec(path))) return <WatchPage id={m[1]!} />;
  if (path === "/alerts") return <AlertsPage />;
  if (path === "/kit" && isLocal) {
    return (
      <Suspense fallback={null}>
        <KitPage />
      </Suspense>
    );
  }
  return <NotFound />;
}

function NotFound() {
  useScreen("Not found");
  return (
    <div className="empty">
      <Illustration name="lost" />
      <h1 className="empty-title">There's no page here</h1>
      <p className="muted">
        The link may be old or mistyped. <Link to="/">Go to Openings</Link>.
      </p>
    </div>
  );
}

type Section = "openings" | "trials" | "you";

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** Which tab a path belongs to, by its start. A path that is none of them (a page that does not exist) has no tab. */
export function sectionOf(path: string): Section | null {
  if (path === "/" || path.startsWith("/clinics") || under(path, "/openings") || under(path, "/kept") || under(path, "/aside")) return "openings";
  if (under(path, "/alerts") || under(path, "/watches")) return "trials";
  if (under(path, "/settings") || under(path, "/members") || under(path, "/profile") || under(path, "/waiting") || under(path, "/devices")) return "you";
  return null;
}

const TABS: { to: string; label: string; section: Section; icon: TabName }[] = [
  { to: "/", label: "Openings", section: "openings", icon: "openings" },
  { to: "/alerts", label: "Trials", section: "trials", icon: "trials" },
  { to: "/settings", label: "You", section: "you", icon: "you" },
];

/** Why the Member's own record could not be read, as a page: it has the one h1 and a way on. */
type Gate = { kind: "removed"; message: string } | { kind: "session" } | { kind: "unreachable"; message: string };

function gateFrom(e: unknown): Gate {
  const err: ApiError = toApiError(e);
  if (err.status === 403) return { kind: "removed", message: err.message };
  // 401, or a reply that is not JSON (the sign-in page of Cloudflare Access): the session lapsed.
  if (err.status === 401) return { kind: "session" };
  return { kind: "unreachable", message: err.status === 0 ? "Check your connection, then try again." : err.message };
}

function GatePage({ gate, retry }: { gate: Gate; retry: () => void }) {
  return (
    <main className="page narrow">
      <div className="empty">
        {gate.kind === "removed" ? (
          <>
            <Illustration name="goodbye" />
            <h1>GuineaPing</h1>
            <p>{gate.message}</p>
          </>
        ) : gate.kind === "session" ? (
          <>
            <Illustration name="welcome" />
            <h1>Your session may have ended</h1>
            <p>Reload the page to sign in with your email address.</p>
            <button type="button" className="btn" onClick={() => location.reload()}>
              Reload
            </button>
          </>
        ) : (
          <>
            <Illustration name="errorPhone" />
            <h1>Can't reach GuineaPing</h1>
            <p>{gate.message}</p>
            <div className="gate-actions">
              <button type="button" className="btn" onClick={retry}>
                Try again
              </button>
              {/* A lapsed sign-in can look like a lost connection from here, and a reload is what fixes it. */}
              <button type="button" className="btn quiet" onClick={() => location.reload()}>
                Reload
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export function App() {
  const { path } = useLocation();
  const [me, setMe] = useState<Me | null>(null);
  const [status, setStatus] = useState<CheckStatus | null>(null);
  const [gate, setGate] = useState<Gate | null>(null);
  const unread = useUnread(path);

  const loadMe = useCallback(() => {
    setGate(null);
    api<Me>("/api/me").then(setMe, (e: unknown) => setGate(gateFrom(e)));
  }, []);
  const refresh = useCallback(() => api<CheckStatus>("/api/status").then(setStatus, () => {}), []);
  useEffect(() => {
    loadMe();
    void refresh();
  }, [loadMe, refresh]);
  const checks = useMemo(() => ({ status, refresh }), [status, refresh]);

  if (gate) return <GatePage gate={gate} retry={loadMe} />;

  const here = sectionOf(path);
  return (
    <StatusContext.Provider value={checks}>
      <ToastProvider>
        <header className="shell-top">
          <div className="shell-top-in">
            <Link to="/" className="wordmark">
              GuineaPing
            </Link>
            <nav className="tabs" aria-label="Main">
              {TABS.map((t) => (
                <Link key={t.section} to={t.to} className="tab" aria-current={here === t.section ? "page" : undefined}>
                  <TabIcon name={t.icon} />
                  <span>{t.label}</span>
                  {t.section === "trials" && unread > 0 && (
                    <span className="tab-badge">
                      {unread > 9 ? "9+" : unread}
                      <span className="visually-hidden"> unread</span>
                    </span>
                  )}
                  {t.section === "trials" && status?.stale && (
                    <>
                      <span className="tab-dot" aria-hidden="true" />
                      <span className="visually-hidden">ClinicalTrials.gov checks are late</span>
                    </>
                  )}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="page">{route(path, me)}</main>
        <Toast />
      </ToastProvider>
    </StatusContext.Provider>
  );
}
