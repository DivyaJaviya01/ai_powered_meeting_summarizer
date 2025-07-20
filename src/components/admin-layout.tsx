
"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
} from "@/components/ui/sidebar";
import { ShieldHalf, Users, History, BarChart, LayoutDashboard } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Header } from '@/components/header';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith('/admin/login');

  if (isAuthPage) {
    // Do not render admin chrome on login page
    return <>{children}</>;
  }

  return (
    <SidebarProvider style={{ '--sidebar-width': '18rem' } as React.CSSProperties}>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <ShieldHalf className="h-8 w-8 text-primary group-data-[collapsible=icon]:hidden" />
            <span className="text-xl font-bold font-headline text-foreground group-data-[collapsible=icon]:hidden">
              Admin
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <Separator className="my-3" />
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/admin" className="w-full">
                <SidebarMenuButton isActive={pathname === "/admin"} size="lg" className="h-14 text-base gap-3">
                  <LayoutDashboard className="w-5 h-5" />
                  <span className="group-data-[collapsible=icon]:hidden">Overview</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/admin/users" className="w-full">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/users") } size="lg" className="h-14 text-base gap-3"> 
                  <Users className="w-5 h-5" />
                  <span className="group-data-[collapsible=icon]:hidden">Users</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/admin/meetings" className="w-full">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/meetings") } size="lg" className="h-14 text-base gap-3"> 
                  <History className="w-5 h-5" />
                  <span className="group-data-[collapsible=icon]:hidden">Meetings</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/admin/statistics" className="w-full">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/statistics") } size="lg" className="h-14 text-base gap-3"> 
                  <BarChart className="w-5 h-5" />
                  <span className="group-data-[collapsible=icon]:hidden">Statistics</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <Separator className="my-2 group-data-[collapsible=icon]:hidden" />
          <Button asChild variant="outline" size="sm" className="w-full justify-center group-data-[collapsible=icon]:hidden">
            <Link href="/logout">Log out</Link>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <Header />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
} 