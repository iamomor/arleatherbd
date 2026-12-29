import { z } from "zod";

export const orderSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  phone: z.string().regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a valid Bangladeshi phone number"),
  email: z.string().email().optional().or(z.literal("")),
  district: z.string().min(1, "District is required"),
  address: z.string().min(5, "Full address is required"),
  notes: z.string().max(500).optional().or(z.literal("")),
  payment: z.enum(["Cash on Delivery", "Confirm by phone first"]),
  consent: z.literal(true, { message: "Please accept to continue" }),
  source: z.enum(["request", "checkout"]),
  items: z.array(z.object({
    productId: z.string().min(1), name: z.string().min(1),
    size: z.string().min(1).max(20), colour: z.string().min(1),
    qty: z.number().int().min(1).max(5), price: z.number().min(0),
  })).min(1),
});
export type OrderInput = z.infer<typeof orderSchema>;

export const productSchema = z.object({
  id: z.string().optional(), name: z.string().min(2), slug: z.string().min(2),
  category: z.string().min(1), price: z.number().min(0),
  comparePrice: z.number().min(0).nullable().optional(),
  colour: z.string().min(1), colourHex: z.string().min(4),
  description: z.string().default(""), details: z.string().default(""),
  imageUrl: z.string().url().nullable().optional().or(z.literal("")),
  featured: z.boolean().default(false), active: z.boolean().default(true),
  variants: z.array(z.object({ id: z.string(), size: z.string().min(1).max(20), colour: z.string(), stock: z.number().min(0) })).min(1),
});
