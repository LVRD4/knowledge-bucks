"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navigation } from "@/components/kb/navigation";

interface AppFrameProps {
  children: ReactNode;
}

export function AppFrame({ children }: AppFrameProps) {
  const pathname = usePathname();
  const isParentRoute = pathname.startsWith("/parent");
  const isWelcome = pathname === "/";

  return (
    <div className="flex h-screen flex-col bg-background lg:flex-row">
      {!isWelcome && <Navigation isParent={isParentRoute} />}
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
