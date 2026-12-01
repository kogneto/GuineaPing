/** One Opening as a row of a list: its pay, title, Clinic and when, in the Clinic's own words, linking to its page here. */
import type { ReactNode } from "react";
import type { Opening } from "../../shared/api";
import { openingRef } from "../../shared/deal";
import { Link } from "../router";
import "./opening-row.css";
import { KeepStar } from "./KeepStar";

export type RowClinic = { id: string; name: string; place: string; miles: number | null };

/** An Opening is new for a week after GuineaPing first sees it. */
export const isNew = (o: Pick<Opening, "firstSeenAt">): boolean => Date.now() - Date.parse(o.firstSeenAt) < 7 * 24 * 60 * 60 * 1000;
/** "1 mile", "85 miles", "1,070 miles". */
export const milesSays = (miles: number): string => `${miles.toLocaleString("en-US")} ${miles === 1 ? "mile" : "miles"}`;
/** "Fortrea · Madison, WI · 1 mile"; no miles part when the Member has given no ZIP code. */
export const whereSays = (clinic: Pick<RowClinic, "name" | "place" | "miles">): string => [clinic.name, clinic.place, ...(clinic.miles === null ? [] : [milesSays(clinic.miles)])].join(" · ");
/** The id of a row's element, so a list can scroll back to it and give it focus. */
export const openingRowId = (ref: string): string => `row-${ref}`;

export type OpeningRowProps = {
  opening: Opening;
  /** The Clinic line under the title. Left out on a Clinic's own page. */
  clinic?: RowClinic | null;
  /** Called as the row is opened, before the page changes: the list saves its walk here. */
  onOpen?: () => void;
  /** Draws the Keep star column; called with the new state. Left out where an Opening can't be kept. */
  onKeep?: (kept: boolean) => void;
  /** Drawn faded: the Opening has gone from the Clinic's list. */
  faded?: boolean;
  /** Lines under the row's text that are not part of its link: what changed, a "Put back" button. */
  children?: ReactNode;
};

export function OpeningRow({ opening, clinic, onOpen, onKeep, faded, children }: OpeningRowProps) {
  const ref = openingRef(opening.id);
  const when = [opening.when, opening.stay].filter(Boolean).join(" · ");
  return (
    <div className={["opening-row", faded && "faded", onKeep && "keepable"].filter(Boolean).join(" ")} id={openingRowId(ref)} tabIndex={-1}>
      {/* RowLink has no way to hear the click, and the list must save its walk before the page changes: the same link, with the same class. */}
      <Link to={`/openings/${ref}`} className="row" onClick={onOpen}>
        <div className="or-top">
          {opening.pay ? <div className="or-pay clip2">{opening.pay}</div> : <div className="or-pay none">Pay not listed</div>}
          {!faded && isNew(opening) && <span className="tag new">New</span>}
        </div>
        <div className="or-title clip2">{opening.title}</div>
        {clinic && <div className="or-line">{whereSays(clinic)}</div>}
        {when && <div className="or-line clip1">{when}</div>}
      </Link>
      {onKeep && (
        <button type="button" className="or-keep" aria-pressed={opening.kept} aria-label={`${opening.kept ? "Kept" : "Keep"}, ${opening.title}`} onClick={() => onKeep(!opening.kept)}>
          <KeepStar filled={opening.kept} className="or-star" />
          <span aria-hidden="true">{opening.kept ? "Kept" : "Keep"}</span>
        </button>
      )}
      {children && <div className="or-under">{children}</div>}
    </div>
  );
}
