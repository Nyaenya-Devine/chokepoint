import { describe, it, expect } from "vitest";
import { calculateTrustDecay } from "@/lib/riskEngine";

const DAY = 86_400_000;
const now = Date.parse("2026-10-18T12:00:00.000Z");
const ago = (days: number) => new Date(now - days * DAY).toISOString();

/**
 * The `now` parameter was accepted and ignored, so "trust decays over time" was
 * documented but never happened — an account dormant for a month ranked exactly
 * as trustworthy as one active an hour ago at equal risk. These assert the time
 * component now exists, is bounded, and does not disturb the risk component.
 */
describe("calculateTrustDecay", () => {
  it("gives full trust to a recently active, low-risk profile", () => {
    expect(calculateTrustDecay({ riskScore: 0, lastSeen: ago(1 / 24) }, now)).toBeCloseTo(0.95, 5);
  });

  it("decays more the longer a profile has been idle", () => {
    const active = calculateTrustDecay({ riskScore: 0, lastSeen: ago(0.5) }, now);
    const idle3 = calculateTrustDecay({ riskScore: 0, lastSeen: ago(3) }, now);
    const idle10 = calculateTrustDecay({ riskScore: 0, lastSeen: ago(10) }, now);
    expect(idle3).toBeLessThan(active);
    expect(idle10).toBeLessThan(idle3);
  });

  it("applies no staleness penalty during the first day", () => {
    expect(calculateTrustDecay({ riskScore: 0, lastSeen: ago(0.9) }, now))
      .toBeCloseTo(calculateTrustDecay({ riskScore: 0, lastSeen: ago(0.05) }, now), 5);
  });

  it("caps the staleness penalty so idleness cannot dominate risk", () => {
    const capped = calculateTrustDecay({ riskScore: 0, lastSeen: ago(400) }, now);
    const atCap = calculateTrustDecay({ riskScore: 0, lastSeen: ago(30) }, now);
    expect(capped).toBeCloseTo(atCap, 5);
    // 0.95 base - 0.2 maximum staleness
    expect(capped).toBeCloseTo(0.75, 5);
  });

  it("still lets risk outweigh activity", () => {
    const highRiskActive = calculateTrustDecay({ riskScore: 90, lastSeen: ago(0.1) }, now);
    const lowRiskDormant = calculateTrustDecay({ riskScore: 0, lastSeen: ago(60) }, now);
    expect(highRiskActive).toBeLessThan(lowRiskDormant);
  });

  it("never falls below the 0.1 floor", () => {
    const worst = calculateTrustDecay(
      { riskScore: 100, privilegeEscalations: 50, lastSeen: ago(9999) },
      now,
    );
    expect(worst).toBe(0.1);
  });

  it("ignores a missing or unparseable lastSeen instead of producing NaN", () => {
    expect(calculateTrustDecay({ riskScore: 0 }, now)).toBeCloseTo(0.95, 5);
    expect(calculateTrustDecay({ riskScore: 0, lastSeen: "not-a-date" }, now)).toBeCloseTo(0.95, 5);
  });
});
