import { OFFICE } from "@/lib/constants";

export function getMapEmbedUrl() {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;
  const query = encodeURIComponent(OFFICE.mapQuery);
  return key
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${query}`
    : `https://www.google.com/maps?q=${query}&z=15&output=embed`;
}

export function getMapsOpenUrl() {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OFFICE.mapQuery)}`;
}

export function getDirectionsUrl() {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(OFFICE.mapQuery)}`;
}

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${OFFICE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
