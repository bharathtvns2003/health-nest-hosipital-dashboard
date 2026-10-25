import { LogoMark } from "@/components/LogoMark/LogoMark";
import { DOCTOR_BRAND } from "@/config/doctor/common.config";
import styles from "./BrandLogo.module.scss";

/** Logo mark + "CareContext / Clinical Workspace". `light` is for the brand gradient. */
export function BrandLogo({ tone }: { tone: "light" | "dark" }) {
  return (
    <div className={`${styles.logo} ${styles[tone]}`}>
      <LogoMark size={DOCTOR_BRAND.logoSize} />
      <div>
        <div className={styles.name}>{DOCTOR_BRAND.name}</div>
        <div className={styles.product}>{DOCTOR_BRAND.product}</div>
      </div>
    </div>
  );
}
