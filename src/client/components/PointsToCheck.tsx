import { useRef, useState } from "react";
import type { Profile } from "../../shared/api";
import { todayHere } from "../../shared/days";
import { factFor, pointsToCheck, type Point } from "../../shared/points";
import type { PastStudy } from "../../shared/waiting";
import { useData } from "../cache";
import { Link } from "../router";
import "../pages/alert.css";

const WHERE: Record<Point["kind"], string> = { include: "Under “you may be able to join if”", exclude: "Under “you can't join if”", other: "From what the study asks for" };

/**
 * A Trial's Points to check: its own lines about things the Member's Profile can hold, each with
 * the Member's fact beside it. The facts come from the Profile as it is now and are worked out in
 * the browser; nothing about them is stored with the Alert. No verdict is given.
 */
export function PointsToCheck({ text }: { text: string }) {
  const points = pointsToCheck(text);
  if (!points.length) return null;
  return <Points points={points} />;
}

function Points({ points }: { points: Point[] }) {
  const profile = useData<Profile>("/api/profile");
  const studies = useData<PastStudy[]>("/api/past-studies");
  // Facts are shown once both are there: a Past study still on its way must not read as "none".
  const facts = profile.data && studies.data ? { profile: profile.data, studies: studies.data } : null;
  const failed = (profile.data === null && !!profile.error) || (studies.data === null && !!studies.error);
  // The block stays drawn while the retry runs, so the button that has focus is not removed under it.
  const [retrying, setRetrying] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const again = async () => {
    if (retrying) return;
    setRetrying(true);
    await Promise.all([profile.data === null ? profile.reload() : null, studies.data === null ? studies.reload() : null]);
    setRetrying(false);
    // If the facts came, the block is gone: focus goes to the heading, not the page body.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) head.current?.focus();
    });
  };
  const now = todayHere();
  return (
    <section className="ap-points" aria-labelledby="ap-points-head">
      <h2 id="ap-points-head" className="ap-h2" tabIndex={-1} ref={head}>
        Points to check
      </h2>
      {failed || retrying ? (
        <div className="ap-factfail" role="alert">
          <p>{retrying ? "Loading your own facts…" : "Couldn't load your own facts."}</p>
          <button type="button" className="btn quiet" aria-busy={retrying || undefined} onClick={() => void again()}>
            Try again
          </button>
        </div>
      ) : (
        <p className="ap-small">
          Lines from the study's own rules that touch something in <Link to="/profile">your profile</Link>, with your own fact beside each. GuineaPing doesn't compare them: read the study's line against your fact. Only the study team can say whether you qualify.
        </p>
      )}
      <ul className="ap-point-list">
        {points.map((point, i) => (
          <li key={i}>
            <p className="ap-where">{WHERE[point.kind]}</p>
            <p className="ap-line">{point.line}</p>
            {facts &&
              point.topics.map((topic) => {
                const fact = factFor(topic, facts.profile, facts.studies, now);
                return (
                  <p key={topic} className={fact.missing ? "ap-fact ap-missing" : "ap-fact"}>
                    {fact.missing ? <Link to={topic === "study" ? "/waiting" : "/profile"}>{fact.text}</Link> : fact.text}
                  </p>
                );
              })}
          </li>
        ))}
      </ul>
    </section>
  );
}
