"use client";

import Image from "next/image";
import { IconUpload } from "@/components/icons";
import { SETTINGS_CONFIG } from "@/config/doctor/settings.config";
import styles from "./SignatureUpload.module.scss";

type SignatureUploadProps = { value: string | null; onChange: (dataUrl: string) => void };

/** Picks a signature image and hands it on as a data URL (the backend never returns it). */
export function SignatureUpload({ value, onChange }: SignatureUploadProps) {
  const { labels, signatureTypes } = SETTINGS_CONFIG;

  const read = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <>
      <label className={styles.zone}>
        <IconUpload className={styles.icon} aria-hidden />
        {value ? labels.replaceSignature : labels.uploadSignature}
        <input type="file" accept={signatureTypes} className={styles.input} onChange={(e) => read(e.target.files?.[0])} />
      </label>
      {value && (
        <span className={styles.preview}>
          <Image src={value} alt={labels.signatureAlt} fill unoptimized className={styles.image} />
        </span>
      )}
    </>
  );
}
