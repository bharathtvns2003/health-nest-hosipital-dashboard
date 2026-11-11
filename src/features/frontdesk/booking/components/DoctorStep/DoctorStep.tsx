import { Avatar } from "@/components/Avatar/Avatar";
import { Pill } from "@/components/Pill/Pill";
import { DoctorsNotice } from "@/components/frontdesk/DoctorsNotice/DoctorsNotice";
import { Select } from "@/components/frontdesk/Select/Select";
import { BOOKING_CONFIG } from "@/config/frontdesk/booking.config";
import { DESK_DOCTORS_CONFIG } from "@/config/frontdesk/doctors.config";
import type { Department, DoctorOption, DoctorsView } from "@/features/frontdesk/doctors/doctors.types";
import { doctorsIn } from "../../booking.utils";
import { MiniCalendar } from "../MiniCalendar/MiniCalendar";
import { SittingList } from "../SittingList/SittingList";
import styles from "./DoctorStep.module.scss";

type DoctorStepProps = {
  today: string;
  date: string;
  onDateChange: (date: string) => void;
  departments: Department[];
  department: string;
  onDepartmentChange: (department: string) => void;
  /** The day's doctors (every department). */
  view: DoctorsView;
  onRetry: () => void;
  doctor: DoctorOption | null;
  onDoctorChange: (doctorId: string) => void;
  sitting: string | null;
  onSittingChange: (start: string) => void;
};

/** Step 2: the day, then a doctor seeing patients that day, then one of their sittings. */
export function DoctorStep({
  today,
  date,
  onDateChange,
  departments,
  department,
  onDepartmentChange,
  view,
  onRetry,
  doctor,
  onDoctorChange,
  sitting,
  onSittingChange,
}: DoctorStepProps) {
  const { booking } = BOOKING_CONFIG;
  const doctors = doctorsIn(view.doctors, department);

  return (
    <div className={styles.step}>
      <div className={styles.columns}>
        <div className={styles.field}>
          <span className={styles.label}>{booking.date}</span>
          <MiniCalendar today={today} selected={date} onSelect={onDateChange} />
        </div>

        <div className={styles.side}>
          <label className={styles.field}>
            <span className={styles.label}>{booking.department}</span>
            <Select value={department} onChange={(e) => onDepartmentChange(e.target.value)}>
              <option value="">{booking.allDepartments}</option>
              {departments.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.name}
                </option>
              ))}
            </Select>
          </label>

          <div className={styles.field}>
            <span className={styles.label}>{booking.doctor}</span>
            <DoctorsNotice isLoading={view.isLoading} error={view.error} onRetry={onRetry} />
            {!view.isLoading && !view.error && doctors.length === 0 && (
              <p className={styles.note}>{view.doctors.length === 0 ? booking.noDoctors : booking.noDoctorsInDepartment}</p>
            )}
            <div className={styles.grid}>
              {doctors.map((d) => {
                const isSelected = d.staffId === doctor?.staffId;
                return (
                  <button
                    key={d.staffId}
                    type="button"
                    aria-pressed={isSelected}
                    className={`${styles.card} ${isSelected ? styles.selected : ""}`}
                    onClick={() => onDoctorChange(d.staffId)}
                  >
                    <Avatar name={d.name} seed={d.staffId} size="sm" />
                    <span className={styles.text}>
                      <span className={styles.name}>{d.name}</span>
                      <span className={styles.meta}>{d.meta}</span>
                    </span>
                    <Pill tone={d.presenceTone}>{d.presenceLabel}</Pill>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{booking.sitting}</span>
        {!doctor ? (
          <p className={styles.note}>{booking.pickDoctor}</p>
        ) : doctor.sittings.length === 0 ? (
          <p className={styles.note}>{DESK_DOCTORS_CONFIG.noSittings}</p>
        ) : (
          <SittingList sittings={doctor.sittings} selected={sitting} onSelect={onSittingChange} />
        )}
      </div>
    </div>
  );
}
