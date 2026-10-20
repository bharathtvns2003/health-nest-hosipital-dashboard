// Mock dashboard data, ported from carecontext-doctor-web. Replace with store
// data once the backend exposes queue / KPI endpoints.
export type Tint = "emerald" | "teal" | "amber" | "rose";

export type Kpi = {
  icon: "users" | "clock" | "video" | "activity";
  value: string;
  label: string;
  trend?: string;
  tone?: "good" | "warn";
};

export const KPIS: Kpi[] = [
  { icon: "users", value: "18", label: "Patients today", trend: "+12%", tone: "good" },
  { icon: "clock", value: "4", label: "Waiting", trend: "Now", tone: "warn" },
  { icon: "video", value: "6", label: "Online consults" },
  { icon: "activity", value: "11m", label: "Avg consult", trend: "-3m", tone: "good" },
];

export type QueueRow = {
  init: string;
  av: Tint;
  name: string;
  age: number;
  abha: string;
  type: "In-person" | "Online";
  time: string;
  context: "Mitra ready" | "Intake pending";
  status: string;
  statusTone: "warn" | "muted";
  action: "Start" | "Open";
};

export const QUEUE: QueueRow[] = [
  { init: "AM", av: "emerald", name: "Akash M.", age: 28, abha: "4821", type: "In-person", time: "10:30", context: "Mitra ready", status: "Waiting", statusTone: "warn", action: "Start" },
  { init: "SP", av: "rose", name: "Sunita P.", age: 54, abha: "1190", type: "Online", time: "10:45", context: "Mitra ready", status: "Intake done", statusTone: "muted", action: "Open" },
  { init: "RK", av: "amber", name: "Ravi K.", age: 41, abha: "7732", type: "In-person", time: "11:00", context: "Intake pending", status: "Vitals", statusTone: "muted", action: "Open" },
  { init: "MN", av: "teal", name: "Meera N.", age: 33, abha: "5503", type: "Online", time: "11:15", context: "Mitra ready", status: "Scheduled", statusTone: "muted", action: "Open" },
];

export const WEEK = [
  { d: "M", h: 58 },
  { d: "T", h: 76 },
  { d: "W", h: 46 },
  { d: "T", h: 86 },
  { d: "F", h: 100 },
  { d: "S", h: 40 },
];
