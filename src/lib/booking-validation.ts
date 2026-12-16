import { z } from "zod";
export const bookingSchema = z.object({ service: z.uuid(), name: z.string().trim().min(2).max(120), phone: z.string().trim().min(9).max(24).refine(value => /^(0[0-9]{9,10}|\+84[0-9]{9,10})$/.test(value.replace(/[^0-9+]/g, ""))), email: z.union([z.literal(""),z.email()]), notes: z.string().trim().max(1000), datetime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/) });
export function vietnamTimeToDate(value: string): Date | null {
 if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
 const date = new Date(`${value}:00+07:00`);
 if (!Number.isFinite(date.getTime())) return null;
 const vietnamLocal = new Date(date.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0,16);
 return vietnamLocal === value ? date : null;
}
