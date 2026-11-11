import { FrontdeskLayout } from "@/components/frontdesk/FrontdeskLayout/FrontdeskLayout";

// Every page in (workspace) gets the front desk sidebar; it stays mounted while
// navigating between them.
export default function FrontdeskWorkspaceLayout({ children }: LayoutProps<"/frontdesk">) {
  return <FrontdeskLayout>{children}</FrontdeskLayout>;
}
