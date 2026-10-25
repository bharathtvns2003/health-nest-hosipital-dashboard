import Link from "next/link";
import { Avatar } from "@/components/doctor/Avatar/Avatar";
import { IconChevron, IconPhone, IconVideo } from "@/components/icons";
import { ONLINE_CONFIG } from "@/config/doctor/online.config";
import { fillTemplate } from "@/utils/string.utils";
import type { CallType, OnlineRow } from "../../online.logic";
import { CallTypeToggle } from "../CallTypeToggle/CallTypeToggle";
import styles from "./CallLobby.module.scss";

type CallLobbyProps = {
  /** The selected patient, or null before one is picked. */
  patient: OnlineRow | null;
  callType: CallType;
  canJoinNext: boolean;
  onCallTypeChange: (type: CallType) => void;
  onJoin: () => void;
  onJoinNext: () => void;
};

/** Before a call: the selected patient and a join button, or a prompt to pick one. */
export function CallLobby({
  patient,
  callType,
  canJoinNext,
  onCallTypeChange,
  onJoin,
  onJoinNext,
}: CallLobbyProps) {
  const { labels, callTypes } = ONLINE_CONFIG;
  const CallIcon = callType === "video" ? IconVideo : IconPhone;

  if (!patient) {
    return (
      <section className={`${styles.panel} ${styles.empty}`}>
        <IconVideo className={styles.emptyIcon} />
        <h3 className={styles.emptyTitle}>{labels.selectTitle}</h3>
        <p className={styles.help}>{labels.selectHelp}</p>
        {canJoinNext && (
          <button type="button" onClick={onJoinNext} className={`${styles.join} ${styles.joinNext}`}>
            <CallIcon className={styles.joinIcon} /> {labels.joinNext}
          </button>
        )}
      </section>
    );
  }

  return (
    <section className={styles.panel}>
      <div className={styles.lobby}>
        <Avatar name={patient.name} seed={patient.id} size="lg" />
        <h3 className={styles.name}>{patient.title}</h3>
        <p className={styles.complaint}>{patient.complaintLine}</p>
        <p className={styles.meta}>{patient.slotLine}</p>

        <div className={styles.toggle}>
          <CallTypeToggle value={callType} onChange={onCallTypeChange} />
        </div>

        <button type="button" onClick={onJoin} className={styles.join}>
          <CallIcon className={styles.joinIcon} />
          {fillTemplate(labels.join, { type: callTypes[callType].noun })}
        </button>

        <Link href={patient.summaryHref} className={styles.secondary}>
          {labels.openSummary} <IconChevron className={styles.chevron} />
        </Link>
      </div>
    </section>
  );
}
