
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
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold font-headline text-foreground group-data-[collapsible=icon]:hidden">
              Dashboard
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <Separator className="my-3" />
          <SidebarMenu className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:flex-col">
             <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                <Link href="/" className="w-full group-data-[collapsible=icon]:w-auto">
                    <SidebarMenuButton isActive={pathname === '/'} size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center">
                        <PlusCircle className="w-5 h-5" />
                        <span className="group-data-[collapsible=icon]:hidden">New Analysis</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                <Link href="/dashboard" className="w-full group-data-[collapsible=icon]:w-auto">
                    <SidebarMenuButton isActive={pathname.startsWith('/dashboard') || pathname.startsWith('/meeting')} size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center">
                        <History className="w-5 h-5" />
                        <span className="group-data-[collapsible=icon]:hidden">All Meetings</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                <Link href="/analysis" className="w-full group-data-[collapsible=icon]:w-auto">
                    <SidebarMenuButton isActive={pathname.startsWith('/analysis')} size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center">
                        <BarChart className="w-5 h-5" />
                        <span className="group-data-[collapsible=icon]:hidden">Analysis</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
             <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                <Link href="/tasks" className="w-full group-data-[collapsible=icon]:w-auto">
                    <SidebarMenuButton isActive={pathname.startsWith('/tasks')} size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center">
                        <ListChecks className="w-5 h-5" />
                        <span className="group-data-[collapsible=icon]:hidden">Tasks</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
            <Separator className="my-2 group-data-[collapsible=icon]:hidden" />
             <SidebarMenu className="group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:flex-col">
                <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                    <Link href="/profile" className="w-full group-data-[collapsible=icon]:w-auto">
                        <SidebarMenuButton isActive={pathname.startsWith('/profile')} size="lg" className="h-14 text-base gap-3 group-data-[collapsible=icon]:justify-center">
                            <User className="w-5 h-5" />
                            <span className="group-data-[collapsible=icon]:hidden">Profile</span>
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
