import { Skia, type SkRuntimeEffect } from 'react-native-skia';

const FOLIO_SURFACE_SKSL = `
uniform float2 resolution;
uniform float4 topColor;
uniform float4 bottomColor;
uniform float4 accentColor;
uniform float focus;
uniform float sheenStrength;

half4 main(float2 pos) {
  float2 res = max(resolution, float2(1.0));
  float2 uv = pos / res;

  float3 base = mix(topColor.rgb, bottomColor.rgb, smoothstep(0.0, 1.0, uv.y));
  float alpha = mix(topColor.a, bottomColor.a, uv.y);

  // Directional vellum/glass sheen catching light along the upper-left bevel
  float diag = uv.x * 0.35 + uv.y * 0.92;
  float sheen = smoothstep(0.55, 0.0, diag) * sheenStrength;
  base += float3(sheen);

  // Subtle focus/active glow blooming softly from top center
  float aspect = res.y / res.x;
  float2 focusOrigin = float2(0.5, 0.12);
  float dist = length((uv - focusOrigin) * float2(1.0, aspect));
  float glow = exp(-dist * 3.0) * clamp(focus, 0.0, 1.0) * accentColor.a * 0.42;
  base = mix(base, accentColor.rgb, clamp(glow, 0.0, 0.38));

  // Fine paper-grain dither (~1/255 scale) to prevent 8-bit gradient banding
  float grain = fract(sin(dot(pos, float2(12.9898, 78.233))) * 43758.5453);
  base += (grain - 0.5) * 0.007;

  float3 finalRgb = clamp(base, 0.0, 1.0);
  float finalAlpha = clamp(alpha, 0.0, 1.0);
  return half4(half3(finalRgb * finalAlpha), half(finalAlpha));
}
`;

const FOLIO_ATMOSPHERE_SKSL = `
uniform float2 resolution;
uniform float4 accentColor;
uniform float4 inkColor;
uniform float time;
uniform float isDark;

half4 main(float2 pos) {
  float2 res = max(resolution, float2(1.0));
  float2 uv = pos / res;
  float2 centered = (uv - 0.5) * float2(res.x / res.y, 1.0);
  float r = length(centered);

  // Quiet orbital ink wave with restrained editorial contrast
  float angle = atan(centered.y, centered.x);
  float wave = sin(r * 16.0 - time * 1.15 + sin(angle * 3.0 + time * 0.45) * 0.55);
  float ring = smoothstep(0.42, 0.08, abs(r - 0.28 - 0.014 * wave));
  float coreGlow = exp(-r * r * 9.5);

  float haloAlpha = (coreGlow * 0.16 + ring * 0.08) * (isDark > 0.5 ? 1.35 : 1.0);
  float3 haloColor = mix(inkColor.rgb, accentColor.rgb, 0.72);

  // Soft outer radial vignette mask so edges fade cleanly to zero
  float edgeMask = smoothstep(0.52, 0.16, r);
  float finalAlpha = clamp(haloAlpha * edgeMask, 0.0, 0.32);

  return half4(half3(haloColor * finalAlpha), half(finalAlpha));
}
`;

let cachedSurfaceEffect: SkRuntimeEffect | null | undefined;
let cachedAtmosphereEffect: SkRuntimeEffect | null | undefined;

export function getFolioSurfaceEffect(): SkRuntimeEffect | null {
  if (cachedSurfaceEffect !== undefined) {
    return cachedSurfaceEffect;
  }
  try {
    cachedSurfaceEffect =
      Skia.RuntimeEffect?.Make?.(FOLIO_SURFACE_SKSL) ?? null;
  } catch {
    cachedSurfaceEffect = null;
  }
  return cachedSurfaceEffect;
}

export function getFolioAtmosphereEffect(): SkRuntimeEffect | null {
  if (cachedAtmosphereEffect !== undefined) {
    return cachedAtmosphereEffect;
  }
  try {
    cachedAtmosphereEffect =
      Skia.RuntimeEffect?.Make?.(FOLIO_ATMOSPHERE_SKSL) ?? null;
  } catch {
    cachedAtmosphereEffect = null;
  }
  return cachedAtmosphereEffect;
}
