type AnalyticsEvent = "book_click" | "call_click" | "whatsapp_click" | "directions_click";

type ClickSource = string | { preventDefault: () => void };

function track(event: AnalyticsEvent, source?: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("expert-air:analytics", { detail: { event, ...(source ? { source } : {}) } }));
  }
}

export const trackBookClick = () => track("book_click");
export const trackCall = (source?: ClickSource) => track("call_click", typeof source === "string" ? source : undefined);
export const trackWhatsApp = (source?: ClickSource) => track("whatsapp_click", typeof source === "string" ? source : undefined);
export const trackDirections = (source?: string) => track("directions_click", source);
