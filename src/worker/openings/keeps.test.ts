import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { ClinicItem, KeptList } from "../../shared/api";
import { as, createWorkerEnv } from "../../test/worker-env";
import { app } from "../app";
import { readDueSource, type Fetcher } from "./read";
import type { Found, Source } from "./types";

let env: Env;
let dispose: () => Promise<void>;

beforeAll(async () => {
  ({ env, dispose } = await createWorkerEnv());
});
afterAll(() => dispose());
beforeEach(async () => {
  await env.DB.batch(["clinic_openings", "clinic_sources", "opening_marks", "clinic_pushes", "clinics_off_list", "keeps"].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
});

const PAGE = "https://www.fortreaclinicaltrials.com/en-us/clinical-research/browse-studies";
const entry = (key: string, over: Partial<Found> = {}): Found => ({
  key,
  clinicId: "fortrea-madison",
  title: `Study ${key}`,
  pay: "$1,000",
  when: "Dec 07 - Dec 16",
  stay: "1 stay of 2 nights",
  who: "Age 18-55",
  code: key,
  url: `https://www.fortreaclinicaltrials.com/en-us/${key}`,
  ...over,
});
const source = (): Source => ({ id: "fortrea", pages: [PAGE], parse: (htmls) => htmls.flatMap((h) => JSON.parse(h) as Found[]) });
const serving =
  (entries: Found[]): Fetcher =>
  async () =>
    new Response(JSON.stringify(entries));
const noWait = async () => {};
const DAY1 = "2026-11-22T09:47:00.000Z";
const DAY2 = "2026-11-23T09:47:00.000Z";
const read = (entries: Found[], day: string) => readDueSource(env.DB, [source()], serving(entries), day, noWait);
const ann = () => as(app, env, "ann@example.com");
const bob = () => as(app, env, "bob@example.com");
type Who = ReturnType<typeof as>;
const keep = (who: Who, id: string, kept: unknown) => who<{ error?: string }>("/api/openings/keep", "POST", { id, kept });
const kept = async (who: Who) => (await who<KeptList>("/api/kept")).json;
const keptFlags = async (who: Who) => Object.fromEntries((await who<ClinicItem[]>("/api/clinics")).json.flatMap((c) => c.openings).map((o) => [o.id, o.kept]));
const keepRow = (memberEmail: string, id: string) =>
  env.DB.prepare("SELECT k.created_at, k.unkept_at, k.seen FROM keeps k JOIN members m ON m.id = k.member_id WHERE m.email = ? AND k.opening_id = ?")
    .bind(memberEmail, id)
    .first<{ created_at: string; unkept_at: string | null; seen: string | null }>();

describe("Keep", () => {
  it("keeps an Opening, lets it go with the row left, and clears that when it is kept again", async () => {
    await read([entry("a")], DAY1);
    expect((await keep(ann(), "fortrea:a", true)).status).toBe(200);
    const first = await keepRow("ann@example.com", "fortrea:a");
    expect(first).toMatchObject({ unkept_at: null });
    expect(JSON.parse(first!.seen!)).toEqual([true, "a", "Dec 07 - Dec 16", DAY1]);
    expect((await kept(ann())).openings.map((o) => o.id)).toEqual(["fortrea:a"]);

    expect((await keep(ann(), "fortrea:a", false)).status).toBe(200);
    expect(await keepRow("ann@example.com", "fortrea:a")).toMatchObject({ created_at: first!.created_at });
    expect((await keepRow("ann@example.com", "fortrea:a"))?.unkept_at).not.toBeNull();
    expect((await kept(ann())).openings).toEqual([]);
    expect(await keptFlags(ann())).toEqual({ "fortrea:a": false });

    expect((await keep(ann(), "fortrea:a", true)).status).toBe(200);
    expect((await keepRow("ann@example.com", "fortrea:a"))?.unkept_at).toBeNull();
    expect(await keptFlags(ann())).toEqual({ "fortrea:a": true });
  });

  it("lists the newest kept first", async () => {
    await read([entry("a"), entry("b")], DAY1);
    await keep(ann(), "fortrea:a", true);
    await new Promise((r) => setTimeout(r, 5));
    await keep(ann(), "fortrea:b", true);
    expect((await kept(ann())).openings.map((o) => o.id)).toEqual(["fortrea:b", "fortrea:a"]);
  });

  it("refuses an Opening that isn't there, and a kept that isn't true or false", async () => {
    await read([entry("a")], DAY1);
    expect((await keep(ann(), "fortrea:nope", true)).status).toBe(404);
    expect((await ann()("/api/openings/keep", "POST", { kept: true })).status).toBe(404);
    expect((await keep(ann(), "fortrea:a", "yes")).status).toBe(400);
    expect((await ann()("/api/openings/keep", "POST", { id: "fortrea:a" })).status).toBe(400);
    expect((await ann()("/api/openings/seen", "POST", { id: "fortrea:nope" })).status).toBe(404);
  });

  it("refuses to keep an Opening the Member has set aside, and leaves a kept one out of Kept once it is", async () => {
    await read([entry("a"), entry("b")], DAY1);
    await ann()("/api/openings/mark", "POST", { id: "fortrea:a", mark: "not_this_time" });
    const refused = await keep(ann(), "fortrea:a", true);
    expect(refused.status).toBe(400);
    expect(refused.json.error).toBe("Put it back before you keep it");
    // Set aside after it was kept: it leaves Kept, and comes back when it is put back.
    await keep(ann(), "fortrea:b", true);
    await ann()("/api/openings/mark", "POST", { id: "fortrea:b", mark: "not_for_me" });
    expect((await kept(ann())).openings).toEqual([]);
    await ann()("/api/openings/mark", "POST", { id: "fortrea:b", mark: null });
    expect((await kept(ann())).openings.map((o) => o.id)).toEqual(["fortrea:b"]);
  });

  it("shows kept only to the Member who kept it, and gives another Member an empty Kept", async () => {
    await read([entry("a")], DAY1);
    await keep(ann(), "fortrea:a", true);
    expect(await keptFlags(ann())).toEqual({ "fortrea:a": true });
    expect(await keptFlags(bob())).toEqual({ "fortrea:a": false });
    expect(await kept(bob())).toEqual({ openings: [], changed: 0, offList: 0 });
    // Letting go is each Member's own too.
    await keep(bob(), "fortrea:a", true);
    await keep(bob(), "fortrea:a", false);
    expect(await keptFlags(ann())).toEqual({ "fortrea:a": true });
  });

  it("serves the Opening and its Clinic with what the rows show", async () => {
    await read([entry("a")], DAY1);
    await keep(ann(), "fortrea:a", true);
    const { openings } = await kept(ann());
    expect(openings[0]).toMatchObject({
      id: "fortrea:a",
      title: "Study a",
      kept: true,
      mark: null,
      canMarkStudy: true,
      goneAt: null,
      change: null,
      firstSeenAt: DAY1,
      clinic: { id: "fortrea-madison", name: "Fortrea", place: "Madison, WI", miles: null },
    });
  });
});

describe("what changed in a kept Opening", () => {
  it("still serves an Opening that is gone from the list, with the kind gone", async () => {
    await read([entry("a")], DAY1);
    await keep(ann(), "fortrea:a", true);
    await env.DB.prepare("UPDATE clinic_openings SET gone_at = ? WHERE id = ?").bind("2026-11-28T10:00:00.000Z", "fortrea:a").run();
    expect(await keptFlags(ann())).toEqual({});
    const list = await kept(ann());
    expect(list.openings[0]).toMatchObject({ id: "fortrea:a", goneAt: "2026-11-28T10:00:00.000Z", change: { kind: "gone", goneAt: "2026-11-28T10:00:00.000Z" } });
    expect(list.changed).toBe(1);
  });

  it("names new dates, never back, when a Clinic read changed the dates and moved first-seen", async () => {
    await read([entry("a")], DAY1);
    await keep(ann(), "fortrea:a", true);
    await read([entry("a", { when: "Jan 04 - Jan 12" })], DAY2);
    const row = await env.DB.prepare("SELECT first_seen_at FROM clinic_openings WHERE id = 'fortrea:a'").first<{ first_seen_at: string }>();
    expect(row?.first_seen_at).toBe(DAY2);
    const list = await kept(ann());
    expect(list.openings[0]?.change).toEqual({ kind: "dates", now: "Jan 04 - Jan 12", back: false });
    expect(list.changed).toBe(1);
  });

  it("names a new study code, never back, when a Clinic read changed only the code", async () => {
    await read([entry("a", { code: "778951 9b" })], DAY1);
    await keep(ann(), "fortrea:a", true);
    await read([entry("a", { code: "778951 10a" })], DAY2);
    const row = await env.DB.prepare("SELECT first_seen_at FROM clinic_openings WHERE id = 'fortrea:a'").first<{ first_seen_at: string }>();
    expect(row?.first_seen_at).toBe(DAY2);
    expect((await kept(ann())).openings[0]?.change).toEqual({ kind: "code", now: "778951 10a", back: false });
  });

  it("says back when an Opening left the list and returned with the same words", async () => {
    await read([entry("a"), entry("b")], DAY1);
    await read([entry("b")], DAY2);
    // Kept while it was gone, so what the Member saw was a gone Opening.
    await keep(ann(), "fortrea:a", true);
    expect((await kept(ann())).openings[0]?.change).toBeNull();
    await read([entry("a"), entry("b")], "2026-11-24T09:47:00.000Z");
    // Back with the same words and first-seen moved: back.
    expect((await kept(ann())).openings[0]?.change).toEqual({ kind: "back" });
  });

  it("clears the change when the Member has seen it, and only for a Keep that is kept", async () => {
    await read([entry("a"), entry("b")], DAY1);
    await keep(ann(), "fortrea:a", true);
    await read([entry("a", { when: "Jan 04 - Jan 12" }), entry("b")], DAY2);
    expect((await kept(ann())).changed).toBe(1);
    expect((await ann()("/api/openings/seen", "POST", { id: "fortrea:a" })).status).toBe(200);
    expect(await kept(ann())).toMatchObject({ changed: 0, openings: [{ id: "fortrea:a", change: null }] });
    // Nothing to do, and no harm, for an Opening that isn't kept.
    expect((await ann()("/api/openings/seen", "POST", { id: "fortrea:b" })).status).toBe(200);
    expect(await keepRow("ann@example.com", "fortrea:b")).toBeNull();
    // A further change shows again.
    await read([entry("a", { when: "Feb 01 - Feb 09" }), entry("b")], "2026-11-24T09:47:00.000Z");
    expect((await kept(ann())).openings[0]?.change).toEqual({ kind: "dates", now: "Feb 01 - Feb 09", back: false });
  });

  it("clears the change when the Member lets it go and keeps it again", async () => {
    await read([entry("a")], DAY1);
    await keep(ann(), "fortrea:a", true);
    await read([entry("a", { when: null })], DAY2);
    expect((await kept(ann())).openings[0]?.change).toEqual({ kind: "dates", now: null, back: false });
    await keep(ann(), "fortrea:a", false);
    await keep(ann(), "fortrea:a", true);
    expect((await kept(ann())).openings[0]?.change).toBeNull();
  });

  it("keeps a change the Member has not looked at when they keep an Opening that is already kept", async () => {
    await read([entry("a")], DAY1);
    await keep(ann(), "fortrea:a", true);
    await env.DB.prepare("UPDATE clinic_openings SET when_text = ?, first_seen_at = ? WHERE id = ?").bind("Jan 04 - Jan 12", DAY2, "fortrea:a").run();
    // A second phone, or a page that has not caught up, keeps it again.
    expect((await keep(ann(), "fortrea:a", true)).status).toBe(200);
    expect((await kept(ann())).openings[0]?.change).toEqual({ kind: "dates", now: "Jan 04 - Jan 12", back: false });
  });
});

describe("a Clinic taken off the list", () => {
  it("moves its kept Openings out of Kept and into the count, and back when it is put back", async () => {
    await read([entry("a"), entry("b")], DAY1);
    await keep(ann(), "fortrea:a", true);
    await keep(ann(), "fortrea:b", true);
    expect((await ann()("/api/clinics/off-list", "POST", { id: "fortrea-madison", off: true })).status).toBe(200);
    expect(await kept(ann())).toEqual({ openings: [], changed: 0, offList: 2 });
    // Only for the Member who took it off.
    await keep(bob(), "fortrea:a", true);
    expect((await kept(bob())).openings.map((o) => o.id)).toEqual(["fortrea:a"]);
    await ann()("/api/clinics/off-list", "POST", { id: "fortrea-madison", off: false });
    expect(await kept(ann())).toMatchObject({ offList: 0, openings: [{}, {}] });
  });
});

describe("a Member who leaves", () => {
  it("takes their Keeps, and their seen, with them", async () => {
    const carol = as(app, env, "carol@example.com");
    await read([entry("a"), entry("b")], DAY1);
    await keep(carol, "fortrea:a", true);
    await keep(carol, "fortrea:b", true);
    await keep(ann(), "fortrea:a", true);
    const members = (await carol<{ members: { id: string; email: string }[] }>("/api/members")).json.members;
    const carolId = members.find((m) => m.email === "carol@example.com")!.id;
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM keeps WHERE member_id = ?").bind(carolId).first<{ n: number }>())?.n).toBe(2);
    expect((await carol(`/api/members/${carolId}`, "DELETE")).status).toBe(204);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM keeps WHERE member_id = ?").bind(carolId).first<{ n: number }>())?.n).toBe(0);
    // Someone else's Keep stays.
    expect((await kept(ann())).openings.map((o) => o.id)).toEqual(["fortrea:a"]);
  });
});
