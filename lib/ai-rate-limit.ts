export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
  reason?: "minute_limit" | "daily_limit";
};

export interface AiRateLimitStore {
  consume(subject: string, now?: number): Promise<RateLimitResult>;
}

export class InMemoryAiRateLimitStore implements AiRateLimitStore {
  private readonly requests = new Map<string, number[]>();
  private readonly dailyCounts = new Map<string, { day: string; count: number }>();

  constructor(
    private readonly windowLimit = 4,
    private readonly windowMs = 10 * 60 * 1000,
    private readonly dailyLimit = 12,
  ) {}

  async consume(subject: string, now = Date.now()): Promise<RateLimitResult> {
    const day = new Date(now).toISOString().slice(0, 10);
    if (this.requests.size > 5_000) {
      for (const [key, timestamps] of this.requests) {
        const active = timestamps.filter((timestamp) => now - timestamp < this.windowMs);
        if (active.length) this.requests.set(key, active);
        else this.requests.delete(key);
      }
      for (const [key, counter] of this.dailyCounts) {
        if (counter.day !== day) this.dailyCounts.delete(key);
      }
    }
    if (!this.requests.has(subject) && this.requests.size >= 10_000) {
      return {
        allowed: false,
        limit: this.windowLimit,
        remaining: 0,
        retryAfterSeconds: 60,
        reason: "minute_limit",
      };
    }
    const recent = (this.requests.get(subject) ?? []).filter((timestamp) => now - timestamp < this.windowMs);
    const daily = this.dailyCounts.get(subject);
    const count = daily?.day === day ? daily.count : 0;

    if (count >= this.dailyLimit) {
      return {
        allowed: false,
        limit: this.dailyLimit,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil((Date.parse(`${day}T24:00:00.000Z`) - now) / 1000)),
        reason: "daily_limit",
      };
    }
    if (recent.length >= this.windowLimit) {
      return {
        allowed: false,
        limit: this.windowLimit,
        remaining: Math.max(0, this.dailyLimit - count),
        retryAfterSeconds: Math.max(1, Math.ceil((recent[0] + this.windowMs - now) / 1000)),
        reason: "minute_limit",
      };
    }

    recent.push(now);
    this.requests.set(subject, recent);
    this.dailyCounts.set(subject, { day, count: count + 1 });
    return {
      allowed: true,
      limit: this.windowLimit,
      remaining: Math.min(this.windowLimit - recent.length, this.dailyLimit - count - 1),
      retryAfterSeconds: 0,
    };
  }
}

const inMemoryStore = new InMemoryAiRateLimitStore();

export function getAiRateLimitStore(): AiRateLimitStore {
  return inMemoryStore;
}
