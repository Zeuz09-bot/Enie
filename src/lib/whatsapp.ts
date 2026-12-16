/**
 * Normalizes a Nigerian or international phone number to E.164 digits without a leading '+'.
 * Strips spaces, dashes, parentheses, and any leading zero immediately after the '234' country code.
 */
export function normalizeWhatsAppNumber(raw: string, defaultCountryCode = "234"): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) {
    throw new Error("Phone number is empty");
  }

  let normalized = digits;

  if (normalized.startsWith(`${defaultCountryCode}0`)) {
    normalized = defaultCountryCode + normalized.slice(defaultCountryCode.length + 1);
  } else if (normalized.startsWith("0")) {
    normalized = defaultCountryCode + normalized.slice(1);
  }

  if (!/^[1-9]\d{7,14}$/.test(normalized)) {
    throw new Error(`Invalid E.164 phone number: ${raw}`);
  }

  return normalized;
}

export interface WhatsAppOrderSummaryItem {
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceNgn: number;
}

export interface BuildWhatsAppOrderUrlInput {
  businessNumber: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  deliveryArea: string;
  deliveryAddress: string;
  orderNote?: string;
  items: WhatsAppOrderSummaryItem[];
  totalNgn: number;
}

export function buildWhatsAppOrderUrl(input: BuildWhatsAppOrderUrlInput): string {
  const target = normalizeWhatsAppNumber(input.businessNumber);
  const lines = [
    `Hello ENIE, I would like to place order ${input.orderCode}.`,
    "",
    "Items:",
    ...input.items.map(
      (item) =>
        `- ${item.name} (${item.color}, Size ${item.size}) x${item.quantity}: NGN ${item.unitPriceNgn.toLocaleString("en-NG")}`
    ),
    "",
    `Total: NGN ${input.totalNgn.toLocaleString("en-NG")}`,
    `Name: ${input.customerName}`,
    `Phone: ${input.customerPhone}`,
    `Delivery Area: ${input.deliveryArea}`,
    `Address: ${input.deliveryAddress}`,
  ];

  if (input.orderNote?.trim()) {
    lines.push(`Note: ${input.orderNote.trim()}`);
  }

  return `https://wa.me/${target}?text=${encodeURIComponent(lines.join("\n"))}`;
}
