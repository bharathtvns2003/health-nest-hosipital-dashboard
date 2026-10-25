"use client";

import Link from "next/link";
import { BrandBackdrop } from "@/components/doctor/BrandBackdrop/BrandBackdrop";
import { BrandLogo } from "@/components/doctor/BrandLogo/BrandLogo";
import { IconCheck, IconChevron } from "@/components/icons";
import { DOCTOR_BRAND } from "@/config/doctor/common.config";
import { SIGN_IN_CONFIG } from "@/config/doctor/sign-in.config";
import { fillTemplate } from "@/utils/string.utils";
import { OtpInput } from "./components/OtpInput/OtpInput";
import { useSignIn } from "./sign-in.logic";
import styles from "./SignIn.module.scss";

export function SignIn() {
  const s = useSignIn();
  const { labels, features } = SIGN_IN_CONFIG;

  return (
    <div className={styles.page}>
      <BrandBackdrop className={styles.aside}>
        <BrandLogo tone="light" />
        <div>
          <h2 className={styles.tagline}>
            {DOCTOR_BRAND.taglineLead}
            <br />
            <span className={styles.accent}>{DOCTOR_BRAND.taglineAccent}</span>
          </h2>
          <ul className={styles.features}>
            {features.map((feature) => (
              <li key={feature} className={styles.feature}>
                <span className={styles.featureCheck}>
                  <IconCheck className={styles.featureIcon} />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.copyright}>
          {fillTemplate(DOCTOR_BRAND.copyright, { company: DOCTOR_BRAND.company })}
        </p>
      </BrandBackdrop>

      <main className={styles.main}>
        <div className={styles.form}>
          <div className={styles.mobileLogo}>
            <BrandLogo tone="dark" />
          </div>

          <h1 className={styles.title}>{labels.title}</h1>
          <p className={styles.subtitle}>{labels.subtitle}</p>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span className={styles.label}>{labels.name}</span>
              <input
                className={styles.input}
                value={s.name}
                onChange={(e) => s.onNameChange(e.target.value)}
                placeholder={labels.namePlaceholder}
                autoComplete="name"
              />
            </label>

            <div className={styles.field}>
              <label htmlFor="sign-in-phone" className={styles.label}>
                {labels.phone}
              </label>
              <div className={styles.phoneRow}>
                <div className={`${styles.phone} ${s.verified ? styles.phoneVerified : ""}`}>
                  <span className={styles.prefix}>{labels.phonePrefix}</span>
                  <input
                    id="sign-in-phone"
                    className={styles.phoneInput}
                    value={s.phone}
                    onChange={(e) => s.onPhoneChange(e.target.value)}
                    placeholder={labels.phonePlaceholder}
                    inputMode="numeric"
                    autoComplete="tel-national"
                    disabled={s.verified}
                  />
                  {s.verified && (
                    <span className={styles.verifiedBadge} title={labels.verified}>
                      <IconCheck className={styles.verifiedIcon} />
                    </span>
                  )}
                </div>
                {s.verified ? (
                  <button type="button" onClick={s.onChangeNumber} className={styles.outline}>
                    {labels.change}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={s.onSendOtp}
                    disabled={!s.canSend}
                    className={styles.send}
                  >
                    {s.sendLabel}
                  </button>
                )}
              </div>
            </div>

            {s.otpSent && (
              <div className={styles.otp}>
                <p className={styles.otpPrompt}>{s.otpPrompt}</p>
                <OtpInput
                  value={s.code}
                  onChange={s.onCodeChange}
                  length={s.otpLength}
                  disabled={s.isVerifying}
                />
                <div className={styles.otpFooter}>
                  <span className={styles.hint}>{s.otpHint}</span>
                  <button
                    type="button"
                    onClick={s.onVerify}
                    disabled={!s.canVerify}
                    className={styles.verify}
                  >
                    {s.isVerifying ? labels.verifying : labels.verifyCode}
                  </button>
                </div>
              </div>
            )}

            {s.verified && (
              <label className={`${styles.field} ${styles.reveal}`}>
                <span className={styles.label}>{labels.specialty}</span>
                <span className={styles.selectWrap}>
                  <select
                    className={`${styles.input} ${styles.select} ${s.specialty ? "" : styles.placeholder}`}
                    value={s.specialty}
                    onChange={(e) => s.onSpecialtyChange(e.target.value)}
                  >
                    <option value="" disabled>
                      {labels.specialtyPlaceholder}
                    </option>
                    {s.specialties.map((specialty) => (
                      <option key={specialty} value={specialty}>
                        {specialty}
                      </option>
                    ))}
                  </select>
                  <IconChevron className={styles.selectIcon} />
                </span>
              </label>
            )}

            {s.error && (
              <p className={styles.error} role="alert">
                {s.error}
              </p>
            )}

            <button
              type="button"
              onClick={s.onContinue}
              disabled={!s.canContinue}
              className={styles.continue}
            >
              {s.isSaving ? labels.saving : labels.continue}
              <IconChevron className={styles.continueIcon} />
            </button>
          </div>

          <p className={styles.back}>
            <Link href={s.backHref}>{labels.backHome}</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
