import "./trials-tabs.css";
import { ChecksLine, useChecks } from "../kit";
import { Link, useLocation } from "../router";

/**
 * The top of the two Trials screens: Alerts and Watches as a pair of segment links, then the
 * line that says when ClinicalTrials.gov was last checked, or that Checks are late.
 */
export function TrialsTabs() {
  const { path } = useLocation();
  const { status } = useChecks();
  return (
    <div className="trials-top">
      <nav className="trials-tabs" aria-label="Trials">
        <Link to="/alerts" aria-current={path === "/alerts" ? "page" : undefined}>
          Alerts
        </Link>
        <Link to="/watches" aria-current={path === "/watches" ? "page" : undefined}>
          Watches
        </Link>
      </nav>
      <ChecksLine status={status} />
    </div>
  );
}
