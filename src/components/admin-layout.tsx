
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
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <ShieldHalf className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold font-headline text-foreground">
              Admin
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/admin" className="w-full">
                <SidebarMenuButton isActive={pathname === "/admin"}>
                  <LayoutDashboard />
                  Overview
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/admin/users" className="w-full">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/users")}> 
                  <Users />
                  Users
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/admin/meetings" className="w-full">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/meetings")}> 
                  <History />
                  Meetings
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/admin/statistics" className="w-full">
                <SidebarMenuButton isActive={pathname.startsWith("/admin/statistics")}> 
                  <BarChart />
                  Statistics
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <Separator className="my-2" />
          <Button asChild variant="outline" size="sm" className="w-full justify-center">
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