import type { AvatarView } from "../../dashboard.logic";
import styles from "./Avatar.module.scss";

export function Avatar({ avatar }: { avatar: AvatarView }) {
  return <span className={`${styles.avatar} ${styles[avatar.tint]}`}>{avatar.initials}</span>;
}
