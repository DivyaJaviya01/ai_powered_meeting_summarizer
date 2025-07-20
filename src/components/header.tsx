
"use client";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "./ui/sidebar";
import { useRouter } from "next/navigation";
import { Plus, Sun, Moon } from "lucide-react";
import Image from "next/image";
import LogoPNG from "./logo.png";
import { useTheme } from "next-themes";

export function Header() {
  const router = useRouter();
  const { setTheme, theme } = useTheme();

  const handleNewMeeting = () => {
    // Navigate to the home page and reload to clear state if necessary
    if (window.location.pathname === '/') {
        window.location.reload();
    } else {
        router.push('/');
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
        <div className="flex items-center gap-2">
           <SidebarTrigger className="md:hidden" />
           <SidebarTrigger className="hidden md:flex" />
           {/* Brand */}
           <Image
             src={LogoPNG}
             alt="SummarAI Logo"
             width={24}
             height={24}
             className="hidden md:block"
           />
           <h1 className="text-lg md:text-xl font-bold hidden md:block">
             Summar<span className="text-primary">AI</span>
           </h1>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleNewMeeting}>
                <Plus className="mr-2 h-4 w-4" />
                New Analysis
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
            </Button>
        </div>
      </div>
    </header>
  );
}
