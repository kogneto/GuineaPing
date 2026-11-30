import "./trials-tabs.css";
import { ChecksLine, useChecks } from "../kit";
import { Link, useLocation } from "../router";
import { useUnreadCount } from "../unread";

/**
 * The top of the two Trials screens: Alerts and Watches as a pair of segment links, with the
 * unread number on Alerts (the number the Trials tab shows), then the line that says Checks are
 * late, when they are.
 */
export function TrialsTabs() {
  const { path } = useLocation();
  const { status } = useChecks();
  const unread = useUnreadCount();
  return (
    <div className="trials-top">
      <nav className="trials-tabs" aria-label="Trials">
        <Link to="/alerts" aria-current={path === "/alerts" ? "page" : undefined}>
          Alerts
          {unread > 0 && (
            <span className="trials-count">
              {unread > 9 ? "9+" : unread}
              <span className="visually-hidden"> unread</span>
            </span>
          )}
        </Link>
        <Link to="/watches" aria-current={path === "/watches" ? "page" : undefined}>
          Watches
        </Link>
      </nav>
      <ChecksLine status={status} />
    </div>
  );
}
