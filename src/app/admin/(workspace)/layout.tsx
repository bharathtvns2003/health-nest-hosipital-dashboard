import { AdminLayout } from "@/components/admin/AdminLayout/AdminLayout";

// Every console page gets the sidebar and the super admin check; it stays mounted while
// navigating between them.
export default function AdminWorkspaceLayout({ children }: LayoutProps<"/admin">) {
  return <AdminLayout>{children}</AdminLayout>;
}
