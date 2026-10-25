import Link from "next/link";
import { Avatar } from "@/components/doctor/Avatar/Avatar";
import {
  IconClock,
  IconMic,
  IconMicOff,
  IconPhone,
  IconSpark,
  IconStetho,
  IconVideo,
  IconVideoOff,
} from "@/components/icons";
import { ONLINE_CONFIG } from "@/config/doctor/online.config";
import { fillTemplate } from "@/utils/string.utils";
import type { CallType, OnlineRow } from "../../online.logic";
import styles from "./CallStage.module.scss";

type CallStageProps = {
  patient: OnlineRow;
  callType: CallType;
  /** Call length, "mm:ss". */
  clock: string;
  muted: boolean;
  cameraOff: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onEnd: () => void;
};

/** The call in progress (simulated video/audio), its controls, and visit context. */
export function CallStage({
  patient,
  callType,
  clock,
  muted,
  cameraOff,
  onToggleMute,
  onToggleCamera,
  onEnd,
}: CallStageProps) {
  const { labels, callTypes } = ONLINE_CONFIG;
  const isVideo = callType === "video";
  const showPatientVideo = isVideo && !cameraOff;

  return (
    <>
      <section className={styles.call}>
        <div className={styles.screen}>
          <div className={styles.center}>
            {showPatientVideo ? (
              <Avatar name={patient.name} seed={patient.id} size="xl" />
            ) : (
              <span className={styles.audioIcon}>
                <IconPhone className={styles.audioSvg} />
              </span>
            )}
            <p className={styles.callee}>{patient.name}</p>
            <p className={styles.state}>
              {showPatientVideo
                ? fillTemplate(labels.connected, { type: callTypes[callType].noun })
                : labels.audioInProgress}
            </p>
          </div>

          <div className={styles.badges}>
            <span className={styles.live}>
              <span className={styles.liveDot} /> {labels.live}
            </span>
            <span className={`${styles.badge} ${styles.mono}`}>
              <IconClock className={styles.badgeIcon} /> {clock}
            </span>
            <span className={styles.badge}>{callTypes[callType].short}</span>
          </div>

          {isVideo && (
            <div className={styles.self}>
              <span className={styles.selfName}>{labels.you}</span>
              <span className={styles.selfState}>{cameraOff ? labels.cameraOff : labels.cameraOn}</span>
            </div>
          )}
        </div>

        <div className={styles.controls}>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            title={muted ? labels.unmute : labels.mute}
            aria-label={muted ? labels.unmute : labels.mute}
            className={`${styles.round} ${muted ? styles.off : ""}`}
          >
            {muted ? <IconMicOff className={styles.controlIcon} /> : <IconMic className={styles.controlIcon} />}
          </button>
          {isVideo && (
            <button
              type="button"
              onClick={onToggleCamera}
              aria-pressed={cameraOff}
              title={cameraOff ? labels.turnCameraOn : labels.turnCameraOff}
              aria-label={cameraOff ? labels.turnCameraOn : labels.turnCameraOff}
              className={`${styles.round} ${cameraOff ? styles.off : ""}`}
            >
              {cameraOff ? (
                <IconVideoOff className={styles.controlIcon} />
              ) : (
                <IconVideo className={styles.controlIcon} />
              )}
            </button>
          )}
          <Link href={patient.summaryHref} className={styles.ghost}>
            <IconSpark className={styles.buttonIcon} /> {labels.openSummary}
          </Link>
          <Link href={patient.consultationHref} className={styles.primary}>
            <IconStetho className={styles.buttonIcon} /> {labels.writePrescription}
          </Link>
          <button type="button" onClick={onEnd} className={styles.end}>
            {labels.endCall}
          </button>
        </div>
      </section>

      <section className={styles.context}>
        <h3 className={styles.contextTitle}>{labels.visitContext}</h3>
        <p className={styles.contextText}>{patient.complaintLine}</p>
        {patient.mitraReady && (
          <div className={styles.insight}>
            <IconSpark className={styles.insightIcon} />
            {labels.mitraReady}
          </div>
        )}
      </section>
    </>
  );
}
