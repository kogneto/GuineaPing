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
import { failureReason, markChange, offListChange, setAsideSays, undoing, withKept, withMark, withOffList, withPush, withSeen, withoutKept, type Step } from "./changes";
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
  /** Tells the server the Member has looked at a kept Opening, so its change is no longer news. Says nothing; resolves true once saved. */
  seen(opening: Pick<Opening, "id">): Promise<boolean>;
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

/** Writes one request's result to the cached lists, and returns what puts them back and the addresses it wrote to. */
function writeThrough([path, body]: Step): { back: () => void; urls: string[] } {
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
  return { back: () => was.forEach((old, url) => restore(url, old)), urls: [...was.keys()] };
}

/**
 * Changes asked for and not yet settled, how many have ever been asked for, and the lists waiting
 * to be read again. A list is read again only when the last change has settled: read between two
 * changes, it would come back as it was before the second and take that one's write off the screen.
 */
let unsettled = 0;
let asked = 0;
const stale = new Set<string>();

/** A list read again from the server and written over what is cached, so the screens showing it stay up while it comes. */
async function refresh(url: string): Promise<void> {
  const at = asked;
  try {
    const fresh = await api<unknown>(url);
    // A change asked for while this was on its way has written to the cache since: this answer is from before it.
    if (at !== asked) {
      if (unsettled === 0) return refresh(url);
      stale.add(url);
      return;
    }
    setCached(url, () => fresh);
  } catch {
    dropCached(url);
  }
}

export function useOpeningActions(): OpeningActions {
  const { say } = useToast();
  return useMemo(() => {
    /**
     * Writes every request through to the cache at once, so a quick second tap sees the first,
     * then sends them in order. If one fails, its write and those of the ones not sent go back
     * (what was saved before it stands), and the Toast says why. Once no other change is waiting,
     * saved or not, each list written to is read again so that nothing stale stays, and the
     * `awaiting` lists are read again before this resolves, so the next screen finds them up to
     * date. `failed` may name the step that failed.
     */
    const run = (steps: Step[], failed: string | ((step: Step) => string), awaiting: string[] = []): Promise<boolean> => {
      const writes = steps.map(writeThrough);
      unsettled++;
      asked++;
      for (const url of [...writes.flatMap((w) => w.urls), ...awaiting]) stale.add(url);
      return queued(async () => {
        let failure: { at: number; reason: string } | null = null;
        try {
          for (const [at, step] of steps.entries()) {
            try {
              await api(step[0], "POST", step[1]);
            } catch (e) {
              failure = { at, reason: failureReason(e) };
              break;
            }
          }
          if (failure) writes.slice(failure.at).reverse().forEach((w) => w.back());
        } finally {
          // Whatever happened, this change is no longer waiting: the lists must still be read again for the rest of the visit.
          unsettled--;
        }
        if (unsettled === 0) {
          const urls = [...stale];
          stale.clear();
          const reads = urls.map((url) => [url, refresh(url)] as const);
          await Promise.all(reads.filter(([url]) => awaiting.includes(url)).map(([, read]) => read));
        }
        if (failure) say(`${typeof failed === "string" ? failed : failed(steps[failure.at]!)} ${failure.reason}`);
        return !failure;
      });
    };

    const keep: OpeningActions["keep"] = async (opening, kept) => {
      const saved = await run([["/api/openings/keep", { id: opening.id, kept }]], `Couldn't ${kept ? "keep" : "stop keeping"} ${opening.title}.`, kept ? [KEPT_URL] : []);
      // Focus stays on the star or the Keep button, whose pressed state says what happened; pressing it again is the undo.
      if (saved) say(kept ? `Kept: ${opening.title}.` : `No longer kept: ${opening.title}.`, { undo: () => void keep(opening, !kept), byPointer: true });
      return saved;
    };

    const mark: OpeningActions["mark"] = async (opening, to, opts) => {
      const byPointer = changeByPointer();
      const change = markChange(opening, to);
      // The Clinics are read again each time: "not for me" covers every entry of the study, which only the server can work out, and the Opening page reads them next.
      const saved = await run(change.steps, to ? `Couldn't set aside ${opening.title}.` : `Couldn't put back ${opening.title}.`, to ? [CLINICS_URL] : [CLINICS_URL, KEPT_URL]);
      if (!saved) return false;
      if (!to) {
        say(`Put back: ${opening.title}.`, { byPointer });
        return true;
      }
      const undo = async () => {
        if (await mark({ ...opening, mark: to }, null)) opts?.onUndone?.();
      };
      say(setAsideSays(opening.title, to), { undo, byPointer });
      return true;
    };

    const push: OpeningActions["push"] = (clinic, on) =>
      run([["/api/clinics/push", { id: clinic.id, on }]], `Couldn't turn the Push ${on ? "on" : "off"} for ${clinic.name}, ${clinic.place}.`);

    const offList: OpeningActions["offList"] = async (clinic, off, opts) => {
      const byPointer = changeByPointer();
      const name = `${clinic.name}, ${clinic.place}`;
      const change = offListChange(clinic, off);
      // Kept leaves out Openings at a Clinic that is off the list, and brings them back with it.
      const saved = await run(change.steps, off ? `Couldn't take ${name} off your list.` : `Couldn't put back ${name}.`, [CLINICS_URL, KEPT_URL]);
      if (!saved) return false;
      if (!off || !change.undo) {
        say(`Put back: ${name}.`, { byPointer });
        return true;
      }
      const back = undoing(change.undo);
      const undo = async () => {
        const undone = await run(back.steps, (step) => (step[0] === "/api/clinics/push" ? `${name} is back on your list, but its Push couldn't be turned on again.` : `Couldn't put back ${name}.`), [CLINICS_URL, KEPT_URL]);
        if (!undone) return;
        say(`Put back: ${name}.`, { byPointer: changeByPointer() });
        opts?.onUndone?.();
      };
      say(`Taken off your list: ${name}.`, { undo, byPointer });
      return true;
    };

    const seen: OpeningActions["seen"] = (opening) =>
      queued(async () => {
        try {
          await api("/api/openings/seen", "POST", { id: opening.id });
        } catch {
          return false;
        }
        writeOver<KeptList>(KEPT_URL, (old) => withSeen(old, opening.id));
        return true;
      });

    return { keep, mark, push, offList, seen };
  }, [say]);
}
