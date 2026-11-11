import { AuthLayout } from "@/components/AuthLayout/AuthLayout";

// Doctor pages without the sidebar: the landing page and the welcome splash.
export default function DoctorAuthGroupLayout({ children }: { children: React.ReactNode }) {
  return <AuthLayout>{children}</AuthLayout>;
}
