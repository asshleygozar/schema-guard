import { RepositoryManager } from "@/components/dashboard/repository-manager";
import { WorkspaceSidebar } from "@/components/dashboard/workspace-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export default async function RepositoriesPage({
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
        <RepositoryManager />
      </SidebarInset>
    </SidebarProvider>
  );
}
