"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { useAppStore } from "@/lib/store/useAppStore";

export function Shell({ children }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const hydrateFromServer = useAppStore((s) => s.hydrateFromServer);

  useEffect(() => {
    hydrateFromServer();
  }, [hydrateFromServer]);

  if (isLanding) {
    return (
      <div className="min-h-screen bg-background text-charcoal-900 antialiased selection:bg-sage-100 selection:text-sage-900">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex text-charcoal-900 antialiased selection:bg-sage-100 selection:text-sage-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNav />
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}

