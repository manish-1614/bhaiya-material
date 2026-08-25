// Core Sample design system: each material keeps its token color as an
// accent wherever it appears — catalog card, cart line item, order
// confirmation. This module is the single mapping from a material to its
// visual identity so the storefront never drifts.
//
// Stratum order mirrors the quarry cross-section used by the hero:
// surface fines down to bedrock.

export type MaterialToken = "dust" | "sand" | "chips" | "boulder" | "brick" | "cement";

export interface MaterialMeta {
  token: MaterialToken;
  name: string;
  color: string;
  depthStart: number; // meters below surface where this stratum begins
  depthEnd: number;
}

export const MATERIAL_TOKENS: Record<MaterialToken, { color: string }> = {
  dust: { color: "#D9D2C0" },
  sand: { color: "#C79A5B" },
  chips: { color: "#6B6058" },
  boulder: { color: "#52504C" },
  brick: { color: "#A8462F" },
  cement: { color: "#ADB0AC" },
};

export const CORE_SAMPLE_STRATA: MaterialMeta[] = [
  { token: "dust", name: "Stone Dust", color: MATERIAL_TOKENS.dust.color, depthStart: 0, depthEnd: 8 },
  { token: "sand", name: "River Sand", color: MATERIAL_TOKENS.sand.color, depthStart: 8, depthEnd: 22 },
  { token: "chips", name: "Stone Chips", color: MATERIAL_TOKENS.chips.color, depthStart: 22, depthEnd: 34 },
  { token: "boulder", name: "Boulder", color: MATERIAL_TOKENS.boulder.color, depthStart: 34, depthEnd: 46 },
  { token: "brick", name: "Brick Clay", color: MATERIAL_TOKENS.brick.color, depthStart: 46, depthEnd: 54 },
  { token: "cement", name: "Cement Bedrock", color: MATERIAL_TOKENS.cement.color, depthStart: 54, depthEnd: 60 },
];

// Match a seeded material row to its design token by keywords in the row
// name. Seeded names live in src/db/seed/materials.ts; keep these in sync.
export function resolveMaterialToken(name: string): MaterialMeta {
  const n = name.toLowerCase();
  if (n.includes("dust")) return CORE_SAMPLE_STRATA[0];
  if (n.includes("sand")) return CORE_SAMPLE_STRATA[1];
  if (n.includes("chip")) return CORE_SAMPLE_STRATA[2];
  if (n.includes("boulder")) return CORE_SAMPLE_STRATA[3];
  if (n.includes("brick")) return CORE_SAMPLE_STRATA[4];
  return CORE_SAMPLE_STRATA[5]; // cement is the fallback / bedrock
}
