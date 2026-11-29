import { useState } from "react";
import { Link } from "react-router-dom";
import { ListChecks } from "lucide-react";
import { featureGroups, featurePath } from "./features";

export function featureEntry(feature: Feature) {
  if (feature.id === "opportunity-hub") return { to: feature.route, label: "Browse opportunities" };
  if (feature.id === "program-guide") return { to: feature.route, label: "Open course guide" };
  return { to: "/sign-in?next=" + encodeURIComponent(feature.route), label: "Sign in to continue" };
}

type Feature = (typeof featureGroups)[number]["features"][number];

export function WorkflowGuide({ choices, initial = choices[0], detail = false, logoMarquee = false }: {
  choices: Feature[];
  initial?: Feature;
  detail?: boolean;
  logoMarquee?: boolean;
}) {
  const [selected, setSelected] = useState(initial);
  const Icon = selected.icon;
  return (
    <section className={detail ? "guide-section" : "guide-section wrap"} aria-labelledby="guide-title">
      <h2 id="guide-title">How it works</h2>
      <div className="workflow-window">
        <div
          className="guide-choices window-bar"
          role="group"
          aria-label="Choose a feature"
        >
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {choices.map((feature) => {
            const FeatureIcon = feature.icon;
            return (
              <button
                type="button"
                key={feature.id}
                aria-pressed={selected.id === feature.id}
                aria-controls="guide-panel"
                onClick={() => setSelected(feature)}
              >
                <FeatureIcon size={20} />
                <span>{feature.title}</span>
              </button>
            );
          })}
        </div>
        <div id="guide-panel" className="guide-panel" aria-live="polite">
          <div className="guide-column">
            <small>Feature overview</small>
            <div className="guide-panel-heading">
              <Icon size={24} />
              <h3>{selected.title}</h3>
            </div>
            <p>{selected.description}</p>
            <p>{selected.example}</p>
          </div>
          <div className="guide-column">
            <small>Workflow</small>
            <h3>How to use it</h3>
            <ol>
              {selected.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <details key={selected.id}>
              <summary>What to expect</summary>
              <p>{selected.result}</p>
            </details>
            <Link className="feature-action" to={detail && selected.id === initial.id ? featureEntry(selected).to : featurePath(selected.id)}>
              <ListChecks size={17} /> {detail && selected.id === initial.id ? featureEntry(selected).label : "Explore " + selected.title}
            </Link>
          </div>
        </div>
      </div>
      {logoMarquee && (
        <div className="guide-logo-marquee" aria-hidden="true">
          <div className="guide-logo-track">
            {[0, 1].map((copy) => (
              <div className="guide-logo-set" key={copy}>
                {Array.from({ length: 6 }, (_, index) => (
                  <img key={index} src="/champus-wordmark.png" alt="" draggable="false" />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
