"use client";

import React, { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sidebar } from "./sidebar";
import { useSession } from "next-auth/react";

export function DashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // A navbar global é `fixed top-0` e cobre o topo do dashboard (no celular ocupa mais de 100px
  // porque os itens quebram em linhas). Medimos a altura real dela para descer o conteúdo e o menu.
  const [navHeight, setNavHeight] = useState(0);
  const { data: session } = useSession();
  const userSlug = session?.user?.slug;

  useEffect(() => {
    const nav = document.querySelector("nav.fixed") as HTMLElement | null;
    const update = () => setNavHeight(nav ? nav.offsetHeight : 0);
    update();
    const observer = nav && typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (nav && observer) observer.observe(nav);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      className="relative min-h-screen flex overflow-hidden bg-background"
      style={{ paddingTop: navHeight }}
    >
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar: no mobile fica abaixo da navbar; no desktop entra no fluxo normal */}
      <div
        className={cn(
          "fixed bottom-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:static lg:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ top: navHeight }}
      >
        <Sidebar userSlug={userSlug ?? undefined} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b border-border">
          <div className="font-bold text-lg">Portify</div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
