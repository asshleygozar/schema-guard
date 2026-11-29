import Image from "next/image";
import Link from "next/link";
import { GitBranch, History, LayoutDashboard, Plus } from "lucide-react";
import { ProfileFooter } from "@/components/dashboard/profile-footer";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

const navigationItems = [
  { label: "Overview", href: "#overview", icon: LayoutDashboard },
  { label: "Schema changes", href: "#schema-changes", icon: GitBranch },
  { label: "Migration history", href: "#migration-history", icon: History },
];

export function WorkspaceSidebar({ slug }: { slug: string }) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b px-3 py-3.5">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href={`/${encodeURIComponent(slug)}`} />}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg">
                <Image
                  src="/images/schema_guard_logo.svg"
                  alt="Schema Guard"
                  width={32}
                  height={32}
                  priority
                  className="shrink-0"
                />
              </div>
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="font-bold tracking-tight text-[#25233b]">
                  <span>Schema</span> <span className="text-indigo-600">Guard</span>
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Database Guardrails
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <Button
                  render={
                    <Link
                      href={`/${encodeURIComponent(slug)}/repositories`}
                    />
                  }
                  variant="outline"
                  size="sm"
                  className="w-full justify-start group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                >
                  <Plus aria-hidden="true" />
                  <span className="group-data-[collapsible=icon]:hidden">
                    Add repo
                  </span>
                </Button>
              </SidebarMenuItem>
              <li className="px-2 pt-3 pb-1 text-xs font-medium text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
                Navigation
              </li>
              {navigationItems.map(({ label, href, icon: Icon }, index) => (
                <SidebarMenuItem key={label}>
                  <SidebarMenuButton
                    render={<Link href={href} />}
                    isActive={index === 0}
                    tooltip={label}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-3 group-data-[collapsible=icon]:p-2">
        <ProfileFooter slug={slug} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
