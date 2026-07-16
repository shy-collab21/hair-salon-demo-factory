export { createGenerationPlan } from "./domain/createGenerationPlan.js";
export { createSafeSlug } from "./domain/createSlug.js";
export { createSiteData } from "./domain/createSiteData.js";
export { normalizeBrief } from "./domain/normalizeBrief.js";
export { resolvePrimaryCta } from "./domain/resolvePrimaryCta.js";
export { FactoryError } from "./errors/FactoryError.js";
export * from "./ports/index.js";
export { createDemo } from "./use-cases/createDemo.js";
export { reviewDemo } from "./use-cases/reviewDemo.js";

export const coreVersion = "0.1.2";

export function describeCoreBoundary(): string {
  return `core:${coreVersion}`;
}
