import { OrganizationGuard } from "@/modules/auth/ui/components/organization-guard";
import { AuthGuard } from "@/modules/auth/ui/components/auth-guard";
import { SidebarProvider } from "@workspace/ui/components/sidebar";
import { cookies } from "next/headers";
import { DashboardSidebar } from "@/modules/dashboard/ui/components/dashboard-sidebar";
import { Provider as JotaiProvider } from "jotai";

export const DashboardLayout = async ({
  children,
}: {
  children: React.ReactNode;
}) => {
  //Stops weird behaviour with the sidebar when refreshing the page.
  const cookieStore = await cookies();
  //Moving "sidebar_state" to a constant makes this fail for some reason. I haven't figured out why. Most likely monorepo/SSR issue?
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  //Move Jotai provider higher up the hierarchy if we need to use atoms outside of the dashboard scope.
  return (
    <AuthGuard>
      <OrganizationGuard>
        <JotaiProvider>
          <SidebarProvider defaultOpen={defaultOpen}>
            <DashboardSidebar />
            <main className="flex flex-1 flex-col">{children}</main>
          </SidebarProvider>
        </JotaiProvider>
      </OrganizationGuard>
    </AuthGuard>
  );
};
