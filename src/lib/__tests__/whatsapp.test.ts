import { describe, expect, it } from "vitest";
import { buildWhatsAppOrderUrl, normalizeWhatsAppNumber } from "../whatsapp";

describe("normalizeWhatsAppNumber", () => {
  it("strips leading zero from local Nigerian number", () => {
    expect(normalizeWhatsAppNumber("07070022244")).toBe("2347070022244");
  });

  it("strips accidental zero after 234 country code", () => {
    expect(normalizeWhatsAppNumber("23407070022244")).toBe("2347070022244");
  });

  it("strips plus signs and spaces", () => {
    expect(normalizeWhatsAppNumber("+234 707 002 2244")).toBe("2347070022244");
  });

  it("rejects empty or invalid numbers", () => {
    expect(() => normalizeWhatsAppNumber("")).toThrow();
    expect(() => normalizeWhatsAppNumber("123")).toThrow();
  });
});

describe("buildWhatsAppOrderUrl", () => {
  it("builds a valid wa.me link without leading zero", () => {
    const url = buildWhatsAppOrderUrl({
      businessNumber: "23407070022244",
      orderCode: "EN-7K9M2P",
      customerName: "Adaeze",
      customerPhone: "08012345678",
      deliveryArea: "Lagos",
      deliveryAddress: "10 Admiralty Way, Lekki",
      items: [
        {
          name: "Relaxed Graphic Tee",
          size: "M",
          color: "Obsidian Black",
          quantity: 2,
          unitPriceNgn: 25000,
        },
      ],
      totalNgn: 50000,
    });

    expect(url.startsWith("https://wa.me/2347070022244?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("EN-7K9M2P");
    expect(decodeURIComponent(url)).toContain("Relaxed Graphic Tee");
  });
});
