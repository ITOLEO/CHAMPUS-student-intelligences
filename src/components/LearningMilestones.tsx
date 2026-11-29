import { Check, Flag, Layers, Circle, Target, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useStore } from "../data/store";

function ProgressDial({ value }: { value: number }) {
  const center = 125;
  const radius = 100;
  const point = (angle: number) => {
    const radians = ((angle - 90) * Math.PI) / 180;
    return [center + radius * Math.cos(radians), center + radius * Math.sin(radians)];
  };
  const start = point(200);
  const endAngle = 200 + 320 * (value / 100);
  const end = point(endAngle);
  const arc = (finish: number) => {
    const [x, y] = point(finish);
    return `M ${start[0]} ${start[1]} A ${radius} ${radius} 0 ${finish - 200 > 180 ? 1 : 0} 1 ${x} ${y}`;
  };
  return (
    <div className="milestone-dial" role="meter" aria-label="Learning journey progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={`${value}% of learning milestones reached`}>
      <svg viewBox="0 0 250 250" aria-hidden="true">
        <path className="milestone-dial-track" d={arc(520)} />
        {value > 0 && <path className="milestone-dial-fill" d={arc(endAngle)} />}
        {value > 0 && <circle className="milestone-dial-comet" cx={end[0]} cy={end[1]} r="11" />}
      </svg>
      <strong>{value}<small>%</small></strong>
    </div>
  );
}

export function LearningMilestones({ dial = false }: { dial?: boolean }) {
  const s = useStore();
  const [activeMilestone, setActiveMilestone] = useState(2);
  const verified = new Set(
    s.evidence
      .filter((work) =>
        work.reviews.some((review) => review.decision === "Verified"),
      )
      .map((work) => work.indicator_id),
  );
  const milestones = [
    {
      title: "Record a skill reflection",
      count: s.reflections.length,
      icon: Target,
      to: "/skills",
      detail: "Reflect on a skill you are practising and record what you learned.",
    },
    {
      title: "Complete a practice resource",
      count: s.completed.length,
      icon: Layers,
      to: "/skills",
      detail: "Finish a practice resource that supports your course outcome.",
    },
    {
      title: "Submit evidence",
      count: s.evidence.length,
      icon: Flag,
      to: "/skills",
      detail: "Share work that demonstrates your skills and request feedback.",
    },
    {
      title: "Demonstrate a verified skill",
      count: verified.size,
      icon: Trophy,
      to: "/plan",
      detail: "Build a portfolio of skills verified through lecturer review.",
    },
  ];
  const stepsDone = milestones.filter((item) => item.count > 0).length;
  const progressPercent = Math.round((stepsDone / milestones.length) * 100);
  const next = milestones.find((item) => !item.count);
  return (
    <section className="panel milestones" aria-labelledby="milestones-title">
      <div className="milestones-heading">
        <div>
          <div className="overline">
            <Trophy size={15} /> Learning journey
          </div>
          <h2 id="milestones-title">
            {
              [
                "First steps",
                "Explorer",
                "Practitioner",
                "Portfolio builder",
                "Skill champion",
              ][stepsDone]
            }
          </h2>
        </div>
        <p>
          Level {stepsDone + 1} · {stepsDone * 25} XP
        </p>
      </div>
      {dial ? <ProgressDial value={progressPercent} /> : (
        <progress
          aria-label="Learning milestones reached"
          max={milestones.length}
          value={stepsDone}
        />
      )}
      <p>Earn 25 XP the first time you reach each milestone.</p>
      <ol className={dial ? "milestone-grid milestone-accordion" : "milestone-grid"}>
        {milestones.map(({ title, count, icon: Icon, to, detail }, index) => dial ? (
          <li key={title} className={index === activeMilestone ? "is-active" : ""}>
            <button type="button" className="milestone-accordion-trigger" aria-expanded={index === activeMilestone} aria-controls={`milestone-detail-${index}`} onMouseEnter={() => setActiveMilestone(index)} onFocus={() => setActiveMilestone(index)} onClick={() => setActiveMilestone(index)}>
              <span className="milestone-accordion-number">0{index + 1}</span>
              <span className="milestone-accordion-icon"><Icon size={28} /></span>
              <strong>{title}</strong>
            </button>
            <div id={`milestone-detail-${index}`} className="milestone-accordion-detail" aria-hidden={index !== activeMilestone}>
              <p>{detail}</p>
              <span>{count ? <><Check size={15} /> Reached</> : title === next?.title ? "Suggested next step" : <><Circle size={14} /> To do</>}</span>
              {index === activeMilestone && <Link to={to}>Explore milestone</Link>}
            </div>
          </li>
        ) : (
          <li key={title} className={count ? "reached" : ""}>
            <Icon size={20} />
            <Link to={to}>{title}</Link>
            <span>
              {count ? (
                <>
                  <Check size={14} /> Reached
                </>
              ) : title === next?.title ? (
                "Suggested next step"
              ) : (
                <>
                  <Circle size={13} /> To do
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
