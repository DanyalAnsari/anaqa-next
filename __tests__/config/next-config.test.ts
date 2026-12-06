import { describe, it, expect } from "vitest";
import nextConfig from "@/next.config";

describe("Issue N16: Next.js bodySizeLimit", () => {
  it("configures serverActions.bodySizeLimit to 6mb", () => {
    expect(nextConfig.experimental?.serverActions?.bodySizeLimit).toBe("6mb");
  });
});
