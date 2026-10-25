"use client";

import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { ONLINE_CONFIG } from "@/config/doctor/online.config";
import { CallLobby } from "./components/CallLobby/CallLobby";
import { CallStage } from "./components/CallStage/CallStage";
import { CallTypeToggle } from "./components/CallTypeToggle/CallTypeToggle";
import { OnlineQueue } from "./components/OnlineQueue/OnlineQueue";
import { OnlineStats } from "./components/OnlineStats/OnlineStats";
import { useOnlineConsults } from "./online.logic";
import styles from "./OnlineConsults.module.scss";

export function OnlineConsults() {
  const o = useOnlineConsults();
  const { labels } = ONLINE_CONFIG;

  return (
    <>
      <DoctorHeader title={labels.title} />
      <div className={styles.page}>
        {o.isLoading || o.error ? (
          <p className={o.error ? styles.error : styles.message}>{o.error ?? labels.loading}</p>
        ) : (
          <>
            <div className={styles.intro}>
              <div>
                <h2 className={styles.heading}>{labels.heading}</h2>
                <p className={styles.subtitle}>{o.summary}</p>
              </div>
              {!o.inCall && (
                <CallTypeToggle
                  value={o.callType}
                  onChange={o.onCallTypeChange}
                  label={labels.callType}
                />
              )}
            </div>

            <div className={styles.grid}>
              <OnlineQueue
                rows={o.rows}
                activeId={o.activeId}
                locked={o.inCall}
                onSelect={o.onSelect}
              />

              <div className={styles.main}>
                {o.inCall && o.active ? (
                  <CallStage
                    patient={o.active}
                    callType={o.callType}
                    clock={o.clock}
                    muted={o.muted}
                    cameraOff={o.cameraOff}
                    onToggleMute={o.onToggleMute}
                    onToggleCamera={o.onToggleCamera}
                    onEnd={o.onEndCall}
                  />
                ) : (
                  <>
                    <CallLobby
                      patient={o.active}
                      callType={o.callType}
                      canJoinNext={o.nextWaiting !== null}
                      onCallTypeChange={o.onCallTypeChange}
                      onJoin={o.onJoin}
                      onJoinNext={o.onJoinNext}
                    />
                    <OnlineStats stats={o.stats} />
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
