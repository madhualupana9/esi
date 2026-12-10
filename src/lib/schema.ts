import { z } from "zod";
import { site } from "@/data/site";

export const bookingSchema = z.object({
  name: z.string().trim().min(1, site.form.validation.name).max(100),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, site.form.validation.phone),
  service: z.string().min(1, site.form.validation.service),
  date: z.string().min(1, site.form.validation.date),
  time: z.string().min(1, site.form.validation.time),
  address: z.string().trim().min(1, site.form.validation.address).max(250),
  notes: z.string().trim().max(1000).optional().default(""),
});

export type BookingFormInput = z.input<typeof bookingSchema>;
export type BookingInput = z.output<typeof bookingSchema>;
