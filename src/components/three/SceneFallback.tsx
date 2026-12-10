import { site } from "@/data/site";

export function SceneFallback() {
  return <div className="scene-fallback" role="img" aria-label={site.hero.imageAlt}>
    <div className="fallback-airflow fallback-airflow--one" />
    <div className="fallback-airflow fallback-airflow--two" />
    <div className="fallback-airflow fallback-airflow--three" />
    <div className="fallback-ac"><span /><i /><b /></div>
    <div className="fallback-floor" />
  </div>;
}
