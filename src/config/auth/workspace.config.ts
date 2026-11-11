// The workspace chooser: shown after sign-in when the account holds more than one role or
// facility, and whenever someone switches workspace.
import { ADMIN_ROUTES } from "@/config/admin/routes.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { FRONTDESK_ROUTES } from "@/config/frontdesk/routes.config";

/** A role held at a facility (GET /api/facilities/mine), highest first, as the backend ranks them. */
export const STAFF_TYPES = ["DOCTOR", "FACILITY_ADMIN", "FRONT_DESK"] as const;

/** The app's workspaces. Facility admins work in the front desk (every desk route plus the trail). */
export const WORKSPACE_IDS = ["doctor", "frontdesk", "console"] as const;

export const WORKSPACE_CONFIG = {
  /** Which workspace each facility role opens. */
  staffWorkspace: { DOCTOR: "doctor", FACILITY_ADMIN: "frontdesk", FRONT_DESK: "frontdesk" },
  workspaces: {
    doctor: { label: "Doctor", description: "Your queue, consultations and patient records", home: DOCTOR_ROUTES.welcome, reopen: DOCTOR_ROUTES.dashboard },
    frontdesk: { label: "Front desk", description: "Tokens, check-in, fees and papers", home: FRONTDESK_ROUTES.appointments, reopen: FRONTDESK_ROUTES.appointments },
    console: { label: "CareContext console", description: "Facilities, staff and super admins", home: ADMIN_ROUTES.home, reopen: ADMIN_ROUTES.home },
  },
  roles: { DOCTOR: "Doctor", FACILITY_ADMIN: "Facility admin", FRONT_DESK: "Front desk" },
  labels: {
    title: "Choose your workspace",
    subtitle: "You work in more than one place. Pick where to start; you can switch any time from the sidebar.",
    loading: "Loading your workspaces…",
    current: "Current",
    roleAt: "{role} · {facility}",
    suspended: "Suspended by CareContext. Not available.",
    opening: "Opening…",
    empty: "This account isn't enrolled at any facility. Ask your facility admin to add you.",
    backToSignIn: "← Back to sign-in",
    signOut: "Sign out",
    signingOut: "Signing out…",
    facility: "Facility",
    switch: "Switch workspace",
  },
  errors: {
    default: "Couldn't load your workspaces. Please try again.",
  },
} as const satisfies {
  staffWorkspace: Record<(typeof STAFF_TYPES)[number], (typeof WORKSPACE_IDS)[number]>;
  workspaces: Record<(typeof WORKSPACE_IDS)[number], { label: string; description: string; home: string; reopen: string }>;
  roles: Record<(typeof STAFF_TYPES)[number], string>;
  [key: string]: unknown;
};

/** What the session guard shows when the account can't use the workspace it is in. */
export const ACCESS_CONFIG = {
  accessProblems: {
    WRONG_ROLE: {
      title: "This account can't open this workspace here",
      body: "The backend has no matching staff profile for you at this facility. Ask your facility admin to add you, or switch workspace.",
      canSwitch: true,
    },
    DEV_TOKEN_REJECTED: {
      title: "The dev access token was rejected",
      body: "NEXT_PUBLIC_DEV_ACCESS_TOKEN in .env.local is invalid or has expired. Replace it and restart the dev server, or remove it to sign in by phone.",
      canSwitch: false,
    },
  },
  switchWorkspace: "Switch workspace",
} as const;
