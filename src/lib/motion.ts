export type MotionTier = "full" | "lite" | "none";
export type MotionReason = "default" | "os-reduce" | "query-override" | "query-lite" | "storage-override" | "animation-error";

export function resolveMotionTier(prefersReducedMotion: boolean, forced: boolean, failed: boolean): MotionTier {
  if (failed) return "none";
  if (forced || !prefersReducedMotion) return "full";
  return "lite";
}
