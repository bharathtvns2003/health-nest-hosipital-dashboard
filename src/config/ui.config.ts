// Values behind the shared components in src/components, used by every module.

/** Pill colour variants (see components/Pill/Pill.module.scss). */
export const PILL_TONES = ["good", "warn", "muted", "teal", "danger", "info"] as const;

/** Avatar gradients; must match $avatar-gradients in styles/abstracts/_variables.scss. */
export const AVATAR_TINTS = ["emerald", "teal", "amber", "rose"] as const;

/** Shared dialog chrome (components/Modal). */
export const MODAL_CONFIG = { closeLabel: "Close" } as const;
