import { OFFICE, site } from "@/data/site";

export const phoneNumber = site.phone;
export const phoneHref = site.phoneHref;
export const whatsappHref = site.whatsappHref;
export const serviceArea = site.area;
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export { OFFICE };
