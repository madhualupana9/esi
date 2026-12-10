"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { OFFICE } from "@/data/site";
import { getMapEmbedUrl, getMapsOpenUrl } from "@/lib/maps";
import { ScrollTrigger } from "@/lib/gsap";

export function MapCard() {
  const cardRef = useRef<HTMLElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "400px" });
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearViewport || loaded || failed) return;
    const timeout = window.setTimeout(() => setFailed(true), 8000);
    return () => window.clearTimeout(timeout);
  }, [nearViewport, loaded, failed]);

  useEffect(() => {
    if (nearViewport) ScrollTrigger.refresh();
  }, [nearViewport]);

  return <figure className={`coverage-map-card${failed ? " is-fallback" : ""}`} ref={cardRef}>
    {nearViewport && !failed && <iframe
      className="coverage-map-iframe"
      src={getMapEmbedUrl()}
      title={`Map showing the Expert Air Systems service area in ${OFFICE.locality}, ${OFFICE.city}`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />}
    {!loaded && <div className={`coverage-map-skeleton${failed ? " is-fallback" : ""}`} aria-hidden="true">
      <span className="coverage-map-glow" />
      <MapPin size={40} strokeWidth={1.5} />
      {failed && <span className="coverage-map-fallback-copy">Map preview unavailable</span>}
    </div>}
    <a className="coverage-map-open" href={getMapsOpenUrl()} target="_blank" rel="noopener noreferrer">
      Open in Maps <ArrowUpRight size={16} />
    </a>
    <figcaption className="coverage-map-caption"><MapPin size={14} />{OFFICE.locality}, {OFFICE.city}</figcaption>
    {failed && <a className="coverage-map-fallback-action" href={getMapsOpenUrl()} target="_blank" rel="noopener noreferrer">View location in Google Maps <ArrowUpRight size={17} /></a>}
  </figure>;
}
