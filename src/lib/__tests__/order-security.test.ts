import { describe, expect, it } from "vitest";
import {
  generateAccessToken,
  generateOrderCode,
  hashOrderToken,
  verifyOrderToken,
} from "../order-security";
import { checkRateLimit } from "../rate-limit";

describe("order-security", () => {
  it("generates non-sequential EN-XXXXXX order codes", () => {
    const code = generateOrderCode();
    expect(code).toMatch(/^EN-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/);
  });

  it("hashes and verifies order access tokens", () => {
    const token = generateAccessToken();
    const hash = hashOrderToken(token);
    expect(verifyOrderToken(token, hash)).toBe(true);
    expect(verifyOrderToken("wrong-token", hash)).toBe(false);
  });
});

describe("rate-limit", () => {
  it("blocks requests exceeding the window limit", () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});
