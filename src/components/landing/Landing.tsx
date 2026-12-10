"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { GlassCard } from "@/components/ui/GlassCard";
import { ServiceCoverage } from "@/components/sections/ServiceCoverage/ServiceCoverage";
import { LandingEffects } from "@/components/landing/LandingEffects";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgePercent,
  CalendarDays,
  ChevronDown,
  CircleCheck,
  Gauge,
  MapPin,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
  UserRound,
  Wind,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { site } from "@/data/site";
import { trackBookClick, trackCall, trackWhatsApp } from "@/lib/analytics";
import { phoneHref, whatsappHref } from "@/lib/constants";
import { bookingSchema, type BookingFormInput, type BookingInput } from "@/lib/schema";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => <div className="scene-loading" aria-hidden="true" />,
});
const CutawayScene = dynamic(() => import("@/components/three/CutawayScene"), {
  ssr: false,
  loading: () => <div className="cutaway-placeholder" aria-hidden="true" />,
});

const iconMap = {
  zap: Zap,
  shield: ShieldCheck,
  tag: BadgePercent,
  pin: MapPin,
  wind: Wind,
  install: ArrowDownRight,
  tools: Wrench,
  gauge: Gauge,
  calendar: CalendarDays,
  user: UserRound,
  search: Search,
  wrench: Wrench,
  check: ShieldCheck,
};

function BrandMark({ footer = false }: { footer?: boolean }) {
  return (
    <a className={`brand-mark${footer ? " brand-mark--light" : ""}`} href="#home" aria-label={site.accessibility.logo}>
      <span className="brand-symbol" aria-hidden="true"><Wind size={25} strokeWidth={2.8} /></span>
      <span className="brand-copy"><strong>{site.brand.split(" ")[0]}</strong><em>{site.brand.split(" ").slice(1).join(" ")}</em></span>
    </a>
  );
}

function SectionLabel({ children, light = false }: { children: string; light?: boolean }) {
  return <p className={`section-label${light ? " section-label--light" : ""}`}><span />{children}</p>;
}

function PrimaryButton({ children, onClick, className = "", type = "button" }: { children: ReactNode; onClick: () => void; className?: string; type?: "button" | "submit" }) {
  const x = useSpring(useMotionValue(0), { stiffness: 280, damping: 22 });
  const y = useSpring(useMotionValue(0), { stiffness: 280, damping: 22 });
  const { motionTier } = useLenis();

  return <motion.button
    className={`button button-primary ${className}`}
    type={type}
    onClick={onClick}
    data-cursor="book"
    style={{ x, y }}
    whileTap={{ scale: 0.97 }}
    onPointerMove={(event) => {
      if (motionTier !== "full" || !window.matchMedia("(pointer: fine)").matches) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - bounds.left - bounds.width / 2) * 0.12);
      y.set((event.clientY - bounds.top - bounds.height / 2) * 0.12);
    }}
    onPointerLeave={() => { x.set(0); y.set(0); }}
  >{children}</motion.button>;
}

function Header() {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (latest) => setScrolled(latest > 28));

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) setActive(current.target.id);
    }, { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.2, 0.5, 0.8] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const openMenu = () => menuRef.current?.showModal();
  const closeMenu = () => menuRef.current?.close();

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="header-inner wrap">
        <BrandMark />
        <nav className="desktop-nav" aria-label={site.navigationLabels.main}>
          {site.navigation.map((item) => "children" in item ? (
            <div className="nav-dropdown" key={item.href}>
              <button className={`nav-link nav-link--dropdown${active === "services" ? " is-active" : ""}`} type="button" aria-expanded={servicesOpen} onClick={() => setServicesOpen((open) => !open)} onMouseEnter={() => setServicesOpen(true)}>
                {active === "services" && <motion.span className="nav-active-pill" layoutId="nav-pill" transition={{ type: "spring", stiffness: 460, damping: 35 }} />}
                <span>{item.label}</span><ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {servicesOpen && <motion.div className="dropdown-panel" initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.98 }} transition={{ duration: 0.18 }} onMouseLeave={() => setServicesOpen(false)}>
                  {site.services.map((service) => <a href="#services" key={service.title} onClick={() => setServicesOpen(false)}>{service.title}<ArrowRight size={14} /></a>)}
                </motion.div>}
              </AnimatePresence>
            </div>
          ) : <a className={`nav-link${active === item.href.slice(1) ? " is-active" : ""}`} href={item.href} key={item.href}>
            {active === item.href.slice(1) && <motion.span className="nav-active-pill" layoutId="nav-pill" transition={{ type: "spring", stiffness: 460, damping: 35 }} />}
            <span>{item.label}</span>
          </a>)}
        </nav>
        <div className="header-actions">
          <a className="header-phone" href={phoneHref} onClick={trackCall}><Phone size={16} fill="currentColor" /><span>{site.phone}</span></a>
          <a className="whatsapp-button" href={whatsappHref} target="_blank" rel="noreferrer" aria-label={site.accessibility.whatsapp} onClick={trackWhatsApp}>
            <span className="whatsapp-glyph" aria-hidden="true">◉</span>
          </a>
          <button className="menu-trigger" type="button" aria-label={site.accessibility.openMenu} onClick={openMenu}><Menu size={24} /></button>
        </div>
      </div>
      <dialog ref={menuRef} className="mobile-menu-dialog">
        <div className="mobile-menu-top"><BrandMark /><button className="icon-button" type="button" aria-label={site.accessibility.closeMenu} onClick={closeMenu}><X /></button></div>
        <nav aria-label={site.navigationLabels.mobile} className="mobile-nav">
          {site.navigation.map((item, index) => <motion.a href={item.href} key={item.href} onClick={closeMenu} initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.055, duration: 0.24 }}>{item.label}<ArrowRight size={17} /></motion.a>)}
        </nav>
        <a className="mobile-menu-call" href={phoneHref} onClick={trackCall}><Phone size={18} />{site.phone}</a>
      </dialog>
    </header>
  );
}

function Hero({ onBook, heroRef }: { onBook: () => void; heroRef: RefObject<HTMLElement | null> }) {
  return (
    <section className="hero" id="home" ref={heroRef}>
      <div className="hero-backdrop" aria-hidden="true"><span /><span /><span /></div>
      <div className="hero-content wrap">
        <div className="hero-copy">
          <div className="hero-badge"><Snowflake size={17} />{site.hero.badge}</div>
          <h1>{site.hero.headlineLines.map((line) => <span className="hero-title-line" key={line}>{line}</span>)} <em>{site.hero.highlight}</em></h1>
          <p className="hero-description">{site.hero.description}</p>
          <div className="hero-actions">
            <PrimaryButton onClick={onBook}>{site.hero.primaryAction}<ArrowRight size={19} /></PrimaryButton>
            <a className="button button-outline" href={phoneHref} onClick={trackCall}><Phone size={18} fill="currentColor" />{site.hero.callAction}</a>
          </div>
          <div className="hero-proof">
            <div className="customer-proof">
              <div className="avatar-stack" aria-hidden="true"><span>RK</span><span>SR</span><span>MV</span><span>AR</span></div>
              <div><strong data-count="5000" data-suffix="+">{site.hero.customers}</strong><small>{site.hero.customersCaption}</small></div>
            </div>
            <span className="proof-divider" />
            <div className="rating-proof"><Star size={28} /><div><strong data-count="4.8" data-suffix="/5" data-decimals="1">{site.hero.rating}</strong><small>{site.hero.ratingCaption}</small></div></div>
          </div>
        </div>
        <div className="hero-stage"><HeroScene /><div className="experience-badge"><span className="badge-laurel" aria-hidden="true">✳</span><strong>{site.hero.experience}</strong><small>{site.hero.experienceCaption}</small></div></div>
      </div>
    </section>
  );
}

function TrustStrip() {
  return (
    <div className="trust-wrap wrap" aria-label={site.navigationLabels.serviceBenefits}>
      <ul className="trust-strip">
        {site.trust.map((item) => {
          const Icon = iconMap[item.icon];
          return <li key={item.title}><Icon size={27} strokeWidth={1.7} /><span><strong>{item.title}</strong><small>{item.caption}</small></span></li>;
        })}
      </ul>
    </div>
  );
}

function ServiceMarquee() {
  const services = ["AC Service", "Refrigerator Repair", "Washing Machine", "Geyser", "Same Day Service", "90-Day Warranty"];

  return <section className="service-marquee" aria-label="AC service, appliance repair, same-day service, and warranty">
    <div className="marquee-viewport"><div className="marquee-track">
      {[0, 1].map((copy) => <div className="marquee-set" key={copy} aria-hidden="true">{services.map((service) => <span key={service}>{service}<i aria-hidden="true">✻</i></span>)}</div>)}
    </div></div>
  </section>;
}

function OfferArtwork({ kind }: { kind: string }) {
  if (kind === "install") return <div className="mini-ac mini-ac--angle"><span /><i /></div>;
  if (kind === "tools") return <div className="offer-tools"><div className="mini-ac"><span /><i /></div><Wrench size={42} /></div>;
  if (kind === "gauge") return <div className="gauge-art"><div><span>72</span></div><div><span>124</span></div><i /><i /></div>;
  return <div className="mini-ac"><span /><i /></div>;
}

function Offers({ onBook }: { onBook: () => void }) {
  return (
    <section className="content-section offers-section" id="packages">
      <div className="wrap section-stack">
        <div className="section-head">
          <div className="section-intro">
            <SectionLabel>{site.offersIntro.eyebrow}</SectionLabel>
            <h2>{site.offersIntro.title}</h2>
            <p>{site.offersIntro.description}</p>
          </div>
          <a className="button button-outline button-small" href="#contact">{site.offersIntro.action}<ArrowRight size={17} /></a>
        </div>
        <div className="offer-grid">
          {site.offers.map((offer) => (
            <article className={`offer-card glass${"featured" in offer && offer.featured ? " offer-card--featured" : ""}`} key={offer.title}>
              {"featured" in offer && offer.featured && <span className="offer-ribbon">{site.offersIntro.featuredLabel}</span>}
              <div className={`offer-art offer-art--${offer.icon}`}><OfferArtwork kind={offer.icon} /></div>
              <div className="offer-content">
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                <strong className="offer-price">{offer.price}</strong>
                <small className="offer-unit">{offer.unit}</small>
                <PrimaryButton className="button-card" onClick={onBook}>{site.offersIntro.bookAction}<ArrowRight size={16} /></PrimaryButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceArtwork({ icon }: { icon: string }) {
  if (icon === "fridge") return <div className="appliance appliance-fridge"><span /><i /><b /></div>;
  if (icon === "washer") return <div className="appliance appliance-washer"><span /><i /><b /></div>;
  if (icon === "geyser") return <div className="appliance appliance-geyser"><span /><i /><b /></div>;
  return <div className="appliance appliance-ac"><span /><i /><b /></div>;
}

function Services() {
  return (
    <section className="content-section services-section" id="services">
      <div className="wrap section-stack">
        <div className="section-head">
          <div className="section-intro">
            <SectionLabel>{site.servicesIntro.eyebrow}</SectionLabel>
            <h2>{site.servicesIntro.title}</h2>
            <p>{site.servicesIntro.description}</p>
          </div>
        </div>
        <div className="service-grid">
          {site.services.map((service, index) => <a className={`service-card glass service-card--${index + 1}`} href="#contact" key={service.title}>
            <div className={`service-art service-art--${service.icon}`}><ServiceArtwork icon={service.icon} /></div>
            <div className="service-card-caption"><span><strong>{service.title}</strong><small>{service.description}</small></span><span className="service-arrow"><ArrowRight size={19} /></span></div>
          </a>)}
        </div>
      </div>
    </section>
  );
}

function Maintenance() {
  return (
    <section className="maintenance-section wrap" id="why-us">
      <div className="maintenance-copy">
        <SectionLabel light>{site.maintenance.eyebrow}</SectionLabel>
        <h2>{site.maintenance.title}</h2>
        <p>{site.maintenance.description}</p>
      </div>
      <div className="maintenance-art" aria-hidden="true">
        <div className="maintenance-glow" />
        <CutawayScene />
      </div>
      <ul className="maintenance-benefits">
        {site.maintenance.benefits.map((benefit, index) => {
          const Icon = [Snowflake, Wind, CalendarDays, Sparkles][index];
          return <li key={benefit}><Icon size={23} /><span>{benefit}</span></li>;
        })}
      </ul>
    </section>
  );
}

function Process() {
  return (
    <section className="content-section process-section">
      <div className="wrap section-stack">
        <div className="section-head">
          <div className="section-intro">
            <SectionLabel>{site.processIntro.eyebrow}</SectionLabel>
            <h2>{site.processIntro.title}</h2>
          </div>
        </div>
        <div className="process-steps-wrap">
          <svg className="process-connector process-connector--desktop" viewBox="0 0 1000 2" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1H1000" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          <svg className="process-connector process-connector--mobile" viewBox="0 0 2 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M1 0V1000" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          <ol className="process-steps">
            {site.steps.map((step, index) => {
              const Icon = iconMap[step.icon];
              return <li key={step.title}><span className="step-icon"><Icon size={24} /></span><strong><span>{index + 1}.</span> {step.title}</strong><small>{step.description}</small></li>;
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const { motionTier } = useLenis();
  const prefersReducedMotion = motionTier !== "full";
  const reviews = Array.from({ length: 3 }, (_, index) => site.reviews[(active + index) % site.reviews.length]);

  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % site.reviews.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const move = (direction: number) => setActive((current) => (current + direction + site.reviews.length) % site.reviews.length);

  return (
    <section className="content-section reviews-section" id="reviews">
      <div className="wrap section-stack reviews-layout">
        <div className="section-head reviews-head">
          <div className="section-intro reviews-intro">
            <SectionLabel>{site.reviewsIntro.eyebrow}</SectionLabel>
            <h2>{site.reviewsIntro.title}</h2>
            <div className="review-score glass">
              <strong>{site.hero.rating}</strong>
              <span><span className="review-stars" aria-label={site.reviewsRatingLabel}>★★★★★</span><small>{site.hero.customers} {site.hero.customersCaption.toLowerCase()}</small></span>
            </div>
          </div>
          <div className="review-controls">
            <button className="round-arrow" type="button" onClick={() => move(-1)} aria-label={site.reviewsIntro.previous}><ArrowLeft size={19} /></button>
            <button className="round-arrow" type="button" onClick={() => move(1)} aria-label={site.reviewsIntro.next}><ArrowRight size={19} /></button>
          </div>
        </div>
        <div className="review-carousel" aria-label={site.accessibility.carousel} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active} className="review-grid" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: prefersReducedMotion ? 0 : 0.22 }} drag={motionTier === "full" ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.22} onDragEnd={(_, info) => { if (info.offset.x < -60) move(1); else if (info.offset.x > 60) move(-1); }}>
              {reviews.map((review) => <article className="glass review-card" key={review.name}>
                <div className="review-head"><span className={`review-avatar review-avatar--${review.tone}`}>{review.initials}</span><div><strong>{review.name}</strong><small className="review-stars" aria-label={site.reviewsRatingLabel}>{Array.from({ length: 5 }, (_, star) => <motion.span key={star} aria-hidden="true" initial={{ color: "#bdc8db" }} animate={{ color: "#f5af14" }} transition={{ delay: star * 0.07, duration: 0.18 }}>★</motion.span>)}</small></div><span className="review-check"><CircleCheck size={17} /></span></div>
                <p>“{review.quote}”</p>
                <small className="review-service">{review.service}</small>
              </article>)}
            </motion.div>
          </AnimatePresence>
          <div className="review-dots" aria-label={site.reviewDotsLabel}>
            {site.reviews.map((review, index) => <button type="button" key={review.name} className={index === active ? "is-active" : ""} aria-label={`${site.reviewSetLabel} ${index + 1}`} aria-pressed={index === active} onClick={() => setActive(index)}>{index === active && <motion.span layoutId="review-active-dot" />}</button>)}
          </div>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="content-section faq-section" id="faqs">
      <div className="wrap faq-layout">
        <aside className="faq-aside">
          <div className="section-intro">
            <SectionLabel>{site.faqIntro.eyebrow}</SectionLabel>
            <h2>{site.faqIntro.title}</h2>
            <p>{site.faqIntro.description}</p>
            <a href={phoneHref} className="faq-contact" onClick={trackCall}><Phone size={16} />{site.phone}</a>
          </div>
          <div className="faq-help"><strong>{site.faqIntro.helpTitle}</strong><span>{site.faqIntro.helpDescription}</span><a href={phoneHref} onClick={trackCall}><Phone size={15} />{site.phone}</a></div>
        </aside>
        <GlassCard className="faq-list">
          {site.faqs.map((faq, index) => <div className={`faq-item${open === index ? " is-open" : ""}`} key={faq.question}>
            <button type="button" aria-expanded={open === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpen((current) => current === index ? -1 : index)}>
              <span className="faq-question-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span className="faq-question-text">{faq.question}</span><motion.span className={`faq-plus${open === index ? " is-open" : ""}`} aria-hidden="true" animate={{ rotate: open === index ? 45 : 0 }} transition={{ duration: 0.18 }}>+</motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === index && <motion.div id={`faq-answer-${index}`} className="faq-answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24, ease: "easeOut" }}>
                <p>{faq.answer}</p>
              </motion.div>}
            </AnimatePresence>
          </div>)}
        </GlassCard>
      </div>
    </section>
  );
}

function CharminarArtwork() {
  return (
    <svg className="charminar-art" viewBox="0 0 390 250" role="img" aria-label="Illustration of Hyderabad’s Charminar">
      <path d="M0 232h390v18H0zM16 224h20v-44h15v44h12v-65h13v65h10v-50h20v50h12v-76h17v76h12v-95h22v95h13v-77h18v77h16v-55h22v55h11v-72h17v72h14v-91h21v91h13v-65h19v65h15v-49h22v49h12v-75h18v75h14v-39h15v39h13v-52h17v52" fill="currentColor" opacity=".35" />
      <path d="M116 222V116h16V88h12V59h9v29h12v28h16v106zm38-58a12 12 0 1 0 24 0 12 12 0 0 0-24 0zm-7-71h43m-48 23h53m-61 93h69m-73 14h77" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M126 88h49M143 58h17M149 43h5v16h-5zM167 43h5v16h-5zM130 113h44" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M0 231c50-28 91-12 131-25 45-15 79-16 126-2 39 12 86 1 133-16v62H0z" fill="currentColor" opacity=".18" />
    </svg>
  );
}

function FinalCTA({ onBook }: { onBook: () => void }) {
  return (
    <section className="final-cta" id="contact">
      <div className="cta-skyline" aria-hidden="true"><CharminarArtwork /></div>
      <div className="wrap cta-inner">
        <div className="cta-copy"><span className="cta-kicker">{site.area}</span><h2>{site.cta.title}</h2><p>{site.cta.description}</p></div>
        <div className="cta-actions">
          <PrimaryButton className="button-cta" onClick={onBook}>{site.cta.action}<ArrowRight size={19} /></PrimaryButton>
          <a className="cta-round cta-call" href={phoneHref} aria-label={site.cta.callLabel} onClick={trackCall}><Phone size={21} fill="currentColor" /></a>
          <a className="cta-round cta-whatsapp" href={whatsappHref} target="_blank" rel="noreferrer" aria-label={site.cta.whatsappLabel} onClick={trackWhatsApp}><span aria-hidden="true">◉</span></a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-main">
        <div className="footer-brand"><BrandMark footer /><p>{site.footer.description}</p><span className="footer-area"><MapPin size={15} />{site.area}</span></div>
        <div className="footer-column"><h3>{site.footer.quickLinks}</h3>{site.navigation.filter((item) => !("children" in item)).slice(0, 5).map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}</div>
        <div className="footer-column"><h3>{site.footer.servicesTitle}</h3>{site.services.map((service) => <a href="#services" key={service.title}>{service.title}</a>)}</div>
        <div className="footer-column footer-contact"><h3><a href="#coverage">{site.footer.contactTitle}</a></h3><a href={phoneHref} onClick={trackCall}><Phone size={16} />{site.phone}</a><a href={whatsappHref} target="_blank" rel="noreferrer" onClick={trackWhatsApp}><span className="footer-chat" aria-hidden="true">◉</span>WhatsApp</a><span><MapPin size={16} />{site.area}</span></div>
      </div>
      <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} {site.footer.copyright}</span><span>{site.footer.serviceAreaLabel}: {site.area}</span></div>
    </footer>
  );
}

function BookingDialog({ onClose }: { onClose: () => void }) {
  const { motionTier } = useLenis();
  const prefersReducedMotion = motionTier !== "full";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState("");
  const [minimumDate, setMinimumDate] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<BookingFormInput, unknown, BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { name: "", phone: "", service: "", date: "", time: "", address: "", notes: "" },
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    setMinimumDate(new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10));
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const submit = async (values: BookingInput) => {
    setServerError("");
    try {
      const response = await fetch("/api/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      if (!response.ok) throw new Error("Booking request failed");
      setSubmitted(true);
    } catch {
      setServerError(site.form.error);
    }
  };

  const fieldError = (name: keyof BookingInput) => errors[name]?.message ? <span className="field-error" id={`${name}-error`}>{errors[name]?.message}</span> : null;

  return (
    <dialog ref={dialogRef} className="booking-dialog" onClose={onClose} aria-labelledby="booking-title">
      <button className="dialog-close icon-button" type="button" aria-label={site.form.close} onClick={() => dialogRef.current?.close()}><X size={21} /></button>
      <AnimatePresence mode="wait" initial={false}>
        {submitted ? <motion.div className="booking-success" key="success" initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}>
          <motion.svg className="success-icon" viewBox="0 0 48 48" aria-hidden="true"><motion.path d="M12 24.5l8 8L36 16" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: prefersReducedMotion ? 0 : .55, delay: .12 }} /></motion.svg><h2 id="booking-title">{site.form.successTitle}</h2><p>{site.form.successMessage}</p><button className="button button-primary" type="button" onClick={() => dialogRef.current?.close()}>{site.form.close}</button>
        </motion.div> : <motion.div className="booking-form-wrap" key="form" initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}>
          <span className="form-kicker"><CalendarDays size={16} />{site.area}</span><h2 id="booking-title">{site.form.title}</h2><p className="form-description">{site.form.description}</p>
          <form onSubmit={handleSubmit(submit)} noValidate>
            <div className="form-grid">
              <label className="form-field"><span>{site.form.name}</span><input autoComplete="name" {...register("name")} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} />{fieldError("name")}</label>
              <label className="form-field"><span>{site.form.phone}</span><input type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder={site.form.phonePlaceholder} {...register("phone")} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} />{fieldError("phone")}</label>
              <label className="form-field form-field--wide"><span>{site.form.service}</span><select {...register("service")} aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? "service-error" : undefined}><option value="">{site.form.service}</option>{site.form.serviceOptions.map((service) => <option key={service} value={service}>{service}</option>)}</select>{fieldError("service")}</label>
              <label className="form-field"><span>{site.form.date}</span><input type="date" min={minimumDate} {...register("date")} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "date-error" : undefined} />{fieldError("date")}</label>
              <label className="form-field"><span>{site.form.time}</span><select {...register("time")} aria-invalid={Boolean(errors.time)} aria-describedby={errors.time ? "time-error" : undefined}><option value="">{site.form.time}</option>{site.form.timeOptions.map((time) => <option key={time} value={time}>{time}</option>)}</select>{fieldError("time")}</label>
              <label className="form-field form-field--wide"><span>{site.form.address}</span><input autoComplete="street-address" {...register("address")} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? "address-error" : undefined} />{fieldError("address")}</label>
              <label className="form-field form-field--wide"><span>{site.form.notes}</span><textarea rows={3} {...register("notes")} /></label>
            </div>
            {serverError && <p className="form-server-error" role="alert">{serverError}</p>}
            <button className="button button-primary form-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? <><span className="loading-spinner" />{site.form.submitting}</> : <>{site.form.submit}<ArrowRight size={18} /></>}</button>
          </form>
        </motion.div>}
      </AnimatePresence>
    </dialog>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);
  const { scrollTo } = useLenis();

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, []);

  return <AnimatePresence>{visible && <motion.button className="back-to-top glass" type="button" aria-label="Back to top" initial={{ opacity: 0, y: 12, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.9 }} onClick={() => scrollTo(0)}><ArrowUp size={19} /></motion.button>}</AnimatePresence>;
}

function CustomCursor() {
  const { reducedMotion } = useLenis();
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState("");
  const [moved, setMoved] = useState(false);
  const cursorX = useSpring(useMotionValue(-100), { stiffness: 420, damping: 34, mass: 0.3 });
  const cursorY = useSpring(useMotionValue(-100), { stiffness: 420, damping: 34, mass: 0.3 });

  useEffect(() => {
    const pointerQuery = window.matchMedia("(pointer: fine)");
    const sync = () => setEnabled(pointerQuery.matches && !reducedMotion);
    sync();
    pointerQuery.addEventListener("change", sync);
    return () => pointerQuery.removeEventListener("change", sync);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return;
    const move = (event: PointerEvent) => {
      cursorX.set(event.clientX);
      cursorY.set(event.clientY);
      const target = (event.target as HTMLElement).closest<HTMLElement>("a, button, [data-cursor]");
      setHovered(target?.dataset.cursor === "book" ? "Book" : target ? "interactive" : "");
      setMoved(true);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [cursorX, cursorY, enabled]);

  if (!enabled) return null;
  return <motion.div className={`custom-cursor${hovered ? " is-hovered" : ""}${hovered === "Book" ? " is-book" : ""}`} aria-hidden="true" style={{ x: cursorX, y: cursorY, opacity: moved ? 1 : 0 }}>
    <span className="custom-cursor-dot" />
    <span className="custom-cursor-ring">{hovered === "Book" && <small>Book</small>}</span>
  </motion.div>;
}

export default function Landing() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [showStickyBooking, setShowStickyBooking] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const { scrollTo } = useLenis();

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setShowStickyBooking(!entry.isIntersecting), { threshold: 0.05 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleAnchor = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const target = anchor?.getAttribute("href");
      if (!target || target === "#" || !document.querySelector(target)) return;
      event.preventDefault();
      scrollTo(target);
    };
    document.addEventListener("click", handleAnchor);
    return () => document.removeEventListener("click", handleAnchor);
  }, [scrollTo]);

  const openBooking = () => {
    trackBookClick();
    setBookingOpen(true);
  };

  return (
    <>
      <Header />
      <main id="main-content" ref={mainRef}>
        <LandingEffects scope={mainRef} />
        <Hero onBook={openBooking} heroRef={heroRef} />
        <TrustStrip />
        <Offers onBook={openBooking} />
        <Services />
        <ServiceMarquee />
        <Maintenance />
        <Process />
        <Reviews />
        <FAQ />
        <ServiceCoverage />
        <FinalCTA onBook={openBooking} />
      </main>
      <Footer />
      <div className={`mobile-booking-bar${showStickyBooking ? " is-visible" : ""}`}>
        <PrimaryButton onClick={openBooking}>{site.hero.primaryAction}<ArrowRight size={17} /></PrimaryButton>
      </div>
      <div className={`floating-contact${showStickyBooking ? " is-raised" : ""}`}>
        <motion.a className="floating-contact-button floating-contact-call glass" href={phoneHref} aria-label={site.accessibility.phone} onClick={trackCall} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .75, type: "spring", stiffness: 340, damping: 22 }}><Phone size={20} fill="currentColor" /></motion.a>
        <motion.a className="floating-contact-button floating-contact-whatsapp glass" href={whatsappHref} target="_blank" rel="noreferrer" aria-label={site.accessibility.whatsapp} onClick={trackWhatsApp} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .9, type: "spring", stiffness: 340, damping: 22 }}><span aria-hidden="true">◉</span></motion.a>
      </div>
      <BackToTop />
      <CustomCursor />
      {bookingOpen && <BookingDialog onClose={() => setBookingOpen(false)} />}
    </>
  );
}
