import { site } from "@/data/site";
import { CoverageAccordion } from "./CoverageAccordion";
import { MapCard } from "./MapCard";
import { WhatsAppLocationCard } from "./WhatsAppLocationCard";

export function ServiceCoverage() {
  return <section className="service-coverage" id="coverage" aria-labelledby="coverage-title">
    <div className="coverage-aurora coverage-aurora--cyan" aria-hidden="true" />
    <div className="coverage-aurora coverage-aurora--blue" aria-hidden="true" />
    <div className="wrap coverage-wrap">
      <div className="coverage-heading">
        <div className="coverage-heading-title">
          <p className="section-label"><span />{site.coverage.eyebrow}</p>
          <h2 id="coverage-title">{site.coverage.title}</h2>
        </div>
        <p className="coverage-intro">{site.coverage.intro}</p>
      </div>
      <div className="coverage-grid">
        <div className="coverage-left-column">
          <CoverageAccordion />
          <WhatsAppLocationCard />
        </div>
        <MapCard />
      </div>
    </div>
  </section>;
}
