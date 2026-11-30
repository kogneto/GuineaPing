import { useId, type ReactNode } from "react";

/**
 * Just the switch: a real button with role="switch", its track 48px wide inside a 44px-high hit
 * area. It names nothing itself, so give it `aria-label` or `aria-labelledby` (a Clinic's row,
 * where the Clinic's name is beside it, does this).
 */
export function Switch({
  checked,
  onChange,
  busy,
  id,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  busy?: boolean;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}) {
  return (
    <button type="button" role="switch" className="switch-btn" id={id} aria-checked={checked} aria-label={label} aria-labelledby={labelledBy} aria-describedby={describedBy} disabled={busy} onClick={() => onChange(!checked)}>
      <span className="switch-track" aria-hidden="true" />
    </button>
  );
}

/** A switch with its name at the left, and under it, when given, one line saying what it does. The whole row turns it on and off. */
export function SwitchRow({ label, checked, onChange, busy, says }: { label: ReactNode; checked: boolean; onChange: (next: boolean) => void; busy?: boolean; says?: ReactNode }) {
  const labelId = useId();
  const saysId = useId();
  return (
    <label className="switch-row">
      <span className="switch-row-text">
        <span id={labelId} className="switch-row-label">
          {label}
        </span>
        {says && (
          <span id={saysId} className="switch-row-says">
            {says}
          </span>
        )}
      </span>
      <Switch checked={checked} onChange={onChange} busy={busy} aria-labelledby={labelId} aria-describedby={says ? saysId : undefined} />
    </label>
  );
}
