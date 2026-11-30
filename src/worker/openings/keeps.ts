/**
 * Openings a Member keeps to come back to. A Keep is a row of `keeps` and is each Member's own:
 * every query is by member_id. `seen` holds how the Opening stood when the Member last looked at
 * it, so that shared/kept.ts can name what changed since. A kept Opening is served from its stored
 * row, so it stays in Kept after it has left a Clinic's list (rows of clinic_openings are never
 * deleted).
 */
import type { KeptList, KeptOpening, Near } from "../../shared/api";
import { CLINICS } from "../../shared/clinics";
import { milesBetween } from "../../shared/ctgov";
import { changeSince, keptSeen, type Stood } from "../../shared/kept";
import { marksQuery, readMarks, studyAtClinic, type Markable } from "./marks";

type Row = Markable & { title: string; pay: string | null; stay: string | null; who: string | null; url: string; gone_at: string | null };
const COLUMNS = ["id", "source", "clinic_id", "title", "pay", "when_text", "stay", "who", "code", "url", "first_seen_at", "gone_at"];

/** How a stored entry stands now, in the form `seen` and `changeSince` compare. */
const standing = (r: Row): Stood => ({ listed: r.gone_at === null, code: r.code, when: r.when_text, firstSeenAt: r.first_seen_at });

const find = (db: D1Database, openingId: unknown) =>
  typeof openingId === "string" ? db.prepare(`SELECT ${COLUMNS.join(", ")} FROM clinic_openings WHERE id = ?`).bind(openingId).first<Row>() : Promise.resolve(null);

/**
 * Keeps an Opening for a Member, or (with false) stops keeping it. Keeping saves how the Opening
 * stands now; stopping leaves the row, so the day it was kept is still there. An Opening the
 * Member has set aside cannot be kept: set aside wins.
 */
export async function keepOpening(db: D1Database, memberId: string, openingId: unknown, kept: unknown, now: string): Promise<{ ok: true } | { error: string; status: 400 | 404 }> {
  const row = await find(db, openingId);
  if (!row) return { error: "No such Opening", status: 404 };
  if (typeof kept !== "boolean") return { error: "Say whether the Opening is kept or not", status: 400 };
  if (!kept) {
    await db.prepare("UPDATE keeps SET unkept_at = ?1 WHERE member_id = ?2 AND opening_id = ?3 AND unkept_at IS NULL").bind(now, memberId, row.id).run();
    return { ok: true };
  }
  const marks = await marksQuery(db, memberId).all();
  if (readMarks(marks.results)(row)) return { error: "Put it back before you keep it", status: 400 };
  // Keeping one that is already kept changes nothing (its `seen` stands, so a change not yet looked at is not lost); keeping one that was let go counts as kept now.
  await db
    .prepare(
      `INSERT INTO keeps (member_id, opening_id, created_at, unkept_at, seen) VALUES (?1, ?2, ?3, NULL, ?4)
       ON CONFLICT(member_id, opening_id) DO UPDATE SET created_at = CASE WHEN keeps.unkept_at IS NULL THEN keeps.created_at ELSE ?3 END, unkept_at = NULL, seen = CASE WHEN keeps.unkept_at IS NULL THEN keeps.seen ELSE ?4 END`,
    )
    .bind(memberId, row.id, now, keptSeen(standing(row)))
    .run();
  return { ok: true };
}

/** Saves how an Opening stands now as what the Member has seen of it, for a Keep that is kept. Nothing to do when it is not. */
export async function seenOpening(db: D1Database, memberId: string, openingId: unknown): Promise<{ ok: true } | { error: string; status: 404 }> {
  const row = await find(db, openingId);
  if (!row) return { error: "No such Opening", status: 404 };
  await db.prepare("UPDATE keeps SET seen = ?1 WHERE member_id = ?2 AND opening_id = ?3 AND unkept_at IS NULL").bind(keptSeen(standing(row)), memberId, row.id).run();
  return { ok: true };
}

/**
 * The Member's kept Openings, newest kept first. An Opening they set aside is left out (set aside
 * wins), and so is one at a Clinic they took off their list, which is counted in `offList` so that
 * the page can say so.
 */
export async function listKept(db: D1Database, near: Near | null, memberId: string): Promise<KeptList> {
  const [rows, marks, off] = await db.batch([
    db
      .prepare(
        `SELECT ${COLUMNS.map((c) => `o.${c}`).join(", ")}, k.seen FROM keeps k JOIN clinic_openings o ON o.id = k.opening_id
         WHERE k.member_id = ? AND k.unkept_at IS NULL ORDER BY k.created_at DESC, o.title`,
      )
      .bind(memberId),
    marksQuery(db, memberId),
    db.prepare("SELECT clinic_id FROM clinics_off_list WHERE member_id = ?").bind(memberId),
  ]);
  const offList = new Set(((off?.results ?? []) as { clinic_id: string }[]).map((p) => p.clinic_id));
  const markOf = readMarks(marks?.results ?? []);
  const openings: KeptOpening[] = [];
  let left = 0;
  for (const r of (rows?.results ?? []) as (Row & { seen: string | null })[]) {
    if (markOf(r)) continue;
    if (offList.has(r.clinic_id)) {
      left++;
      continue;
    }
    const clinic = CLINICS.find((c) => c.id === r.clinic_id);
    openings.push({
      id: r.id,
      title: r.title,
      pay: r.pay,
      when: r.when_text,
      stay: r.stay,
      who: r.who,
      code: r.code,
      url: r.url,
      firstSeen: r.first_seen_at.slice(0, 10),
      firstSeenAt: r.first_seen_at,
      mark: null,
      canMarkStudy: studyAtClinic(r) !== null,
      kept: true,
      goneAt: r.gone_at,
      change: changeSince(r.seen, { ...standing(r), goneAt: r.gone_at }),
      clinic: { id: r.clinic_id, name: clinic?.name ?? r.clinic_id, place: clinic?.place ?? "", url: clinic?.url ?? null, miles: clinic && near ? Math.round(milesBetween(near, clinic)) : null },
    });
  }
  return { openings, changed: openings.filter((o) => o.change).length, offList: left };
}
