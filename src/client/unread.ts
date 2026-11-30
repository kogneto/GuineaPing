/**
 * How many Alerts and notes the Member has not opened yet, for the number on the Trials tab and on
 * the Alerts segment. It counts from the same cached list the Alert list shows, so the number and
 * the list cannot disagree. The rule is the list's own: an Alert marked "Not for me" does not count.
 */
import { useEffect, useRef } from "react";
import type { AlertListItem } from "../shared/api";
import { dropCached, useData } from "./cache";

export const ALERTS_URL = "/api/alerts";

/** What the Alerts page shows under "All": every note, and every Alert not marked "Not for me". */
export const underAll = (i: AlertListItem): boolean => i.kind === "note" || i.mark !== "not_for_me";

export const unreadCount = (items: AlertListItem[]): number => items.filter((i) => !i.read && underAll(i)).length;

/** Call after reading or marking an Alert or note: the cached list is out of date, and is read again. */
export const alertsChanged = (): void => dropCached(ALERTS_URL);

/** The count from the cached list, 0 until it has loaded. */
export function useUnreadCount(): number {
  const { data } = useData<AlertListItem[]>(ALERTS_URL);
  return data ? unreadCount(data) : 0;
}

/** The count for the tab, and the list read again whenever the path changes. */
export function useUnread(path: string): number {
  const { data, reload } = useData<AlertListItem[]>(ALERTS_URL);
  const first = useRef(true);
  useEffect(() => {
    // useData has already asked once on arrival.
    if (first.current) first.current = false;
    else void reload();
  }, [path, reload]);
  return data ? unreadCount(data) : 0;
}
