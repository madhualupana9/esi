type AnalyticsEvent = "book_click" | "call_click" | "whatsapp_click";

function track(event: AnalyticsEvent) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("expert-air:analytics", { detail: { event } }));
  }
}

export const trackBookClick = () => track("book_click");
export const trackCall = () => track("call_click");
export const trackWhatsApp = () => track("whatsapp_click");
