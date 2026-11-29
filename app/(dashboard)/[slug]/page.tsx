import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardHome } from "@/components/dashboard/dashboard-home";
import { WorkspaceSidebar } from "@/components/dashboard/workspace-sidebar";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <SidebarProvider>
      <WorkspaceSidebar slug={slug} />
      <SidebarInset className="min-h-svh bg-muted/30">
        <div className="p-3 md:hidden">
          <SidebarTrigger />
        </div>
        <DashboardHome slug={slug} />
      </SidebarInset>
    </SidebarProvider>
  );
}
