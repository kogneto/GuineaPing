import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

/** How long a toast stays. Nothing is lost when it goes: whatever it offered to undo was done, and the page still shows the result. */
const TOAST_MS = 10_000;

/**
 * When the Member last pressed or let go of a mouse button, or touched or left the screen. A
 * change made within a second of that was made by pointer. Anything else came from the keyboard
 * or a screen reader, and for those the toast moves focus to "Undo", because the button they
 * pressed has often just gone. Letting go counts as well as pressing, so a press held for longer
 * than a second is still a pointer's.
 */
let pointerAt = 0;
if (typeof window !== "undefined") {
  const stamp = () => void (pointerAt = Date.now());
  window.addEventListener("pointerdown", stamp, true);
  window.addEventListener("pointerup", stamp, true);
}
/** Puts focus where the Member was (when `back` is still on the page), otherwise on the screen's h1, so it never falls to the body. */
function placeFocus(back: HTMLElement | null | undefined) {
  if (back?.isConnected) {
    back.focus();
    return;
  }
  const h1 = document.querySelector<HTMLElement>("main h1");
  if (!h1) return;
  if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
  h1.focus({ preventScroll: true });
}

/** Ask this when a change is made (before a request), and pass the answer to `say` as `byPointer`: by the time a slow reply comes the tap is long past. */
export const changeByPointer = (): boolean => Date.now() - pointerAt < 1000;

type Run = () => void | Promise<void>;
/** What `say` is given. The `undo` function form is the one to use; `{ label, run }` is the same thing in one object. */
export type ToastOptions = {
  undo?: Run;
  undoLabel?: string;
  /** Where focus goes when a keyboard user leaves "Undo" (the row after the one they acted on). */
  focusBack?: () => HTMLElement | null;
  /** Whether the change was made by pointer; when left out it is worked out when `say` is called. */
  byPointer?: boolean;
};
export type ToastUndo = { label?: string; run: Run; focusBack?: () => HTMLElement | null; byPointer?: boolean };

type Current = { id: number; message: string; run?: Run; label: string; focusBack?: () => HTMLElement | null; focus: boolean };

const Say = createContext<(message: string, opts?: ToastOptions | ToastUndo) => void>(() => {});
const Now = createContext<{ current: Current | null; heard: string; dismiss: () => void } | null>(null);

export function useToast(): { say: (message: string, opts?: ToastOptions | ToastUndo) => void } {
  const say = useContext(Say);
  return useMemo(() => ({ say }), [say]);
}

/** One per app: holds the toast that is showing. `<Toast />` draws it. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<Current | null>(null);
  // What a screen reader is told about the last toast. The words stay put after the toast has gone.
  const [heard, setHeard] = useState("");
  const next = useRef(0);

  const say = useCallback((message: string, opts?: ToastOptions | ToastUndo) => {
    const run = opts ? ("run" in opts ? opts.run : opts.undo) : undefined;
    const label = (opts && ("run" in opts ? opts.label : opts.undoLabel)) ?? "Undo";
    const byPointer = opts?.byPointer ?? changeByPointer();
    const focus = !!run && !byPointer;
    const id = ++next.current;
    setCurrent({ id, message, run, label, focusBack: opts?.focusBack, focus });
    // A trailing no-break space on every other one, so the same words said twice are heard twice.
    setHeard(`${message}${focus ? " Undo is available." : ""}${id % 2 ? "" : " "}`);
  }, []);
  const dismiss = useCallback(() => setCurrent(null), []);
  const now = useMemo(() => ({ current, heard, dismiss }), [current, heard, dismiss]);

  return (
    <Say.Provider value={say}>
      <Now.Provider value={now}>{children}</Now.Provider>
    </Say.Provider>
  );
}

/** The toast, drawn once by the shell above the tab bar (and above an action bar when one is on screen). */
export function Toast() {
  const now = useContext(Now);
  const say = useContext(Say);
  const [held, setHeld] = useState(false);
  const undoButton = useRef<HTMLButtonElement>(null);
  const current = now?.current ?? null;
  const dismiss = now?.dismiss;

  // The toast waits while a mouse rests on it or focus is inside it.
  useEffect(() => {
    if (!current || held || !dismiss) return;
    const timer = setTimeout(dismiss, TOAST_MS);
    return () => clearTimeout(timer);
  }, [current, held, dismiss]);

  // A new toast starts un-held, and takes focus when the change was not made by pointer.
  const id = current?.id;
  const wantsFocus = current?.focus;
  useEffect(() => {
    setHeld(false);
    if (id !== undefined && wantsFocus) undoButton.current?.focus();
  }, [id, wantsFocus]);

  if (!now) return null;

  /** Leaving "Undo" by the keyboard goes back to where the Member was, not on to the foot of the page. Escape also puts the toast away. */
  const leave = (e: KeyboardEvent) => {
    if (e.key !== "Tab" && e.key !== "Escape") return;
    const back = current?.focusBack?.();
    if (e.key === "Escape") {
      // A sheet may be open behind this: Escape here only closes the toast.
      e.stopPropagation();
      dismiss?.();
    }
    e.preventDefault();
    placeFocus(back);
  };
  const undo = () => {
    if (!current?.run) return;
    const { run, label, focusBack } = current;
    const hadFocus = document.activeElement === undoButton.current;
    dismiss?.();
    if (hadFocus) placeFocus(focusBack?.());
    // If it fails, the offer comes back, so it can be tried again.
    Promise.resolve()
      .then(run)
      .catch(() => say("That could not be undone.", { undo: run, undoLabel: label, focusBack }));
  };

  return (
    <>
      {/* Always on the page, so a screen reader hears it when its words change. */}
      <p className="visually-hidden" role="status">
        {now.heard}
      </p>
      {current && (
        // Only a mouse resting on it holds it: a touch has no "leave" to end the wait.
        <div className="toast" data-toast onPointerEnter={(e) => void (e.pointerType === "mouse" && setHeld(true))} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span className="toast-says">{current.message}</span>
          {current.run && (
            <button type="button" ref={undoButton} onKeyDown={leave} onClick={undo}>
              {current.label}
            </button>
          )}
        </div>
      )}
    </>
  );
}
