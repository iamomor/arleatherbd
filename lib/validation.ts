import { z } from "zod";

export const orderSchema = z.object({
  customerName: z.string().min(2, "Full name is required"),
  phone: z.string().regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a valid Bangladeshi phone number"),
  altPhone: z.string().regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a valid alternate phone number").optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  division: z.string().min(1, "Division is required").optional().or(z.literal("")),
  district: z.string().min(1, "District is required"),
  area: z.string().min(2, "Area / Upazila / Thana is required").optional().or(z.literal("")),
  postcode: z.string().regex(/^\d{4}$/, "Postcode must be 4 digits").optional().or(z.literal("")),
  address: z.string().min(5, "Full address is required"),
  notes: z.string().max(500).optional().or(z.literal("")),
  payment: z.enum(["Cash on Delivery", "Confirm by phone first"]),
  consent: z.literal(true, { message: "Please accept to continue" }),
  promoCode: z.string().max(40).optional().or(z.literal("")),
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
  images: z.array(z.string().url()).max(8).default([]),
  featured: z.boolean().default(false), active: z.boolean().default(true),
  variants: z.array(z.object({ id: z.string(), size: z.string().min(1).max(20), colour: z.string().min(1), colourHex: z.string().optional(), stock: z.number().int().min(0) })).min(1),
});

export const promoSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(3).max(40).transform((v) => v.trim().toUpperCase()),
  type: z.enum(["percent", "fixed"]),
  value: z.number().positive(),
  minOrder: z.number().min(0).default(0),
  maxDiscount: z.number().positive().nullable().optional(),
  active: z.boolean().default(true),
  expiresAt: z.string().nullable().optional().or(z.literal("")),
  usageLimit: z.number().int().positive().nullable().optional(),
  usedCount: z.number().int().min(0).default(0),
}).refine((p) => p.type !== "percent" || p.value <= 100, { message: "Percent discount cannot exceed 100" });
