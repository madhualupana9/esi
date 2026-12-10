export type HeroState = {
  temp: number;
  power: number;
  flow: number;
  flap: number;
  turbo: number;
};

export type HeroQualityTier = "high" | "medium" | "low" | "fallback";

export const heroState: HeroState = {
  temp: 1,
  power: 1,
  flow: 1,
  flap: 1,
  turbo: 0,
};

export const heroDebug = {
  canvas: false,
  tier: "fallback" as HeroQualityTier,
  fps: 0,
  frames: 0,
  paused: false,
};

export function setHeroTemperature(degrees: number) {
  heroState.temp = Math.max(0, Math.min(1, (30 - degrees) / 14));
}
