// Brutalist industrial theme
export const Colors = {
  surface: "#FFFFFF",
  onSurface: "#09090B",
  surfaceSecondary: "#F4F4F5",
  onSurfaceSecondary: "#18181B",
  surfaceTertiary: "#E4E4E7",
  onSurfaceTertiary: "#27272A",
  surfaceInverse: "#09090B",
  onSurfaceInverse: "#FFFFFF",
  brand: "#EA580C",
  brandSecondary: "#C2410C",
  brandTertiary: "#FFEDD5",
  onBrandTertiary: "#9A3412",
  success: "#16A34A",
  warning: "#EAB308",
  error: "#DC2626",
  info: "#52525B",
  border: "#D4D4D8",
  borderStrong: "#09090B",
  divider: "#E4E4E7",
  muted: "#71717A",
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const Fonts = {
  display: "System", // Archivo would require expo-font; using system for reliability
  mono: "Courier",
};

export const Type = {
  // Display (UI / titles) - bold heavy weights
  display: { fontFamily: undefined, fontWeight: "900" as const, letterSpacing: -0.5 },
  heading: { fontFamily: undefined, fontWeight: "800" as const, letterSpacing: -0.3 },
  body: { fontFamily: undefined, fontWeight: "500" as const },
  // Mono (numeric data)
  mono: { fontFamily: "Courier", fontWeight: "700" as const, letterSpacing: 0 },
};

// Production stages (mirror backend)
export const STAGES = [
  { key: "raw_material", label: "Raw Material", short: "RAW" },
  { key: "wire_drawing", label: "Wire Drawing", short: "WIRE" },
  { key: "heading", label: "Heading", short: "HEAD" },
  { key: "threading", label: "Threading", short: "THRD" },
  { key: "heat_treatment", label: "Heat Treatment", short: "HEAT" },
  { key: "plating", label: "Plating", short: "PLAT" },
  { key: "qc", label: "Quality Control", short: "QC" },
  { key: "finished_goods", label: "Finished Goods", short: "DONE" },
];

export function stageColor(stageKey: string): { bg: string; fg: string } {
  if (stageKey === "finished_goods") return { bg: Colors.success, fg: "#FFFFFF" };
  if (stageKey === "qc") return { bg: Colors.warning, fg: "#422006" };
  if (stageKey === "raw_material") return { bg: Colors.surfaceTertiary, fg: Colors.onSurface };
  return { bg: Colors.brand, fg: "#FFFFFF" };
}

export function stageIndex(stageKey: string): number {
  const i = STAGES.findIndex((s) => s.key === stageKey);
  return i < 0 ? 0 : i;
}
