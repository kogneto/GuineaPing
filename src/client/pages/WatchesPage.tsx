import { useCallback } from "react";
import type { Watch } from "../../shared/api";
import { criteriaLine } from "../../shared/criteria";
import { api } from "../api";
import { dropCached, setCached, useData } from "../cache";
import { failureReason } from "../changes";
import { TrialsTabs } from "../components/TrialsTabs";
import { Async, ChecksFoot, Empty, Switch, TopBar, changeByPointer, useChecks, useToast } from "../kit";
import { Link, useScreen } from "../router";
import { FOLLOW_SAYS, WATCHES_URL, followFailedSays, followSays, followingOne, tagsOf, watchUrl, withFollowing, withWatch } from "./watchSays";
import "./watches.css";

/** Follows still being saved, by Watch: a second press while one is on its way is ignored, so two requests never cross. */
const saving = new Set<string>();

/**
 * Following and unfollowing, for the list and for a Watch's page. The change shows at once in both cached
 * entries, then the server's answer replaces them; if it fails they flip back and the Toast says why.
 * Unfollowing offers Undo, which follows again.
 */
export function useFollow(): (watch: Watch, on: boolean) => Promise<boolean> {
  const { say } = useToast();
  return useCallback(
    async function follow(watch: Watch, on: boolean): Promise<boolean> {
      if (saving.has(watch.id)) {
        say(`Still saving the last change to ${watch.name}.`);
        return false;
      }
      saving.add(watch.id);
      // Asked now: by the time a slow answer comes the tap is long past.
      const byPointer = changeByPointer();
      const set = (following: boolean) => {
        setCached<Watch[]>(WATCHES_URL, (old) => withFollowing(old, watch.id, following));
        setCached<Watch>(watchUrl(watch.id), (old) => followingOne(old, following));
      };
      set(on);
      try {
        const fresh = await api<Watch>(`${watchUrl(watch.id)}/follow`, on ? "POST" : "DELETE");
        setCached<Watch[]>(WATCHES_URL, (old) => withWatch(old, fresh));
        setCached<Watch>(watchUrl(watch.id), (old) => old && fresh);
        saving.delete(watch.id);
        say(followSays(watch.name, on), on ? { byPointer } : { byPointer, undo: async () => void (await follow(watch, true)), focusBack: () => document.getElementById(`wl-follow-${watch.id}`) ?? document.querySelector<HTMLElement>("main [role=switch]") });
        return true;
      } catch (e) {
        set(!on);
        saving.delete(watch.id);
        // The Watch has gone (deleted, or made Private by its Owner): read the list and the Watch again, so its row does not stay.
        if ((e as { status?: number } | null)?.status === 404) {
          dropCached(WATCHES_URL);
          dropCached(watchUrl(watch.id));
        }
        say(followFailedSays(watch.name, on, failureReason(e)));
        return false;
      }
    },
    [say],
  );
}

/** The Watches the Member can see, one row each: the Watch is a link, and beside it, outside the link, the switch that follows it. */
function WatchRows({ watches }: { watches: Watch[] }) {
  const follow = useFollow();
  if (!watches.length) {
    return (
      <Empty
        art="bloodDraw"
        title="No Watches yet"
        action={
          <Link to="/watches/new" className="btn">
            Make a Watch
          </Link>
        }
      >
        <p>Make one to start hearing about new Trials.</p>
      </Empty>
    );
  }
  return (
    <ul className="wl-list">
      {watches.map((w) => {
        const tags = tagsOf(w);
        return (
          <li key={w.id} className="wl-row">
            <Link to={`/watches/${w.id}`} className="row">
              <span className="wl-name">{w.name}</span>
              {tags.length > 0 && (
                <span className="wl-tags">
                  {tags.map((t) => (
                    <span key={t} className="wl-tag">
                      {t}
                    </span>
                  ))}
                </span>
              )}
              <span className="wl-line">{criteriaLine(w.criteria)}</span>
            </Link>
            <Switch id={`wl-follow-${w.id}`} checked={w.following} onChange={(on) => void follow(w, on)} aria-label={`Follow ${w.name}`} />
          </li>
        );
      })}
    </ul>
  );
}

/** Watches: every Watch the Member can see, by name, with the switch that follows each. */
export function WatchesPage() {
  useScreen("Watches");
  const state = useData<Watch[]>(WATCHES_URL);
  const { status } = useChecks();
  return (
    <div className="screen">
      <TopBar
        title="Trials"
        large
        actions={
          <Link to="/watches/new" className="btn">
            New Watch
          </Link>
        }
      />
      <TrialsTabs />
      <p className="wl-intro">{FOLLOW_SAYS}</p>
      <Async state={state} what="your Watches" rows={4}>
        {(watches) => <WatchRows watches={watches} />}
      </Async>
      <ChecksFoot status={status} />
    </div>
  );
}
