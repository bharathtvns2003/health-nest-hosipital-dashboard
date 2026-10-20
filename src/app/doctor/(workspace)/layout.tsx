import { DoctorLayout } from "@/components/doctor/DoctorLayout/DoctorLayout";

// Every page in (workspace) gets the doctor sidebar; it stays mounted while
// navigating between them. Pages outside this group (e.g. sign-in) don't.
export default function DoctorWorkspaceLayout({ children }: LayoutProps<"/doctor">) {
  return <DoctorLayout>{children}</DoctorLayout>;
}
