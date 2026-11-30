import { useCallback, useEffect, useSyncExternalStore } from "react";
import { api, ApiError } from "./api";

/** The last data of a GET, kept in memory by its whole address. Shows cached data at once and refreshes behind it. */
export type Entry = { data: unknown; error: ApiError | null; at: number; promise: Promise<void> | null };

// ---- Pure rules (exported for tests) ----

/** Maps whatever a fetch threw to an ApiError. A reply that is not JSON (Cloudflare Access sending its sign-in page) counts as a lapsed session, 401; a failed fetch is status 0. */
export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  if (e instanceof SyntaxError) return new ApiError("Your session may have ended", 401);
  if (e instanceof TypeError) return new ApiError("Couldn't reach GuineaPing", 0);
  return new ApiError(e instanceof Error ? e.message : "Something went wrong", 0);
}

/** Not more than one refresh in flight per address. */
export function canStartRefresh(entry: Entry | undefined): boolean {
  return !entry?.promise;
}

/** A refresh has begun: keep whatever data there is, clear the old error (so a retry shows loading), remember the promise. */
export function beginRefresh(entry: Entry | undefined, promise: Promise<void>): Entry {
  return { data: entry?.data ?? null, error: null, at: entry?.at ?? 0, promise };
}

/** A refresh finished. If the entry was written through or dropped meanwhile (a different promise), its answer is stale and is ignored. */
export function settleRefresh(entry: Entry | undefined, promise: Promise<void>, result: { data: unknown; at: number } | { error: ApiError }): Entry | undefined {
  if (!entry || entry.promise !== promise) return entry;
  if ("error" in result) return { ...entry, error: result.error, promise: null };
  return { data: result.data, error: null, at: result.at, promise: null };
}

// ---- The store ----

const entries = new Map<string, Entry>();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Starts a refresh unless one is already in flight for this address. Never rejects; the outcome lands in the entry. */
function refresh(url: string): Promise<void> {
  const existing = entries.get(url);
  if (existing && !canStartRefresh(existing)) return existing.promise as Promise<void>;
  let promise!: Promise<void>;
  promise = (async () => {
    let result: { data: unknown; at: number } | { error: ApiError };
    try {
      result = { data: await api<unknown>(url), at: Date.now() };
    } catch (e) {
      result = { error: toApiError(e) };
    }
    const now = entries.get(url);
    const next = settleRefresh(now, promise, result);
    if (next && next !== now) {
      entries.set(url, next);
      notify();
    }
  })();
  entries.set(url, beginRefresh(existing, promise));
  notify();
  return promise;
}

/** The data cached for an address now, or null. */
export function getCached<T>(url: string): T | null {
  return (entries.get(url)?.data ?? null) as T | null;
}

/** Writes through: replaces the cached data of an address and re-renders its users. An answer still on its way back is stale after this and is ignored. */
export function setCached<T>(url: string, update: (old: T | null) => T | null): void {
  const old = entries.get(url);
  const next = update((old?.data ?? null) as T | null);
  // Nothing is cached and there is nothing to put there: a fetch that is on its way is left to arrive.
  if (next === null && (old?.data ?? null) === null) return;
  entries.set(url, { data: next, error: null, at: Date.now(), promise: null });
  notify();
}

/**
 * Marks an address out of date and fetches it again. Screens showing it keep what they have until
 * the new answer arrives, so a list does not blink to a loading state and lose its place. An answer
 * that was already on its way is from before the change, so it is ignored. An address nothing has
 * asked for yet is left alone: the first screen that wants it fetches it.
 */
export function dropCached(url: string): void {
  const old = entries.get(url);
  if (!old) return;
  entries.set(url, { ...old, promise: null });
  void refresh(url);
}

export function useData<T>(url: string | null): { data: T | null; error: ApiError | null; loading: boolean; reload: () => Promise<void> } {
  const entry = useSyncExternalStore(
    subscribe,
    () => (url === null ? undefined : entries.get(url)),
    () => undefined,
  );
  // Always one refresh on arrival, behind whatever is cached.
  useEffect(() => {
    if (url !== null) void refresh(url);
  }, [url]);
  // A dropped address is fetched again by the screens still showing it.
  const absent = url !== null && entry === undefined;
  useEffect(() => {
    if (absent) void refresh(url);
  }, [absent, url]);
  const reload = useCallback(() => (url === null ? Promise.resolve() : refresh(url)), [url]);
  const data = (entry?.data ?? null) as T | null;
  const error = entry?.error ?? null;
  return { data, error, loading: url !== null && data === null && error === null, reload };
}
