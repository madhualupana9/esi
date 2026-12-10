"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, ChevronDown, Mail, Phone, Clock3 } from "lucide-react";
import { OFFICE, site } from "@/data/site";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { trackCall, trackDirections, trackWhatsApp } from "@/lib/analytics";
import { buildWhatsAppUrl, getDirectionsUrl } from "@/lib/maps";
import { CoverageIcon } from "./CoverageIcon";

export function CoverageAccordion() {
  const [openId, setOpenId] = useState<string | null>(site.coverage.defaultOpenId);
  const headerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { motionTier } = useLenis();
  const transition = motionTier === "full"
    ? { duration: 0.3, ease: "easeOut" as const }
    : { duration: 0.12, ease: "linear" as const };

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;
    if (event.key === "ArrowDown") nextIndex = (index + 1) % site.coverage.items.length;
    if (event.key === "ArrowUp") nextIndex = (index - 1 + site.coverage.items.length) % site.coverage.items.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = site.coverage.items.length - 1;
    if (nextIndex !== undefined) {
      event.preventDefault();
      headerRefs.current[nextIndex]?.focus();
    }
  };

  return <div className="coverage-accordion">
    {site.coverage.items.map((item, index) => {
      const isOpen = openId === item.id;
      const panelId = `coverage-panel-${item.id}`;
      const headerId = `coverage-header-${item.id}`;

      return <article className={`coverage-item${isOpen ? " is-open" : ""}`} data-id={item.id} key={item.id}>
        <h3 className="coverage-item-heading">
          <button
            ref={(element) => { headerRefs.current[index] = element; }}
            className="coverage-item-toggle"
            id={headerId}
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => setOpenId(isOpen ? null : item.id)}
            onKeyDown={(event) => moveFocus(event, index)}
          >
            <span className="coverage-icon-tile"><CoverageIcon name={item.icon} /></span>
            <span>{item.title}</span>
            <motion.span className="coverage-chevron" animate={{ rotate: isOpen ? 180 : 0 }} transition={transition} aria-hidden="true"><ChevronDown size={19} /></motion.span>
          </button>
        </h3>
        <motion.div
          className="coverage-panel"
          id={panelId}
          role="region"
          aria-labelledby={headerId}
          aria-hidden={!isOpen}
          inert={!isOpen}
          initial={false}
          animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0, y: isOpen && motionTier === "full" ? 0 : 4 }}
          transition={{ ...transition, y: { duration: motionTier === "full" ? 0.3 : 0 } }}
        >
          <div className="coverage-panel-content">
            {item.id === "office" && <div className="coverage-office-content">
              <address>
                {[OFFICE.streetAddress, OFFICE.locality, OFFICE.city, OFFICE.region, OFFICE.postalCode, OFFICE.country].filter(Boolean).join(", ")}
              </address>
              {OFFICE.hours && <p className="coverage-inline"><Clock3 size={16} />{OFFICE.hours}</p>}
              <a className="coverage-text-link" href={getDirectionsUrl()} target="_blank" rel="noopener noreferrer" onClick={() => trackDirections("coverage")}>
                Get directions <ArrowUpRight size={15} />
              </a>
              <p>{site.coverage.visitsNote}</p>
            </div>}
            {item.id === "areas" && <div className="coverage-areas-content">
              <ul className="coverage-area-chips">{site.coverage.areas.map((area) => <li key={area}>{area}</li>)}</ul>
              <p>{site.coverage.notListed}</p>
            </div>}
            {item.id === "customers" && <div className="coverage-customers-content">
              <ul className="coverage-check-list">
                {["Homeowners", "Apartments & gated communities", "Offices & shops", "Property managers"].map((customer) => <li key={customer}><Check size={16} />{customer}</li>)}
              </ul>
              <p>{site.coverage.brandsNote}</p>
            </div>}
            {item.id === "contact" && <div className="coverage-contact-content">
              <a href={OFFICE.phoneHref} onClick={() => trackCall("coverage")}><Phone size={16} />{OFFICE.phone}</a>
              <a href={buildWhatsAppUrl(site.coverage.whatsapp.message)} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsApp("coverage")}><span className="coverage-whatsapp-icon" aria-hidden="true">◉</span>WhatsApp</a>
              {OFFICE.email && <a href={`mailto:${OFFICE.email}`}><Mail size={16} />{OFFICE.email}</a>}
              {OFFICE.responseTime && <p>{OFFICE.responseTime}</p>}
            </div>}
          </div>
        </motion.div>
      </article>;
    })}
    <AnimatePresence initial={false}>
      {openId && <span className="sr-only" aria-live="polite" key={openId}>{site.coverage.items.find((item) => item.id === openId)?.title} details expanded</span>}
    </AnimatePresence>
  </div>;
}
