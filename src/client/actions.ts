/**
 * What a Member can do to an Opening or a Clinic, in one place: each posts the change, writes it
 * through to the cached lists so every screen agrees, and says what happened on the Toast, with
 * Undo where there is one.
 */
import { useMemo } from "react";
import type { ClinicItem, KeptList, Opening } from "../shared/api";
import type { OpeningMark } from "../shared/openings";
import { api } from "./api";
import { dropCached, setCached } from "./cache";
import { markChange, offListChange, undoing, withKept, withMark, withOffList, withPush, withSeen, withoutKept, type Step } from "./changes";
import { changeByPointer, useToast } from "./kit";

export const CLINICS_URL = "/api/clinics";
export const KEPT_URL = "/api/kept";

export type OpeningActions = {
  /** Keeps an Opening or stops keeping it. Resolves true once saved. */
  keep(opening: Opening, kept: boolean): Promise<boolean>;
  /** Sets an Opening aside, or with null puts it back. `onUndone` runs after the Member presses Undo and it is saved. */
  mark(opening: Opening, mark: OpeningMark | null, opts?: { onUndone?: () => void }): Promise<boolean>;
  /** Turns the Push for new Openings at a Clinic on or off. No Undo: the switch is the undo. */
  push(clinic: Pick<ClinicItem, "id" | "name" | "place">, on: boolean): Promise<boolean>;
  /** Takes a Clinic off the Member's list, or puts it back. Undo of taking off also restores its Push. */
  offList(clinic: ClinicItem, off: boolean, opts?: { onUndone?: () => void }): Promise<boolean>;
  /** Tells the server the Member has looked at a kept Opening, so its change is no longer news. Says nothing. */
  seen(opening: Pick<Opening, "id">): void;
};

// ---- Doing it ----

/** Changes are made one at a time, in the order asked for, so two quick taps can't cross. */
let tail: Promise<unknown> = Promise.resolve();
function queued<T>(job: () => Promise<T>): Promise<T> {
  const result = tail.then(job);
  tail = result.catch(() => undefined);
  return result;
}

/** Puts a cached list back as it was. A list that wasn't loaded is dropped, so screens fetch it again. */
const restore = (url: string, old: unknown) => (old === null ? dropCached(url) : setCached(url, () => old));

/**
 * Writes through to a cached list, noting in `was` what it held. A list that wasn't loaded is
 * dropped after, not left empty, so its screen fetches it.
 */
function writeOver<T>(url: string, update: (old: T | null) => T | null, was?: Map<string, unknown>) {
  let before: T | null = null;
  setCached<T>(url, (old) => {
    before = old;
    return update(old);
  });
  was?.set(url, before);
  if (before === null) dropCached(url);
}

/** Writes one request's result to the cached lists before it is sent, and returns what puts them back. */
function writeThrough([path, body]: Step): () => void {
  const was = new Map<string, unknown>();
  const b = body as { id: string; kept: boolean; mark: OpeningMark | null; on: boolean; off: boolean };
  if (path === "/api/openings/keep") {
    writeOver<ClinicItem[]>(CLINICS_URL, (old) => withKept(old, b.id, b.kept), was);
    if (!b.kept) writeOver<KeptList>(KEPT_URL, (old) => withoutKept(old, b.id), was);
  } else if (path === "/api/openings/mark") {
    writeOver<ClinicItem[]>(CLINICS_URL, (old) => withMark(old, b.id, b.mark), was);
    if (b.mark) writeOver<KeptList>(KEPT_URL, (old) => withoutKept(old, b.id), was);
  } else if (path === "/api/clinics/push") {
    writeOver<ClinicItem[]>(CLINICS_URL, (old) => withPush(old, b.id, b.on), was);
  } else if (path === "/api/clinics/off-list") {
    writeOver<ClinicItem[]>(CLINICS_URL, (old) => withOffList(old, b.id, b.off), was);
  }
  return () => was.forEach((old, url) => restore(url, old));
}

/** A list read again from the server and written over what is cached, so the screens showing it stay up while it comes. */
async function refresh(url: string): Promise<void> {
  try {
    const fresh = await api<unknown>(url);
    setCached(url, () => fresh);
  } catch {
    dropCached(url);
  }
}

/** The server's reason, as a sentence. */
const because = (e: unknown): string => {
  const reason = e instanceof Error ? e.message : "Something went wrong";
  return /[.!?]$/.test(reason) ? reason : `${reason}.`;
};

export function useOpeningActions(): OpeningActions {
  const { say } = useToast();
  return useMemo(() => {
    /**
     * Sends the requests in order, each written through to the cache first. If one fails, only its
     * own write goes back (what was saved before it stands), and the Toast says why. `then` runs
     * after the last request, or after the last one saved, still in this change's turn, so a list
     * it refreshes is up to date before the next change. `failed` may name the step that failed.
     */
    const run = (steps: Step[], failed: string | ((step: Step) => string), then?: () => Promise<void>): Promise<boolean> =>
      queued(async () => {
        let saved = 0;
        for (const step of steps) {
          const back = writeThrough(step);
          try {
            await api(step[0], "POST", step[1]);
          } catch (e) {
            back();
            if (saved > 0) await then?.();
            say(`${typeof failed === "string" ? failed : failed(step)} ${because(e)}`);
            return false;
          }
          saved++;
        }
        await then?.();
        return true;
      });

    const keep: OpeningActions["keep"] = async (opening, kept) => {
      const byPointer = changeByPointer();
      const saved = await run([["/api/openings/keep", { id: opening.id, kept }]], `Couldn't ${kept ? "keep" : "stop keeping"} ${opening.title}.`, () => (kept ? refresh(KEPT_URL) : Promise.resolve()));
      if (saved) say(kept ? `Kept: ${opening.title}.` : `No longer kept: ${opening.title}.`, { undo: () => void keep(opening, !kept), byPointer });
      return saved;
    };

    const mark: OpeningActions["mark"] = async (opening, to, opts) => {
      const byPointer = changeByPointer();
      const change = markChange(opening, to);
      // "Not for me" covers every entry of the study, which only the server can work out.
      const studyWide = to === "not_for_me" || (to === null && opening.mark === "not_for_me");
      const saved = await run(change.steps, to ? `Couldn't set aside ${opening.title}.` : `Couldn't put back ${opening.title}.`, async () => {
        if (studyWide) await refresh(CLINICS_URL);
        if (!to) await refresh(KEPT_URL);
      });
      if (!saved) return false;
      if (!to) {
        say(`Put back: ${opening.title}.`, { byPointer });
        return true;
      }
      const undo = async () => {
        if (await mark({ ...opening, mark: to }, null)) opts?.onUndone?.();
      };
      say(`Set aside: ${opening.title}.`, { undo, byPointer });
      return true;
    };

    const push: OpeningActions["push"] = (clinic, on) =>
      run([["/api/clinics/push", { id: clinic.id, on }]], `Couldn't turn the Push ${on ? "on" : "off"} for ${clinic.name}, ${clinic.place}.`);

    const offList: OpeningActions["offList"] = async (clinic, off, opts) => {
      const byPointer = changeByPointer();
      const name = `${clinic.name}, ${clinic.place}`;
      const change = offListChange(clinic, off);
      // Kept leaves out Openings at a Clinic that is off the list, and brings them back with it.
      const saved = await run(change.steps, off ? `Couldn't take ${name} off your list.` : `Couldn't put back ${name}.`, () => refresh(KEPT_URL));
      if (!saved) return false;
      if (!off || !change.undo) {
        say(`Put back: ${name}.`, { byPointer });
        return true;
      }
      const back = undoing(change.undo);
      const undo = async () => {
        const undone = await run(back.steps, (step) => (step[0] === "/api/clinics/push" ? `${name} is back on your list, but its Push couldn't be turned on again.` : `Couldn't put back ${name}.`), () => refresh(KEPT_URL));
        if (!undone) return;
        say(`Put back: ${name}.`, { byPointer: changeByPointer() });
        opts?.onUndone?.();
      };
      say(`Taken off your list: ${name}.`, { undo, byPointer });
      return true;
    };

    const seen: OpeningActions["seen"] = (opening) => {
      void queued(async () => {
        try {
          await api("/api/openings/seen", "POST", { id: opening.id });
        } catch {
          return;
        }
        writeOver<KeptList>(KEPT_URL, (old) => withSeen(old, opening.id));
      });
    };

    return { keep, mark, push, offList, seen };
  }, [say]);
}
