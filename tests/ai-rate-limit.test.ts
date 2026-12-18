import { describe, expect, it } from "vitest";
import { InMemoryAiRateLimitStore } from "../lib/ai-rate-limit";

describe("in-memory AI rate limit store", () => {
  it("limits each subject within the rolling window", async () => {
    const store = new InMemoryAiRateLimitStore(2, 60_000, 10);
    expect((await store.consume("user-a", 1_000)).allowed).toBe(true);
    expect((await store.consume("user-a", 2_000)).allowed).toBe(true);
    const limited = await store.consume("user-a", 3_000);
    expect(limited.allowed).toBe(false);
    expect(limited.reason).toBe("minute_limit");
    expect((await store.consume("user-b", 3_000)).allowed).toBe(true);
  });

  it("enforces and resets the daily generation quota", async () => {
    const store = new InMemoryAiRateLimitStore(20, 60_000, 2);
    const dayOne = Date.parse("2026-12-17T10:00:00.000Z");
    expect((await store.consume("user-a", dayOne)).allowed).toBe(true);
    expect((await store.consume("user-a", dayOne + 1_000)).allowed).toBe(true);
    const limited = await store.consume("user-a", dayOne + 2_000);
    expect(limited.allowed).toBe(false);
    expect(limited.reason).toBe("daily_limit");
    expect((await store.consume("user-a", dayOne + 24 * 60 * 60 * 1000)).allowed).toBe(true);
  });
});
