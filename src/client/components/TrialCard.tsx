import type { Trial } from "../../shared/api";
import { clinicById, clinicLabel } from "../../shared/clinics";
import { Out } from "./Out";
import "./trial-row.css";

/**
 * The Clinics this Trial's listing names, each with a link to the Clinic's own list of studies.
 * ClinicalTrials.gov doesn't say what a study pays or when it runs; the Clinic's list may.
 */
export function TrialClinics({ trial }: { trial: Trial }) {
  const clinics = (trial.clinics ?? []).map(clinicById).filter((c) => !!c);
  if (!clinics.length) return null;
  return (
    <p className="tr-clinics">
      At{" "}
      {clinics.map((c, i) => (
        <span key={c.id}>
          {i > 0 && "; "}
          {clinicLabel(c)}
          {c.url && (
            <>
              {" "}
              (
              <Out href={c.url}>its own list</Out>
              )
            </>
          )}
        </span>
      ))}
      . The Clinic's list may give pay and dates, under its own name for the study.
    </p>
  );
}
