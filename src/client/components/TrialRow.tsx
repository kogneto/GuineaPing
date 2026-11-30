/** One Trial as a row of a list: an Alert in the Alert list, a recent match of a Watch. */
import type { ReactNode } from "react";
import type { Trial } from "../../shared/api";
import { Link } from "../router";
import { rowFacts } from "./rowFacts";
import "./trial-row.css";

export { rowFacts };

export type TrialRowProps = {
  trial: Trial;
  /** Where the row goes inside the app: an Alert's page. Exactly one of `to` and `href` is given. */
  to?: string;
  /** Or a page outside the app, opened in a new tab: the Trial's listing on ClinicalTrials.gov. */
  href?: string;
  /** A line above the title: an Update, which is the news. */
  lead?: ReactNode;
  /** Draws the unread dot and the heavier title, and says "Unread" to a screen reader. */
  unread?: boolean;
  /** A 12px line under the facts: who sent it or which Watches found it, when it came, a mark. */
  foot?: ReactNode;
  /** The id of the row's link, so a list can give it focus. */
  id?: string;
  /** Drawn under the link and outside it: a Clinic line with its own links. */
  children?: ReactNode;
  /** Lets the facts wrap in full; otherwise they take two lines and are cut after that. */
  wrap?: boolean;
};

export function TrialRow({ trial, to, href, lead, unread, foot, id, children, wrap }: TrialRowProps) {
  const facts = rowFacts(trial);
  const inner = (
    <>
      {lead && <span className="tr-lead">{lead}</span>}
      <span className={unread ? "tr-title unread" : "tr-title"}>
        {unread && (
          <>
            <span className="tr-dot" aria-hidden="true" />
            <span className="visually-hidden">Unread. </span>
          </>
        )}
        <span className="tr-title-text">{trial.title}</span>
        {href && <span className="visually-hidden"> (opens in a new tab)</span>}
      </span>
      {facts && <span className={wrap ? "tr-facts wrap" : "tr-facts"}>{facts}</span>}
      {foot && <span className="tr-foot">{foot}</span>}
    </>
  );
  const link =
    to !== undefined ? (
      <Link to={to} id={id} className="row tr-row">
        {inner}
      </Link>
    ) : (
      <a href={href} id={id} target="_blank" rel="noreferrer" className="row tr-row">
        {inner}
      </a>
    );
  if (!children) return link;
  return (
    <>
      {link}
      <div className="tr-children">{children}</div>
    </>
  );
}
