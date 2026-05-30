export const palette = {
  background: "#09131D",
  backgroundSecondary: "#112231",
  surface: "#132738",
  surfaceMuted: "#183246",
  card: "#1D3C53",
  accent: "#F6B34C",
  accentStrong: "#FF8A3D",
  success: "#58E1C1",
  warning: "#FFD166",
  danger: "#FF6B6B",
  text: "#F7FAFC",
  muted: "#93A4B7",
  border: "rgba(255,255,255,0.09)",
  overlay: "rgba(6, 12, 18, 0.7)",
} as const;

export const statusOrder = [
  "diagnosing",
  "parts_ordered",
  "in_progress",
  "ready",
  "completed",
] as const;

export const statusMeta = {
  diagnosing: { label: "Diagnosing", color: "#FFD166" },
  parts_ordered: { label: "Parts Ordered", color: "#F29F67" },
  in_progress: { label: "In Progress", color: "#4DB6FF" },
  ready: { label: "Ready", color: "#58E1C1" },
  completed: { label: "Completed", color: "#A3F7BF" },
} as const;
