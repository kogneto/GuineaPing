/**
 * Updates: telling a Member when a Trial they already have an Alert for changes in a way that
 * matters to them. It starts recruiting, or adds a site within the distance of a Watch that found
 * it; a Watch that gives no ZIP code is measured from the Member's Profile instead, as a new Alert
 * is. A Watch that looks any distance from its ZIP code sets no distance for "near you", so the
 * Profile's is used for that too. The Alert itself is refreshed and turns unread; there is still
 * one Alert per Trial.
 */
import type { Near, Trial } from "../shared/api";
import { storedCriteria } from "../shared/criteria";
import { findUpdated, milesBetween, sitesOf, toTrial, type FetchJson } from "../shared/ctgov";
import { alertsFollowed, refreshAlert } from "./alerts";
import { daysBefore, OVERLAP_DAYS } from "./check";
import { nearByMember } from "./profile";

/** Alerts older than this are no longer followed for Updates. */
const FOLLOW_DAYS = 730;
/** How many new nearby sites an Update names before saying "and N more". */
const SITES_NAMED = 2;

/**
 * What changed for one Alert, in the words the Member reads. Empty when nothing worth telling.
 * `nears` are the places a new site may be near; one with no distance (null miles) makes none near.
 */
export function changesFor(old: Trial, fresh: Trial, sites: ReturnType<typeof sitesOf>, nears: Near[]): string[] {
  const changes: string[] = [];
  if (fresh.status === "RECRUITING" && old.status !== "RECRUITING") changes.push("Now recruiting");
  const added = new Map<string, number>();
  for (const site of sites) {
    if (old.locations.includes(site.place)) continue;
    for (const near of nears) {
      const miles = Math.round(milesBetween(near, site));
      if (near.miles !== null && miles <= near.miles && miles < (added.get(site.short) ?? Infinity)) added.set(site.short, miles);
    }
  }
  const named = [...added].sort((a, b) => a[1] - b[1]);
  if (named.length) {
    const list = named.slice(0, SITES_NAMED).map(([place, miles]) => `${place} (${miles < 1 ? "under 1" : miles} mi)`);
    const more = named.length > SITES_NAMED ? ` and ${named.length - SITES_NAMED} more` : "";
    changes.push(`New site${named.length > 1 ? "s" : ""} near you: ${list.join("; ")}${more}`);
  }
  return changes;
}

export async function runUpdates(db: D1Database, get: FetchJson, now = new Date().toISOString()): Promise<{ updated: number }> {
  const state = await db.prepare("SELECT checked_at FROM update_state WHERE id = 1").first<{ checked_at: string }>();
  const since = daysBefore(state?.checked_at ?? now, OVERLAP_DAYS);
  const saveState = db.prepare("INSERT INTO update_state (id, checked_at) VALUES (1, ?1) ON CONFLICT(id) DO UPDATE SET checked_at = ?1").bind(now);

  // "Not for me" means exactly that: those Alerts stay quiet.
  const alerts = await alertsFollowed(db, daysBefore(now, FOLLOW_DAYS));
  const changed = await findUpdated([...new Set(alerts.map((a) => a.nctId))], since, get);
  const affected = alerts.filter((a) => changed.has(a.nctId));
  if (!affected.length) {
    await saveState.run();
    return { updated: 0 };
  }

  // Where "near you" is for each Alert: the ZIP code of each Watch the Member still follows that
  // found this Trial. A ZIP code on a Watch is deliberate (it may be someone else's home), so the
  // Profile is used only for a Watch that gives none, or an Alert no Watch of theirs found.
  const { results: places } = await db
    .prepare(
      `SELECT a.id AS alert_id, w.criteria FROM alerts a
       JOIN follows f ON f.member_id = a.member_id AND f.ended_at IS NULL
       JOIN watches w ON w.id = f.watch_id AND w.deleted_at IS NULL
       JOIN watch_trials wt ON wt.watch_id = w.id AND wt.nct_id = a.nct_id
       WHERE a.id IN (SELECT value FROM json_each(?))`,
    )
    .bind(JSON.stringify(affected.map((a) => a.id)))
    .all<{ alert_id: string; criteria: string }>();
  const foundBy = new Map<string, (Near | null)[]>();
  for (const p of places) foundBy.set(p.alert_id, [...(foundBy.get(p.alert_id) ?? []), storedCriteria(p.criteria).near]);
  const profileNear = await nearByMember(db, affected.map((a) => a.memberId));
  // Two questions with nearly the same answer. Where "nearest site" is measured from: each Watch's
  // ZIP code, and the Profile only for a Watch with none. How near "near you" is: each Watch's
  // distance, and the Profile's also for a Watch that looks any distance, since that sets none.
  const placesFor = (a: { id: string; memberId: string }): { measuredFrom: Near[]; nearYou: Near[] } => {
    const watches = foundBy.get(a.id) ?? [];
    const own = watches.filter((near): near is Near => near !== null);
    const profile = profileNear.get(a.memberId);
    const withProfile = (when: boolean) => (profile && when ? [...own, profile] : own);
    const noZip = !watches.length || watches.includes(null);
    return { measuredFrom: withProfile(noZip), nearYou: withProfile(noZip || own.some((near) => near.miles === null)) };
  };

  const statements: D1PreparedStatement[] = [];
  let updated = 0;
  for (const a of affected) {
    const raw = changed.get(a.nctId);
    const fresh = toTrial(raw);
    if (!fresh) continue;
    const old = a.trial;
    const { measuredFrom, nearYou } = placesFor(a);
    const sites = sitesOf(raw);
    // Keep "nearest site" meaning what it meant when alerted: nearest to the same places.
    let nearest = old.nearest;
    for (const site of sites) {
      for (const near of measuredFrom) {
        const miles = Math.round(milesBetween(near, site));
        if (!nearest || miles < nearest.miles) nearest = { place: site.short, miles };
      }
    }
    const changes = changesFor(old, fresh, sites, nearYou);
    if (changes.length) updated++;
    const statement = refreshAlert(db, a, { ...fresh, ...(nearest !== undefined ? { nearest } : {}) }, changes, now);
    if (statement) statements.push(statement);
  }
  await db.batch([...statements, saveState]);
  return { updated };
}
