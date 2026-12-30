/**
 * SINGLE SOURCE OF TRUTH FOR PRODUCT PRICES (NGN).
 *
 * Update the numbers below whenever you want to change your merchandise prices.
 * After editing this file, run:
 *
 *   npm run sync-prices
 *
 * That updates Supabase so both the storefront and server-side WhatsApp checkout
 * use the exact same prices.
 */
export const TEMPORARY_PRICES_NGN: Record<string, number> = {
  "enie-beyond-ordinary-tee": 25000,
  "enie-beyond-ordinary-ribbed-tank": 18000,
};

export function getConfiguredPriceNgn(slug: string, fallbackPriceNgn: number): number {
  const configured = TEMPORARY_PRICES_NGN[slug];
  return typeof configured === "number" ? configured : fallbackPriceNgn;
}
