import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { USES_MOCK_API } from "@/config/api";
import { SIGN_IN_CONFIG } from "@/config/auth/sign-in.config";
import { AUTH_ROUTES } from "@/config/auth/routes.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useEnterWorkspace, useSignInOutcome } from "@/features/auth/workspace/workspace.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useIsSlow } from "@/hooks/time.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import { resetSignIn, sendOtp, verifyOtp } from "./sign-in.actions";
import { isValidPhone, toDigits, toE164 } from "@/utils/phone.utils";

/** Phone + OTP. Then the only workspace opens straight away; several open the chooser. */
export function useSignIn() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const enterWorkspace = useEnterWorkspace();
  const state = useAppSelector((s) => s.signIn);
  const { labels, phoneDigits, otpLength, errors, slowServer } = SIGN_IN_CONFIG;

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");

  useEffect(() => {
    dispatch(resetSignIn());
  }, [dispatch]);

  const outcome = useSignInOutcome(state.verifyStatus === "succeeded" ? state.access : null);

  useEffect(() => {
    if (outcome?.kind === "single") router.replace(enterWorkspace(outcome.option, false, false));
    else if (outcome?.kind === "choose") router.replace(AUTH_ROUTES.workspace);
  }, [outcome, enterWorkspace, router]);

  const otpSent = state.sendStatus === "succeeded" && state.sentTo !== null;
  const errorCode =
    outcome?.kind === "notEnrolled"
      ? "NOT_ENROLLED"
      : outcome?.kind === "suspended"
        ? "SUSPENDED"
        : (state.verifyError ?? state.sendError);

  const isWaiting = state.sendStatus === "loading" || state.verifyStatus === "loading";
  const isSlow = useIsSlow(isWaiting, slowServer.afterMs);

  return {
    slowNotice: isSlow ? slowServer.message : null,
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
