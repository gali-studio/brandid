import { describe, it, expect, vi, afterEach } from "vitest";
import type { PostHog } from "posthog-js";
import { __setClientForTests, identifyUser, isTrackedPath, track, trackPage, analyticsEnabled } from "@/lib/analytics";

const fake = () => ({ capture: vi.fn(), identify: vi.fn(), reset: vi.fn() });

afterEach(() => {
  __setClientForTests(null);
  window.history.pushState({}, "", "/");
});

describe("analytics (D25)", () => {
  it("exclut les pages des lecteurs, des réviseurs et les URL à jeton", () => {
    for (const p of ["/p/abc", "/r/abc", "/accept-invite/abc", "/reset-password"]) expect(isTrackedPath(p)).toBe(false);
    for (const p of ["/", "/dashboard", "/brand/marque", "/pricing", "/register"]) expect(isTrackedPath(p)).toBe(true);
  });

  it("est désactivée sans clé", () => {
    expect(analyticsEnabled()).toBe(false);
  });

  it("ne fait rien tant que PostHog n'est pas chargé", () => {
    expect(() => track("signed_up")).not.toThrow();
    expect(() => trackPage("/dashboard")).not.toThrow();
  });

  it("envoie événements et pages vues sur les pages suivies", () => {
    const c = fake();
    __setClientForTests(c as unknown as PostHog);
    window.history.pushState({}, "", "/dashboard");
    track("brand_book_created", { chapters: 5 });
    trackPage("/dashboard");
    expect(c.capture).toHaveBeenCalledWith("brand_book_created", { chapters: 5 });
    expect(c.capture).toHaveBeenCalledWith("$pageview", { $current_url: `${window.location.origin}/dashboard` });
  });

  it("n'envoie rien depuis une page de revue ou un lien public", () => {
    const c = fake();
    __setClientForTests(c as unknown as PostHog);
    window.history.pushState({}, "", "/r/" + "a".repeat(48));
    track("review_link_created");
    trackPage("/p/abc");
    expect(c.capture).not.toHaveBeenCalled();
  });

  it("identifie par l'id du compte", () => {
    const c = fake();
    __setClientForTests(c as unknown as PostHog);
    identifyUser("user-123");
    expect(c.identify).toHaveBeenCalledWith("user-123");
  });
});
