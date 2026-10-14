// Every module the app knows about. To add a module:
//   1. add an entry here
//   2. build its UI under src/features/<id>/
//   3. add its route under src/app/<id>/
export const MODULES = {
  doctor: {
    name: "Doctor",
    basePath: "/doctor",
    description: "Realtime patient vitals, alerts and clinical notes.",
  },
  nurse: {
    name: "Nurse",
    basePath: "/nurse",
    description: "Ward rounds, medication schedules and patient tasks.",
  },
  frontdesk: {
    name: "Front Desk",
    basePath: "/frontdesk",
    description: "Patient check-in, appointments and queue management.",
  },
  admin: {
    name: "Admin",
    basePath: "/admin",
    description: "Users, roles, facilities and system settings.",
  },
} as const satisfies Record<string, ModuleDefinition>;

export type ModuleDefinition = {
  name: string;
  basePath: `/${string}`;
  description: string;
};

export type ModuleId = keyof typeof MODULES;

export const MODULE_IDS = Object.keys(MODULES) as ModuleId[];
