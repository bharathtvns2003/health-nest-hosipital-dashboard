// Console: the CareContext super admins (front-desk-api-contract.md §15.2–15.4).
import { ADMIN_ERRORS } from "./common.config";

export const ADMINS_CONFIG = {
  title: "Super admins",
  addAdmin: "Add super admin",
  loading: "Loading super admins…",
  empty: "No super admins.",
  you: "You",
  table: {
    caption: "Super admins",
    name: "Name",
    phone: "Phone",
    added: "Added",
    actions: "Actions",
  },
  unnamed: "No name yet",
  addedOn: "{date}",
  remove: "Remove",
  removeLabel: "Remove {name}",
  form: {
    title: "Add super admin",
    note: "They sign in with this phone. An account is created if nobody has signed in with it yet.",
    phone: { label: "Login phone" },
    fullName: { label: "Name (optional)", placeholder: "Ops One", max: 100 },
    add: "Add super admin",
    adding: "Adding…",
  },
  confirmRemove: {
    title: "Remove {name} as super admin?",
    body: "They lose access to the console at once. Their facility roles are not affected.",
    bodySelf: "You will lose access to the console at once. Another super admin can add you back.",
    confirm: "Remove",
    busy: "Removing…",
  },
  toasts: {
    add: "{name} is now a super admin",
    remove: "{name} removed",
  },
  errors: {
    ...ADMIN_ERRORS,
    default: "Something went wrong with the super admins. Please try again.",
    PLATFORM_ADMIN_EXISTS: "This person is already a super admin.",
    PLATFORM_ADMIN_NOT_FOUND: "This person is no longer a super admin. Reload the page.",
    LAST_PLATFORM_ADMIN: "The last super admin can't be removed. Add another super admin first.",
    ADMIN_KEY_REQUIRED: "Only a super admin can add super admins.",
    HTTP_400: "Enter a valid phone number, and a name of up to 100 characters.",
  },
} as const;
