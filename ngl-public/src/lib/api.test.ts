import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getNgl,
  normalizeNglProfile,
  resolveSongRequestEnabled,
} from "./api.ts";

describe("normalizeNglProfile & songRequestEnabled normalization", () => {
  it("disables song request when is_premium is true and song_request_enabled is false", () => {
    const profile = normalizeNglProfile(
      {
        slug: "rahma",
        title: "Rahma",
        is_premium: true,
        song_request_enabled: false,
        features: { song_request: true },
      },
      "rahma",
    );

    assert.equal(profile.isPremium, true);
    assert.equal(profile.songRequestEnabled, false);
  });

  it("enables song request when is_premium is true and song_request_enabled is true", () => {
    const profile = normalizeNglProfile(
      {
        slug: "rahma",
        title: "Rahma",
        is_premium: true,
        song_request_enabled: true,
      },
      "rahma",
    );

    assert.equal(profile.isPremium, true);
    assert.equal(profile.songRequestEnabled, true);
  });

  it("disables song request when is_premium is false and song_request_enabled is false", () => {
    const profile = normalizeNglProfile(
      {
        slug: "rahma",
        title: "Rahma",
        is_premium: false,
        song_request_enabled: false,
      },
      "rahma",
    );

    assert.equal(profile.isPremium, false);
    assert.equal(profile.songRequestEnabled, false);
  });

  it("disables song request when both feature flags are unavailable (even if is_premium is true or absent)", () => {
    const oldPremiumPayload = normalizeNglProfile(
      {
        slug: "rahma",
        title: "Rahma",
        is_premium: true,
      },
      "rahma",
    );

    const legacyMinimalPayload = normalizeNglProfile(
      {
        slug: "rahma",
        title: "Rahma",
      },
      "rahma",
    );

    assert.equal(oldPremiumPayload.isPremium, true);
    assert.equal(oldPremiumPayload.songRequestEnabled, false);
    assert.equal(legacyMinimalPayload.isPremium, false);
    assert.equal(legacyMinimalPayload.songRequestEnabled, false);
  });

  it("falls back to boolean features.song_request only when song_request_enabled is unavailable", () => {
    assert.equal(
      resolveSongRequestEnabled({
        is_premium: false,
        features: { song_request: true },
      }),
      true,
    );

    assert.equal(
      resolveSongRequestEnabled({
        is_premium: true,
        features: { song_request: false },
      }),
      false,
    );

    assert.equal(
      resolveSongRequestEnabled({
        is_premium: true,
        song_request_enabled: "true",
        features: { song_request: "true" },
      }),
      false,
    );
  });

  it("getNgl normalizes song_request_enabled: false despite is_premium: true", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          data: {
            slug: "rahma",
            title: "Rahma",
            type: "songfess",
            active: true,
            is_premium: true,
            song_request_enabled: false,
            design: {
              background_type: "pattern",
              gradient_key: "candySunset",
              pattern_template: "stars",
              bubble_position: "tengah",
            },
          },
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );

    try {
      const profile = await getNgl("@Rahma");
      assert.ok(profile);
      assert.equal(profile.slug, "rahma");
      assert.equal(profile.isPremium, true);
      assert.equal(profile.songRequestEnabled, false);
      assert.equal(profile.design.backgroundType, "pattern");
      assert.equal(profile.design.patternTemplate, "stars");
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
