import { WorkflowGuide, featureEntry } from "../components/WorkflowGuide";
import { ArrowRight, Compass } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { featureGroups, featurePath } from "../components/features";
import { Empty, Notice } from "../components/Layout";
import { HoverPhoto } from "../components/HoverPhoto";
import { useStore } from "../data/store";

export function FeaturePage() {
  const { id } = useParams();
  const { user, authLoading } = useStore();
  if (authLoading)
    return (
      <main id="main" className="wrap section">
        <Notice>Checking your session…</Notice>
      </main>
    );
  if (user) return <Navigate replace to="/overview" />;
  const group = featureGroups.find((item) =>
    item.features.some((feature) => feature.id === id),
  );
  const feature = group?.features.find((item) => item.id === id);
  if (!feature || !group)
    return (
      <main id="main" className="wrap section">
        <Empty
          title="Feature not found"
          text="Choose a feature from the menu to continue."
        />
      </main>
    );
  const Icon = feature.icon;
  return (
    <main id="main" className="section feature-page">
      <div className="feature-page-hero">
        <div>
          <div className="overline">
            <Icon size={19} /> {group.title}
          </div>
          <h1 className="page-title">{feature.title}</h1>
          <p className="lede">{feature.description}</p>
          <Link className="btn primary" to={featureEntry(feature).to}>
            {featureEntry(feature).label}
            <ArrowRight size={17} />
          </Link>
        </div>
        <HoverPhoto photo={group.image} className="feature-photo" />
      </div>
      <div className="wrap">
      <WorkflowGuide key={feature.id} choices={group.features} initial={feature} detail />
      <nav aria-label="Related features" className="feature-related">
        <h2>
          <Compass size={19} /> Explore related features
        </h2>
        <div className="related-viewport" key={id}>
          <div className="related-track">
            {[false, true].map((copy) => (
              <div
                className="related-sequence"
                key={String(copy)}
                aria-hidden={copy || undefined}
              >
                {group.features
                  .filter((item) => item.id !== id)
                  .map((item) => (
                    <Link
                      to={featurePath(item.id)}
                      key={item.id}
                      tabIndex={copy ? -1 : undefined}
                    >
                      <img
                        src={"/images/features/" + item.id + ".webp"}
                        alt=""
                        loading="lazy"
                      />
                      <span>
                        {item.title}
                        <ArrowRight size={18} />
                      </span>
                    </Link>
                  ))}
              </div>
            ))}
          </div>
        </div>
      </nav>
      </div>
    </main>
  );
}
