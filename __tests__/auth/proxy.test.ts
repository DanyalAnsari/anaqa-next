import { describe, it, expect } from "vitest";
import { proxy } from "@/proxy";
import { NextRequest } from "next/server";

describe("Auth Proxy Route Guard", () => {
  it("redirects authenticated user away from sign-in to /", async () => {
    const req = new NextRequest("http://localhost:3000/auth/sign-in", {
      headers: {
        cookie: "better-auth.session_token=test-session-token",
      },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("redirects authenticated user away from sign-up to /", async () => {
    const req = new NextRequest("http://localhost:3000/auth/sign-up", {
      headers: {
        cookie: "__Secure-better-auth.session_token=test-session-token",
      },
    });

    const res = await proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("allows unauthenticated user to access sign-in", async () => {
    const req = new NextRequest("http://localhost:3000/auth/sign-in");

    const res = await proxy(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
  });
});
