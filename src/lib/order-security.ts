import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { z } from "zod";

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateOrderCode(): string {
  const bytes = randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `EN-${suffix}`;
}

export function generateAccessToken(): string {
  return randomBytes(24).toString("hex");
}

export function hashOrderToken(token: string): string {
  const secret = process.env.ORDER_TOKEN_SECRET || "dev-enie-order-token-secret";
  return createHmac("sha256", secret).update(token).digest("hex");
}

export function verifyOrderToken(token: string, expectedHash: string): boolean {
  const actualHash = hashOrderToken(token);
  const a = Buffer.from(actualHash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export const createOrderSchema = z.object({
  idempotency_key: z.string().uuid(),
  customer_name: z.string().trim().min(2).max(100),
  customer_phone: z.string().trim().min(7).max(20),
  delivery_area: z.string().trim().min(2).max(100),
  delivery_address: z.string().trim().min(5).max(300),
  order_note: z.string().trim().max(400).optional().default(""),
  items: z
    .array(
      z.object({
        variant_id: z.string().uuid(),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1)
    .max(30),
});

export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(25).optional().default(""),
  message: z.string().trim().min(5).max(1000),
});
