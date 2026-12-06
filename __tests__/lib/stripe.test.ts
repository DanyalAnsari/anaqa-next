import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("Issue N14: Stripe production key validation", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails clearly at first use in production when STRIPE_SECRET_KEY is missing", async () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.STRIPE_SECRET_KEY;

    // Importing the module should not throw (pnpm build compatibility)
    const { stripe } = await import("@/lib/stripe");

    // First use must throw clearly
    expect(() => {
      void stripe.checkout;
    }).toThrow(/STRIPE_SECRET_KEY is missing in production/i);
  });

  it("does not throw at first use in non-production when STRIPE_SECRET_KEY is missing", async () => {
    vi.stubEnv("NODE_ENV", "test");
    delete process.env.STRIPE_SECRET_KEY;

    const { stripe } = await import("@/lib/stripe");

    expect(() => {
      void stripe.checkout;
    }).not.toThrow();
  });

  it("does not throw in production when STRIPE_SECRET_KEY is provided", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_test_key_valid");

    const { stripe } = await import("@/lib/stripe");

    expect(() => {
      void stripe.checkout;
    }).not.toThrow();
  });
});
