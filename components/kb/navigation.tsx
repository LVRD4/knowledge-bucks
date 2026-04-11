"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, type ComponentType } from "react";
import {
  CheckCircle,
  CircleUserRound,
  Gift,
  Home,
  LayoutDashboard,
  LogOut,
  Map,
  TrendingUp,
  Wallet,
} from "lucide-react";

interface NavigationProps {
  isParent: boolean;
}

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

const kidLinks: NavItem[] = [
  { href: "/kid", icon: Home, label: "Home" },
  { href: "/kid/roadmap", icon: Map, label: "Learn" },
  { href: "/wallet", icon: Wallet, label: "Wallet" },
];

const parentLinks: NavItem[] = [
  { href: "/parent/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/parent/children", icon: CircleUserRound, label: "Children" },
  { href: "/parent/rewards", icon: Gift, label: "Rewards" },
  { href: "/parent/approvals", icon: CheckCircle, label: "Approvals" },
  { href: "/parent/insights", icon: TrendingUp, label: "Insights" },
];

function isLinkActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinkItem({
  item,
  active,
  mobile = false,
}: {
  item: NavItem;
  active: boolean;
  mobile?: boolean;
}) {
  return (
    <Link
      href={item.href}
      className={
        mobile
          ? `flex h-full flex-1 flex-col items-center justify-center gap-1 ${
              active ? "text-primary" : "text-muted-foreground"
            }`
          : `mb-1 flex items-center gap-3 rounded-lg px-3 py-3 transition-colors ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-secondary"
            }`
      }
    >
      <item.icon className={mobile ? "h-6 w-6" : "h-5 w-5"} />
      <span className={mobile ? "text-xs" : undefined}>{item.label}</span>
    </Link>
  );
}

export function Navigation({ isParent }: NavigationProps) {
  const pathname = usePathname();
  const router = useRouter();
  const links = isParent ? parentLinks : kidLinks;
  const activeHref = useMemo(() => {
    const matches = links
      .filter((item) => isLinkActive(pathname, item.href))
      .sort((a, b) => b.href.length - a.href.length);

    return matches[0]?.href ?? null;
  }, [links, pathname]);

  async function signOut() {
    await fetch("/api/auth/sign-out", { method: "POST" });
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <>
      <nav className="hidden w-64 flex-col border-r border-border bg-card lg:flex">
        <div className="p-6">
          <h1 className="text-primary">Knowledge Bucks</h1>
          <p className="mt-1 text-muted-foreground">
            {isParent ? "Parent Portal" : "Learn & Earn"}
          </p>
        </div>
        <div className="flex-1 px-3">
          {links.map((item) => (
            <NavLinkItem
              key={`${item.href}-${item.label}`}
              item={item}
              active={item.href === activeHref}
            />
          ))}
        </div>
        {isParent && (
          <div className="p-3">
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        )}
      </nav>

      <nav className="safe-area-inset-bottom fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card lg:hidden">
        <div className="flex h-16 items-center justify-around">
          {links.map((item) => (
            <NavLinkItem
              key={`${item.href}-${item.label}-mobile`}
              item={item}
              active={item.href === activeHref}
              mobile
            />
          ))}
        </div>
      </nav>
    </>
  );
}
