"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle, MapPin } from "lucide-react";
import { site } from "@/data/site";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { trackWhatsApp } from "@/lib/analytics";
import { buildWhatsAppUrl } from "@/lib/maps";

export function WhatsAppLocationCard() {
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState("");
  const { motionTier } = useLenis();
  const whatsapp = site.coverage.whatsapp;

  const shareCurrentLocation = () => {
    setMessage("");
    if (!navigator.geolocation) {
      setMessage(whatsapp.locationError);
      return;
    }

    const chat = window.open("about:blank", "_blank");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const messageWithLocation = `${whatsapp.message} https://maps.google.com/?q=${coords.latitude},${coords.longitude}`;
        trackWhatsApp("coverage");
        if (chat) {
          chat.location.href = buildWhatsAppUrl(messageWithLocation);
        } else {
          window.location.assign(buildWhatsAppUrl(messageWithLocation));
        }
        setLocating(false);
      },
      () => {
        chat?.close();
        setLocating(false);
        setMessage(whatsapp.locationError);
      },
      { timeout: 10_000, enableHighAccuracy: false },
    );
  };

  return <aside className="coverage-whatsapp-card">
    <div className="coverage-whatsapp-heading"><span className="coverage-whatsapp-badge" aria-hidden="true">◉</span><h3>{whatsapp.title}</h3></div>
    <p>{whatsapp.body}</p>
    <a className="coverage-whatsapp-button" href={buildWhatsAppUrl(whatsapp.message)} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsApp("coverage")}>
      <span aria-hidden="true">◉</span>{whatsapp.button}
    </a>
    <button className="coverage-location-button" type="button" onClick={shareCurrentLocation} disabled={locating}>
      <AnimatePresence mode="wait" initial={false}>
        {locating
          ? <motion.span key="loading" initial={motionTier === "full" ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><LoaderCircle size={16} className="coverage-spinner" />Finding your location…</motion.span>
          : <motion.span key="location" initial={motionTier === "full" ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><MapPin size={16} />Use my current location</motion.span>}
      </AnimatePresence>
    </button>
    <p className="coverage-privacy-note">{whatsapp.privacyNote}</p>
    <p className="coverage-location-message" aria-live="polite">{message}</p>
  </aside>;
}
