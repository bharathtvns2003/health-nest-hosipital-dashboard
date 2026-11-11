import { AuthLayout } from "@/components/AuthLayout/AuthLayout";

// Pages every module shares, without a sidebar: sign-in and the workspace chooser.
export default function SharedAuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
