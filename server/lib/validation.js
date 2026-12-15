import { z } from "zod";

const normalizedEmail = z
  .string()
  .trim()
  .toLowerCase()
  .email()
  .max(254)
  .refine((value) => !/[\r\n]/.test(value), "Invalid email");

export const contactSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: normalizedEmail,
    subject: z
      .string()
      .trim()
      .min(2)
      .max(160)
      .refine((value) => !/[\r\n]/.test(value), "Invalid subject"),
    orderNumber: z.string().trim().max(80).optional().default(""),
    message: z.string().trim().min(10).max(4000),
    consent: z.literal(true),
    website: z.string().max(0).optional().default(""),
  })
  .strict();

export const newsletterSubscribeSchema = z
  .object({
    email: normalizedEmail,
    consent: z.literal(true),
    consentTextVersion: z.string().trim().min(1).max(40),
    website: z.string().max(0).optional().default(""),
  })
  .strict();

export const newsletterUnsubscribeSchema = z
  .object({
    email: normalizedEmail,
  })
  .strict();

export const checkoutSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            productId: z.string().min(1).max(80),
            variantId: z.string().min(1).max(80).optional(),
            quantity: z.number().int().min(1).max(20),
          })
          .strict()
      )
      .min(1)
      .max(20),
    referralCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9][A-Z0-9_-]{2,31}$/)
      .optional(),
    language: z.enum(["sl", "en", "de"]).optional().default("sl"),
    country: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{2}$/, "Neveljavna koda države.")
      .optional()
      .default("SI"),
  })
  .strict();

export const directOrderSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            productId: z.string().min(1).max(80),
            variantId: z.string().min(1).max(80).optional(),
            quantity: z.number().int().min(1).max(20),
          })
          .strict()
      )
      .min(1)
      .max(20),
    paymentMethod: z.enum(["cod", "proforma", "card", "xmoney"]).default("cod"),
    customer: z
      .object({
        name: z.string().trim().min(2).max(120),
        email: normalizedEmail,
        phone: z
          .string()
          .trim()
          .min(6)
          .max(30)
          .regex(/^[+0-9\s/().-]+$/, "Invalid phone number"),
      })
      .strict(),
    shippingAddress: z
      .object({
        name: z.string().trim().min(2).max(120).optional(),
        line1: z.string().trim().min(3).max(160),
        line2: z.string().trim().max(160).optional().default(""),
        postalCode: z.string().trim().min(3).max(12),
        city: z.string().trim().min(2).max(100),
        country: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z]{2}$/, "Izberite veljavno državo dostave.")
          .default("SI"),
      })
      .strict(),
    notes: z.string().trim().max(500).optional().default(""),
    referralCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9][A-Z0-9_-]{2,31}$/)
      .optional()
      .or(z.literal("")),
    language: z.enum(["sl", "en", "de"]).optional().default("sl"),
  })
  .strict();

export const partnerApplicationSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120),
    email: normalizedEmail,
    socialPlatform: z.enum([
      "Instagram",
      "TikTok",
      "YouTube",
      "Facebook",
      "Blog / Spletna stran",
      "Drugo",
    ]),
    handle: z.string().trim().min(2).max(200),
    audienceSize: z.enum(["< 1k", "1k – 10k", "10k – 50k", "50k+"]),
    requestedPromoCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9][A-Z0-9_-]{2,31}$/),
    niche: z.string().trim().min(2).max(200),
    promotionPlan: z.string().trim().max(1500).optional().default(""),
    consent: z.literal(true),
    website: z.string().max(0).optional().default(""),
  })
  .strict();
