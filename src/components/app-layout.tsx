
'use client';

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
import { History, User, FileText, PlusCircle, ListChecks, BarChart } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname } from "next/navigation";
import Link from 'next/link';
import { Separator } from "./ui/separator";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar className="animate-fade-in-up">
        <SidebarHeader>
          <div className="flex items-center">
            <span className="text-xl font-bold font-headline text-foreground group-data-[collapsible=icon]:hidden">
              Dashboard
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
             <SidebarMenuItem>
                <Link href="/" className="w-full">
                    <SidebarMenuButton isActive={pathname === '/'}>
                        <PlusCircle />
                        New Analysis
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/dashboard" className="w-full">
                    <SidebarMenuButton isActive={pathname.startsWith('/dashboard') || pathname.startsWith('/meeting')}>
                        <History />
                        All Meetings
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/analysis" className="w-full">
                    <SidebarMenuButton isActive={pathname.startsWith('/analysis')}>
                        <BarChart />
                        Analysis
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <Link href="/tasks" className="w-full">
                    <SidebarMenuButton isActive={pathname.startsWith('/tasks')}>
                        <ListChecks />
                        Tasks
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <Separator className="my-2" />
             <SidebarMenu>
                <SidebarMenuItem>
                    <Link href="/profile" className="w-full">
                        <SidebarMenuButton isActive={pathname.startsWith('/profile')}>
                            <User />
                            Profile
                        </SidebarMenuButton>
                    </Link>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
