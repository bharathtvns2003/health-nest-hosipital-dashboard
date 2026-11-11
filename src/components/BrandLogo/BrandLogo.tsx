import { LogoMark } from "@/components/LogoMark/LogoMark";
import { BRAND } from "@/config/brand.config";
import styles from "./BrandLogo.module.scss";

/** Logo mark + "CareContext / Clinical Workspace". `light` is for the brand gradient. */
export function BrandLogo({ tone }: { tone: "light" | "dark" }) {
  return (
    <div className={`${styles.logo} ${styles[tone]}`}>
      <LogoMark size={BRAND.logoSize} />
      <div>
        <div className={styles.name}>{BRAND.name}</div>
        <div className={styles.product}>{BRAND.product}</div>
      </div>
    </div>
  );
}
