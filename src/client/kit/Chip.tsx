import type { ReactNode } from "react";

/**
 * A pill button, 44px high. `pressed` is a choice that is on (it fills); `expanded` and `controls`
 * are for a chip that opens something. Its own class is "pill", because "chip" is the older 36px
 * button the untouched pages still use.
 */
export function Chip({
  children,
  onClick,
  pressed,
  expanded,
  controls,
  count,
  disabled,
  id,
  "aria-label": label,
}: {
  children: ReactNode;
  onClick?: () => void;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  /** Drawn after the words as " · 2", and only when above 0. */
  count?: number;
  disabled?: boolean;
  id?: string;
  "aria-label"?: string;
}) {
  return (
    <button type="button" className="pill" id={id} onClick={onClick} disabled={disabled} aria-pressed={pressed} aria-expanded={expanded} aria-controls={controls} aria-label={label}>
      {children}
      {count !== undefined && count > 0 && <span aria-hidden={label ? "true" : undefined}> · {count}</span>}
    </button>
  );
}
