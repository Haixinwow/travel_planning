import { describe, it, expect, vi } from "vitest";

vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
vi.stubEnv("VITE_SUPABASE_ANON_KEY", "anon-key");

describe("supabase client", () => {
  it("exports a client with from()", async () => {
    const { supabase } = await import("./supabase");
    expect(typeof supabase.from).toBe("function");
  });
});
