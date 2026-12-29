"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navigation } from "@/components/kb/navigation";

export function AppFrame({ children }: { children: ReactNode }) {
  const isParentRoute = usePathname().startsWith("/parent");

  return (
    <div className="flex h-screen flex-col bg-background lg:flex-row">
      {isParentRoute && <Navigation />}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
