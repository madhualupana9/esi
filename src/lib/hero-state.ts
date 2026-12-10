export type HeroState = {
  temp: number;
  targetTemp: number;
  displayTemp: number;
  power: number;
  flow: number;
  flap: number;
  turbo: number;
};

export type HeroQualityTier = "high" | "medium" | "low" | "fallback";

export const heroState: HeroState = {
  temp: 0.43,
  targetTemp: 24,
  displayTemp: 24,
  power: 1,
  flow: 0.76,
  flap: 0.7,
  turbo: 0,
};

export const heroDebug = {
  canvas: false,
  tier: "fallback" as HeroQualityTier,
  fps: 0,
  frames: 0,
  paused: false,
  airflowCoverage: 0,
};

export function setHeroTemperature(degrees: number) {
  const target = Math.max(16, Math.min(30, degrees));
  heroState.targetTemp = target;
}
