import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { USES_MOCK_API } from "@/config/api";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { SIGN_IN_CONFIG } from "@/config/doctor/sign-in.config";
import { useEnterFacility } from "@/features/doctor/facility/facility.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useIsSlow } from "@/hooks/time.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import { resetSignIn, sendOtp, verifyOtp } from "./sign-in.actions";
import { isValidPhone, toDigits, toE164, toOutcome } from "./sign-in.utils";

/** Phone + OTP. Then: one facility opens the welcome splash, several open the facility picker. */
export function useSignIn() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const enterFacility = useEnterFacility();
  const state = useAppSelector((s) => s.signIn);
  const { labels, phoneDigits, otpLength, errors } = SIGN_IN_CONFIG;

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    dispatch(resetSignIn());
  }, [dispatch]);

  const outcome = useMemo(
    () => (state.verifyStatus === "succeeded" && state.facilities ? toOutcome(state.facilities) : null),
    [state.verifyStatus, state.facilities],
  );

  useEffect(() => {
    if (outcome?.kind === "single") {
      enterFacility(outcome.membership, false);
      router.replace(DOCTOR_ROUTES.welcome);
    } else if (outcome?.kind === "choose") {
      router.replace(DOCTOR_ROUTES.facility);
    }
  }, [outcome, enterFacility, router]);

  const otpSent = state.sendStatus === "succeeded" && state.sentTo !== null;
  const errorCode =
    outcome?.kind === "notEnrolled"
      ? "NOT_ENROLLED"
      : outcome?.kind === "suspended"
        ? "SUSPENDED"
        : (state.verifyError ?? state.sendError);

  const isWaiting = state.sendStatus === "loading" || state.verifyStatus === "loading";
  const isSlow = useIsSlow(isWaiting, DOCTOR_COMMON_CONFIG.slowServer.afterMs);

  return {
    slowNotice: isSlow ? DOCTOR_COMMON_CONFIG.slowServer.message : null,
    phone,
    code,
    otpLength,
    otpSent,
    isSending: state.sendStatus === "loading",
    isVerifying: state.verifyStatus === "loading" || outcome?.kind === "single" || outcome?.kind === "choose",
    sendLabel: state.sendStatus === "loading" ? labels.sending : otpSent ? labels.resend : labels.sendCode,
    otpPrompt: fillTemplate(labels.otpPrompt, {
      length: otpLength,
      prefix: labels.phonePrefix,
      phone,
    }),
    otpHint: USES_MOCK_API ? fillTemplate(labels.mockHint, { length: otpLength }) : null,
    canSend: isValidPhone(phone) && state.sendStatus !== "loading",
    canVerify: code.length === otpLength && state.verifyStatus !== "loading",
    error: toErrorMessage(errorCode, errors),
    backHref: DOCTOR_ROUTES.landing,
    onPhoneChange: (value: string) => setPhone(toDigits(value, phoneDigits)),
    onCodeChange: (value: string) => setCode(toDigits(value, otpLength)),
    onSendOtp: () => {
      setCode("");
      dispatch(sendOtp.request(toE164(phone)));
    },
    onVerify: () => dispatch(verifyOtp.request({ phone: state.sentTo ?? toE164(phone), code })),
    onChangeNumber: () => {
      setCode("");
      dispatch(resetSignIn());
    },
  };
}
