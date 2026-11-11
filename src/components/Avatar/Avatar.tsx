import { AVATAR_TINTS } from "@/config/ui.config";
import { initials, pickByKey } from "@/utils/string.utils";
import styles from "./Avatar.module.scss";

type AvatarProps = {
  name: string;
  /** Picks the tint; the same seed (e.g. patient id) always gets the same colour. */
  seed: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
};

/** Round initials avatar on a gradient. */
export function Avatar({ name, seed, size = "md" }: AvatarProps) {
  const tint = pickByKey(AVATAR_TINTS, seed);
  return (
    <span className={`${styles.avatar} ${styles[tint]} ${styles[size]}`} aria-hidden>
      {initials(name)}
    </span>
  );
}
