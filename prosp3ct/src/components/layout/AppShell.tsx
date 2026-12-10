import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, Bookmark, Menu, MessagesSquare, Search, Settings, Target } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Wordmark } from "@/components/brand/Wordmark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useWorkspace } from "@/services/workspaceStore";
import { initials } from "@/utils/formatting";

type NavTo = "/onboarding" | "/understanding" | "/opportunities" | "/saved" | "/search-profile" | "/settings";

const TITLES: Record<string, string> = {
  "/onboarding": "Find conversations",
  "/understanding": "Customer understanding",
  "/searching": "Finding conversations",
  "/opportunities": "Opportunities",
  "/saved": "Saved",
  "/search-profile": "Customer profile",
  "/settings": "Settings",
};

function useNav() {
  const { profile, understanding, decisions } = useWorkspace();
  const ready = profile !== null;
  const savedCount = Object.values(decisions).filter((d) => d.status === "saved" || d.status === "reviewing" || d.status === "acted").length;
  const items: { label: string; to: NavTo; icon: typeof Search; match: string[]; badge?: number }[] = [
    { label: "Find conversations", to: ready && understanding ? "/understanding" : "/onboarding", icon: Search, match: ["/onboarding", "/understanding", "/searching"] },
    { label: "Opportunities", to: ready ? "/opportunities" : "/onboarding", icon: MessagesSquare, match: ["/opportunities"] },
    { label: "Saved", to: ready ? "/saved" : "/onboarding", icon: Bookmark, match: ["/saved"], ...(savedCount ? { badge: savedCount } : {}) },
    { label: "Customer profile", to: ready ? "/search-profile" : "/onboarding", icon: Target, match: ["/search-profile"] },
    { label: "Settings", to: "/settings", icon: Settings, match: ["/settings"] },
  ];
  return items;
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const items = useNav();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav aria-label="Main">
      <ul className="space-y-1">
        {items.map((item) => {
          const active = item.match.some((m) => pathname === m || pathname.startsWith(m + "/"));
          const Icon = item.icon;
          return (
            <li key={item.label}>
              <Link
                to={item.to}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-150",
                  active ? "bg-navy text-navy-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <Icon className="size-4.5 shrink-0" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && (
                  <span className={cn("rounded-full px-2 py-0.5 text-xs tabular", active ? "bg-navy-foreground/15" : "bg-muted text-foreground")}>{item.badge}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SidebarFooter() {
  const { profile, preferences } = useWorkspace();
  return (
    <div className="rounded-xl border border-border bg-surface p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">{preferences.workspaceName}</p>
        <span className="rounded-md bg-warning-soft px-1.5 py-0.5 text-[11px] font-medium text-warning">Prototype</span>
      </div>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">{profile?.companyName ?? profile?.offerName ?? "No company profile yet"}</p>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { profile, hydrated, preferences } = useWorkspace();
  const base = "/" + (pathname.split("/")[1] ?? "");
  const title = pathname.startsWith("/opportunities/") ? "Opportunity analysis" : (TITLES[base] ?? "Prosp3ct");

  return (
    <div className="min-h-screen bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2">
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar px-4 py-5 lg:flex">
        <Link to="/" className="mb-8 inline-flex min-h-11 items-center px-2" aria-label="Prosp3ct home">
          <Wordmark />
        </Link>
        <NavList />
        <div className="mt-auto">
          <SidebarFooter />
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                  <Menu aria-hidden />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col bg-sidebar p-4">
                <SheetHeader className="mb-4 p-0 text-left">
                  <SheetTitle>
                    <Wordmark />
                  </SheetTitle>
                </SheetHeader>
                <NavList onNavigate={() => setOpen(false)} />
                <div className="mt-auto">
                  <SidebarFooter />
                </div>
              </SheetContent>
            </Sheet>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-semibold text-foreground">{title}</p>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                {hydrated ? (profile ? `Search profile: ${profile.offerName}` : "No search profile yet") : "\u00a0"}
              </p>
            </div>

            {hydrated && (
              <span
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium md:inline-flex",
                  profile ? "border-success/25 bg-success-soft text-success" : "border-warning/30 bg-warning-soft text-warning",
                )}
              >
                <span className={cn("size-1.5 rounded-full", profile ? "bg-success" : "bg-warning")} aria-hidden />
                {profile ? "Profile ready" : "Search not configured"}
              </span>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notifications (coming later)">
                  <Bell aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Notifications are coming later</TooltipContent>
            </Tooltip>
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-xs font-semibold text-navy-foreground"
              aria-label={`Workspace: ${preferences.workspaceName}`}
              role="img"
            >
              {initials(profile?.companyName ?? preferences.workspaceName)}
            </span>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-foreground sm:text-[32px]">{title}</h1>
        {description && <p className="measure mt-2 text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
