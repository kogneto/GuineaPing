import { useEffect, useState, type ReactNode } from "react";
import type { ApiError } from "../api";

export type AsyncState<T> = { data: T | null; error: ApiError | null; loading: boolean; reload: () => Promise<void> | void };

/** True once `waiting` has held for `ms`. A quick load never flashes placeholders. */
function useAfter(waiting: boolean, ms: number): boolean {
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!waiting) {
      setLate(false);
      return;
    }
    const t = setTimeout(() => setLate(true), ms);
    return () => clearTimeout(t);
  }, [waiting, ms]);
  return waiting && late;
}

/**
 * What a screen shows while its data comes: nothing for 200ms, then grey placeholder rows; the
 * data once it is there (with a small line above it when a refresh failed, so what was loaded
 * before stays); and when there is nothing to show, why, with a way to try again. `what` is the
 * thing in words that follow "the": "the Openings".
 */
export function Async<T>({ state, what, rows = 3, children }: { state: AsyncState<T>; what: string; rows?: number; children: (data: T) => ReactNode }) {
  const { data, error, loading, reload } = state;
  const showRows = useAfter(data === null && error === null && loading, 200);
  const again = () => void reload();

  if (data !== null) {
    return (
      <>
        {error && (
          <div className="async-note" role="status">
            <span>{error.status === 401 ? "Your session may have ended." : "Couldn't refresh. Showing what was loaded before."}</span>
            {error.status === 401 ? (
              <button type="button" className="btn quiet" onClick={() => location.reload()}>
                Reload
              </button>
            ) : (
              <button type="button" className="btn quiet" onClick={again}>
                Try again
              </button>
            )}
          </div>
        )}
        {children(data)}
      </>
    );
  }
  if (error) {
    if (error.status === 401) {
      return (
        <div className="async-fail" role="alert">
          <p className="async-fail-title">Your session may have ended.</p>
          <button type="button" className="btn" onClick={() => location.reload()}>
            Reload
          </button>
        </div>
      );
    }
    return (
      <div className="async-fail" role="alert">
        <p className="async-fail-title">Couldn't load {what}.</p>
        <p className="muted">{error.status === 0 ? "You seem to be offline." : error.message}</p>
        <button type="button" className="btn" onClick={again}>
          Try again
        </button>
      </div>
    );
  }
  if (!showRows) return null;
  return (
    <div className="skeleton" aria-busy="true">
      <span className="visually-hidden" role="status">
        Loading {what}
      </span>
      {Array.from({ length: rows }, (_, i) => (
        <div className="skeleton-row" key={i} aria-hidden="true">
          <span className="skeleton-line" />
          <span className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}
