import { site } from "@/data/site";

export function SceneFallback({ displayTemp = 24 }: { displayTemp?: number }) {
  return <div className="scene-fallback" role="img" aria-label={site.hero.imageAlt}>
    <div className="fallback-airflow fallback-airflow--one" />
    <div className="fallback-airflow fallback-airflow--two" />
    <div className="fallback-airflow fallback-airflow--three" />
    <div className="fallback-ac"><span /><i /><b /><strong>{displayTemp}°C</strong></div>
    <div className="fallback-floor" />
  </div>;
}
