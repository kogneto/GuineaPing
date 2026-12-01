import { describe, expect, it } from "vitest";
import type { Near, Trial } from "../shared/api";
import { changesFor } from "./updates";

const trial = (locations: string[]): Trial => ({ nctId: "NCT00000001", title: "A trial", summary: "", firstPosted: "2026-11-20", status: "RECRUITING", phases: [], conditions: [], sponsor: "", minimumAge: "", maximumAge: "", url: "", locations });
const cambridge: Near = { zip: "02139", miles: 25, lat: 42.3647, lon: -71.1042 };
const site = (place: string, lat: number, lon: number) => ({ place: `${place}, United States`, short: place, lat, lon });
// A site at the very point the ZIP code is measured from: 0 miles away.
const onTheSpot = site("Cambridge, Massachusetts", cambridge.lat, cambridge.lon);

describe("a new site near a Member", () => {
  it("is told when it is within the distance, here at 0 miles", () => {
    expect(changesFor(trial([]), trial([onTheSpot.place]), [onTheSpot], [cambridge])).toEqual(["New site near you: Cambridge, Massachusetts (under 1 mi)"]);
  });
  it("is never near a place that sets no distance, however close", () => {
    expect(changesFor(trial([]), trial([onTheSpot.place]), [onTheSpot], [{ ...cambridge, miles: null }])).toEqual([]);
  });
  it("is still near by another place that does set one", () => {
    const home: Near = { zip: "02138", miles: 10, lat: 42.38, lon: -71.13 };
    expect(changesFor(trial([]), trial([onTheSpot.place]), [onTheSpot], [{ ...cambridge, miles: null }, home])).toEqual(["New site near you: Cambridge, Massachusetts (2 mi)"]);
  });
});
