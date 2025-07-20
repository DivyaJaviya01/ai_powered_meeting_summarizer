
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
          <SidebarMenu className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:flex-col">
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
              <Link href="/admin" className="w-full group-data-[collapsible=icon]:w-auto">
                <SidebarMenuButton isActive={pathname === "/admin"} size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center">
                  <LayoutDashboard className="w-5 h-5" />
                  <span className="group-data-[collapsible=icon]:hidden">Overview</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
              <Link href="/admin/users" className="w-full group-data-[collapsible=icon]:w-auto">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/users") } size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center"> 
                  <Users className="w-5 h-5" />
                  <span className="group-data-[collapsible=icon]:hidden">Users</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
              <Link href="/admin/meetings" className="w-full group-data-[collapsible=icon]:w-auto">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/meetings") } size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center"> 
                  <History className="w-5 h-5" />
                  <span className="group-data-[collapsible=icon]:hidden">Meetings</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
              <Link href="/admin/statistics" className="w-full group-data-[collapsible=icon]:w-auto">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/statistics") } size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center"> 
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
          {/* Logout icon for collapsed state */}
          <div className="hidden group-data-[collapsible=icon]:flex justify-center">
            <Button asChild variant="outline" size="icon" className="h-8 w-8">
              <Link href="/logout" title="Log out">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </Link>
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <Header />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
} 