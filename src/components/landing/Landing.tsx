"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  CalendarDays,
  Check,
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
  return <button className={`button button-primary ${className}`} type={type} onClick={onClick}>{children}</button>;
}

function Header() {
  const [servicesOpen, setServicesOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);

  const openMenu = () => menuRef.current?.showModal();
  const closeMenu = () => menuRef.current?.close();

  return (
    <header className="site-header">
      <div className="header-inner wrap">
        <BrandMark />
        <nav className="desktop-nav" aria-label={site.navigationLabels.main}>
          {site.navigation.map((item) => "children" in item ? (
            <div className="nav-dropdown" key={item.href}>
              <button className="nav-link nav-link--dropdown" type="button" aria-expanded={servicesOpen} onClick={() => setServicesOpen((open) => !open)} onMouseEnter={() => setServicesOpen(true)}>
                {item.label}<ChevronDown size={14} />
              </button>
              <div className={`dropdown-panel${servicesOpen ? " is-open" : ""}`} onMouseLeave={() => setServicesOpen(false)}>
                {site.services.map((service) => <a href="#services" key={service.title} onClick={() => setServicesOpen(false)}>{service.title}<ArrowRight size={14} /></a>)}
              </div>
            </div>
          ) : <a className="nav-link" href={item.href} key={item.href}>{item.label}</a>)}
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
          {site.navigation.map((item) => <a href={item.href} key={item.href} onClick={closeMenu}>{item.label}<ArrowRight size={17} /></a>)}
        </nav>
        <a className="mobile-menu-call" href={phoneHref} onClick={trackCall}><Phone size={18} />{site.phone}</a>
      </dialog>
    </header>
  );
}

function Hero({ onBook, heroRef }: { onBook: () => void; heroRef: RefObject<HTMLElement | null> }) {
  return (
    <section className="hero" id="home" ref={heroRef}>
      <div className="hero-image" aria-hidden="true">
        <Image src="/images/hero-ac-room.png" alt="" fill priority sizes="(max-width: 760px) 100vw, 62vw" className="hero-photo" />
        <div className="hero-image-wash" />
        <div className="airflow-ribbon airflow-ribbon--one" />
        <div className="airflow-ribbon airflow-ribbon--two" />
        <div className="airflow-ribbon airflow-ribbon--three" />
        <div className="experience-badge"><span className="badge-laurel" aria-hidden="true">✳</span><strong>{site.hero.experience}</strong><small>{site.hero.experienceCaption}</small></div>
      </div>
      <div className="hero-content wrap">
        <div className="hero-copy">
          <div className="hero-badge"><Snowflake size={17} />{site.hero.badge}</div>
          <h1>{site.hero.headline} <em>{site.hero.highlight}</em></h1>
          <p className="hero-description">{site.hero.description}</p>
          <div className="hero-actions">
            <PrimaryButton onClick={onBook}>{site.hero.primaryAction}<ArrowRight size={19} /></PrimaryButton>
            <a className="button button-outline" href={phoneHref} onClick={trackCall}><Phone size={18} fill="currentColor" />{site.hero.callAction}</a>
          </div>
          <div className="hero-proof">
            <div className="customer-proof">
              <div className="avatar-stack" aria-hidden="true"><span>RK</span><span>SR</span><span>MV</span><span>AR</span></div>
              <div><strong>{site.hero.customers}</strong><small>{site.hero.customersCaption}</small></div>
            </div>
            <span className="proof-divider" />
            <div className="rating-proof"><Star size={28} /><div><strong>{site.hero.rating}</strong><small>{site.hero.ratingCaption}</small></div></div>
          </div>
        </div>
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

function OfferArtwork({ kind }: { kind: string }) {
  if (kind === "install") return <div className="mini-ac mini-ac--angle"><span /><i /></div>;
  if (kind === "tools") return <div className="offer-tools"><div className="mini-ac"><span /><i /></div><Wrench size={42} /></div>;
  if (kind === "gauge") return <div className="gauge-art"><div><span>72</span></div><div><span>124</span></div><i /><i /></div>;
  return <div className="mini-ac"><span /><i /></div>;
}

function Offers({ onBook }: { onBook: () => void }) {
  return (
    <section className="content-section offers-section" id="packages">
      <div className="wrap section-layout">
        <div className="section-intro">
          <SectionLabel>{site.offersIntro.eyebrow}</SectionLabel>
          <h2>{site.offersIntro.title}</h2>
          <p>{site.offersIntro.description}</p>
          <a className="button button-outline button-small" href="#contact">{site.offersIntro.action}<ArrowRight size={17} /></a>
        </div>
        <div className="offer-grid">
          {site.offers.map((offer) => (
            <article className={`offer-card${"featured" in offer && offer.featured ? " offer-card--featured" : ""}`} key={offer.title}>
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
      <div className="wrap section-layout">
        <div className="section-intro">
          <SectionLabel>{site.servicesIntro.eyebrow}</SectionLabel>
          <h2>{site.servicesIntro.title}</h2>
          <p>{site.servicesIntro.description}</p>
        </div>
        <div className="service-grid">
          {site.services.map((service, index) => <a className={`service-card service-card--${index + 1}`} href="#contact" key={service.title}>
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
        <div className="maintenance-unit"><div className="unit-cover"><span /><span /><span /><span /><span /><span /></div><div className="unit-fan"><i /><i /><i /><b /></div><div className="unit-air" /></div>
        <div className="maintenance-spark maintenance-spark--one" /><div className="maintenance-spark maintenance-spark--two" /><div className="maintenance-spark maintenance-spark--three" />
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
      <div className="wrap process-layout">
        <div className="section-intro">
          <SectionLabel>{site.processIntro.eyebrow}</SectionLabel>
          <h2>{site.processIntro.title}</h2>
        </div>
        <ol className="process-steps">
          {site.steps.map((step, index) => {
            const Icon = iconMap[step.icon];
            return <li key={step.title}><span className="step-icon"><Icon size={24} /></span><strong><span>{index + 1}.</span> {step.title}</strong><small>{step.description}</small></li>;
          })}
        </ol>
      </div>
    </section>
  );
}

function Reviews() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const reviews = Array.from({ length: 3 }, (_, index) => site.reviews[(active + index) % site.reviews.length]);

  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % site.reviews.length), 6000);
    return () => window.clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const move = (direction: number) => setActive((current) => (current + direction + site.reviews.length) % site.reviews.length);

  return (
    <section className="content-section reviews-section" id="reviews">
      <div className="wrap reviews-layout">
        <div className="section-intro reviews-intro">
          <SectionLabel>{site.reviewsIntro.eyebrow}</SectionLabel>
          <h2>{site.reviewsIntro.title}</h2>
          <div className="review-controls">
            <button className="round-arrow" type="button" onClick={() => move(-1)} aria-label={site.reviewsIntro.previous}><ArrowLeft size={19} /></button>
            <button className="round-arrow" type="button" onClick={() => move(1)} aria-label={site.reviewsIntro.next}><ArrowRight size={19} /></button>
          </div>
        </div>
        <div className="review-carousel" aria-label={site.accessibility.carousel} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active} className="review-grid" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}>
              {reviews.map((review) => <article className="review-card" key={review.name}>
                <div className="review-head"><span className={`review-avatar review-avatar--${review.tone}`}>{review.initials}</span><div><strong>{review.name}</strong><small className="review-stars" aria-label={site.reviewsRatingLabel}>★★★★★</small></div><span className="review-check"><CircleCheck size={17} /></span></div>
                <p>“{review.quote}”</p>
                <small className="review-service">{review.service}</small>
              </article>)}
            </motion.div>
          </AnimatePresence>
          <div className="review-dots" aria-label={site.reviewDotsLabel}>
            {site.reviews.map((review, index) => <button type="button" key={review.name} className={index === active ? "is-active" : ""} aria-label={`${site.reviewSetLabel} ${index + 1}`} aria-pressed={index === active} onClick={() => setActive(index)} />)}
          </div>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section className="content-section faq-section" id="faqs">
      <div className="wrap faq-layout">
        <div className="section-intro">
          <SectionLabel>{site.faqIntro.eyebrow}</SectionLabel>
          <h2>{site.faqIntro.title}</h2>
          <p>{site.faqIntro.description}</p>
          <a href={phoneHref} className="faq-contact" onClick={trackCall}><Phone size={16} />{site.phone}</a>
        </div>
        <div className="faq-list">
          {site.faqs.map((faq, index) => <details className="faq-item" key={faq.question} open={index === 0}>
            <summary><span>{faq.question}</span><span className="faq-plus" aria-hidden="true">+</span></summary>
            <p>{faq.answer}</p>
          </details>)}
        </div>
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
        <div className="footer-column footer-contact"><h3>{site.footer.contactTitle}</h3><a href={phoneHref} onClick={trackCall}><Phone size={16} />{site.phone}</a><a href={whatsappHref} target="_blank" rel="noreferrer" onClick={trackWhatsApp}><span className="footer-chat" aria-hidden="true">◉</span>WhatsApp</a><span><MapPin size={16} />{site.area}</span></div>
      </div>
      <div className="wrap footer-bottom"><span>© {new Date().getFullYear()} {site.footer.copyright}</span><span>{site.footer.serviceAreaLabel}: {site.area}</span></div>
    </footer>
  );
}

function BookingDialog({ onClose }: { onClose: () => void }) {
  const prefersReducedMotion = useReducedMotion();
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
          <span className="success-icon"><Check size={31} /></span><h2 id="booking-title">{site.form.successTitle}</h2><p>{site.form.successMessage}</p><button className="button button-primary" type="button" onClick={() => dialogRef.current?.close()}>{site.form.close}</button>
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

export default function Landing() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [showStickyBooking, setShowStickyBooking] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setShowStickyBooking(!entry.isIntersecting), { threshold: 0.05 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  const openBooking = () => {
    trackBookClick();
    setBookingOpen(true);
  };

  return (
    <>
      <Header />
      <main id="main-content">
        <Hero onBook={openBooking} heroRef={heroRef} />
        <TrustStrip />
        <Offers onBook={openBooking} />
        <Services />
        <Maintenance />
        <Process />
        <Reviews />
        <FAQ />
        <FinalCTA onBook={openBooking} />
      </main>
      <Footer />
      <div className={`mobile-booking-bar${showStickyBooking ? " is-visible" : ""}`}>
        <PrimaryButton onClick={openBooking}>{site.hero.primaryAction}<ArrowRight size={17} /></PrimaryButton>
      </div>
      <div className={`floating-contact${showStickyBooking ? " is-raised" : ""}`}>
        <a className="floating-contact-button floating-contact-call" href={phoneHref} aria-label={site.accessibility.phone} onClick={trackCall}><Phone size={20} fill="currentColor" /></a>
        <a className="floating-contact-button floating-contact-whatsapp" href={whatsappHref} target="_blank" rel="noreferrer" aria-label={site.accessibility.whatsapp} onClick={trackWhatsApp}><span aria-hidden="true">◉</span></a>
      </div>
      {bookingOpen && <BookingDialog onClose={() => setBookingOpen(false)} />}
    </>
  );
}
