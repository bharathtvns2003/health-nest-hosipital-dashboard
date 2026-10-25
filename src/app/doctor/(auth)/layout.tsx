import { DoctorAuthLayout } from "@/components/doctor/DoctorAuthLayout/DoctorAuthLayout";

// Doctor pages without the sidebar: landing, sign-in and the welcome splash.
export default function DoctorAuthGroupLayout({ children }: { children: React.ReactNode }) {
  return <DoctorAuthLayout>{children}</DoctorAuthLayout>;
}
