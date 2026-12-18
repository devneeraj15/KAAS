"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  CalendarCheck,
  HeartHandshake,
  Home,
  LayoutGrid,
  MessageSquareQuote,
  Package,
  Plug,
  RotateCcw,
  Settings2,
  Sparkles,
  Users,
  Wallet,
  type LucideIcon
} from "lucide-react";
import { getCurrentUserClient, resetActiveUsersClient, setMockRoleClient } from "@/lib/auth";
import { clientResetDemoData } from "@/lib/client-db";
import { BRAND, VOCAB, COPY } from "@/lib/kaas-config";
import { clearDemoImpact } from "@/lib/demo-core";
import { cn } from "@/lib/cn";
import { Avatar, Badge, Modal, Tabs } from "@/components/ui";

/* ------------------------------------------------------------------ */
/* Viewer context: who is "signed in" for the demo                     */
/* ------------------------------------------------------------------ */

type Role = "MENTOR" | "MENTEE";

interface ViewerContextValue {
  user: any | null;
  role: Role;
  switchRole: (role: Role) => void;
  refresh: () => void;
}

const ViewerContext = createContext<ViewerContextValue | null>(null);

export function useViewer() {
  const ctx = useContext(ViewerContext);
  if (!ctx) throw new Error("useViewer must be used inside <AppShell>");
  return ctx;
}

/* ------------------------------------------------------------------ */
/* Navigation model                                                    */
/* ------------------------------------------------------------------ */

interface HostItem {
  label: string;
  icon: LucideIcon;
}

/** Core host sections, shown for context. They live outside this prototype. */
const HOST_ICONS: Record<string, LucideIcon> = {
  home: LayoutGrid,
  bookings: CalendarCheck,
  services: Package,
  testimonials: MessageSquareQuote,
  payments: Wallet
};
const HOST_ITEMS: HostItem[] = BRAND.hostNav.map((label) => ({ label, icon: HOST_ICONS[label.toLowerCase()] ?? LayoutGrid }));

interface KaasItem {
  label: string;
  href: string;
  icon: LucideIcon;
  mobileLabel?: string;
}

function kaasItems(role: Role): KaasItem[] {
  return [
    { label: "Overview", href: "/", icon: Home },
    { label: `Impact ${VOCAB.experts}`, mobileLabel: VOCAB.Experts, href: "/mentors", icon: Users },
    { label: "Causes", href: "/ngos", icon: HeartHandshake },
    { label: "For platforms", href: "/partners", icon: Plug },
    role === "MENTOR"
      ? { label: "My impact", mobileLabel: "Impact", href: "/dashboard/mentor", icon: Sparkles }
      : { label: "My bookings", mobileLabel: "Bookings", href: "/dashboard/mentee", icon: CalendarCheck }
  ];
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const [user, setUser] = useState<any | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(() => setUser(getCurrentUserClient()), []);

  useEffect(() => {
    refresh();
  }, [refresh, pathname]);

  const role: Role = user?.role === "MENTOR" ? "MENTOR" : "MENTEE";

  const switchRole = useCallback(
    (next: Role) => {
      setMockRoleClient(next);
      setUser(getCurrentUserClient());
      setSheetOpen(false);
      router.push(next === "MENTOR" ? "/dashboard/mentor" : "/dashboard/mentee");
    },
    [router]
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const onHostItem = (label: string) => {
    setSheetOpen(false);
    showToast(`${label} belongs to ${BRAND.platformName || "the host platform"}. This demo covers ${BRAND.module} only.`);
  };

  const resetDemo = () => {
    clientResetDemoData();
    clearDemoImpact();
    resetActiveUsersClient();
    window.location.reload();
  };

  const items = kaasItems(role);

  return (
    <ViewerContext.Provider value={{ user, role, switchRole, refresh }}>
      <div className="min-h-dvh bg-cream text-ink">
        {/* ---------------- Desktop sidebar ---------------- */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line bg-canvas lg:flex">
          <div className="flex h-16 items-center px-6">
            <Wordmark />
          </div>

          <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main">
            {HOST_ITEMS.length > 0 && (
            <ul className="space-y-0.5">
              {HOST_ITEMS.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onHostItem(item.label)}
                    className="group flex h-10 w-full items-center gap-3 rounded-control px-3 text-[14px] font-medium text-muted transition-colors duration-200 hover:bg-cream hover:text-ink cursor-pointer"
                  >
                    <item.icon className="size-[18px] text-subtle transition-colors group-hover:text-ink" />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
            )}

            {/* KAAS module */}
            <div className={cn(HOST_ITEMS.length > 0 && "mt-4", "rounded-card border border-line bg-cream p-1.5")}>
              <div className="flex items-center justify-between px-2.5 pb-1.5 pt-2">
                <span className="flex items-center gap-2 text-[13px] font-bold text-ink">
                  <span className="inline-flex size-6 items-center justify-center rounded-full bg-coral text-white">
                    <Sparkles className="size-3.5" />
                  </span>
                  {BRAND.module}
                </span>
                <Badge tone="coral" size="xs">
                  New
                </Badge>
              </div>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] font-medium transition-[background-color,color,box-shadow] duration-200",
                          active ? "bg-canvas font-semibold text-ink shadow-card ring-1 ring-line" : "text-muted hover:bg-canvas/70 hover:text-ink"
                        )}
                      >
                        <item.icon className={cn("size-[18px]", active ? "text-coral" : "text-subtle")} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/signup"
                    aria-current={pathname === "/signup" ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] font-medium transition-colors duration-200",
                      pathname === "/signup" ? "bg-canvas font-semibold text-ink shadow-card ring-1 ring-line" : "text-muted hover:bg-canvas/70 hover:text-ink"
                    )}
                  >
                    <Settings2 className={cn("size-[18px]", pathname === "/signup" ? "text-coral" : "text-subtle")} />
                    Set up {BRAND.module}
                  </Link>
                </li>
              </ul>
            </div>
          </nav>

          <div className="border-t border-line p-4">
            <ViewAsToggle role={role} onChange={switchRole} />
            <ProfileRow user={user} className="mt-3" />
            <button
              type="button"
              onClick={resetDemo}
              className="mt-2 flex w-full items-center gap-2 rounded-control px-2 py-1.5 text-xs font-medium text-subtle transition-colors hover:bg-cream hover:text-ink cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              Reset demo data
            </button>
          </div>
        </aside>

        {/* ---------------- Mobile top bar ---------------- */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-canvas/90 px-4 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2">
            <Wordmark />
            <Badge tone="peach" size="xs">
              {BRAND.module}
            </Badge>
          </div>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong cursor-pointer"
            aria-label="Open account and demo controls"
          >
            <Avatar name={user?.name} size="xs" />
            {role === "MENTOR" ? VOCAB.Expert : VOCAB.Attendee}
          </button>
        </header>

        {/* ---------------- Content ---------------- */}
        <div className="flex min-h-dvh flex-col pb-[calc(72px+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-[264px]">
          <main className="flex-1">{children}</main>
          <footer className="border-t border-line px-4 py-6 text-xs text-subtle sm:px-6 lg:px-10">
            <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p>
                {COPY.footer}
              </p>
              <p>Demo data only. No real payments are processed.</p>
            </div>
          </footer>
        </div>

        {/* ---------------- Mobile tab bar ---------------- */}
        <nav
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
          aria-label="KAAS"
        >
          <ul className="grid grid-cols-4">
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                      active ? "text-ink" : "text-subtle"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200",
                        active ? "bg-coral-soft text-coral" : ""
                      )}
                    >
                      <item.icon className="size-[18px]" />
                    </span>
                    {item.mobileLabel ?? item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ---------------- Mobile account / demo sheet ---------------- */}
        <Modal open={sheetOpen} onClose={() => setSheetOpen(false)} title="Demo controls" description={`Preview ${BRAND.module} as ${VOCAB.expert === "expert" ? "an" : "a"} ${VOCAB.expert} or as their ${VOCAB.attendee}.`}>
          <ViewAsToggle role={role} onChange={switchRole} />
          <ProfileRow user={user} className="mt-4" />
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wide text-subtle">{BRAND.hasPlatform ? `More in ${BRAND.platformName}` : "More"}</p>
            <ul>
              {HOST_ITEMS.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onHostItem(item.label)}
                    className="flex h-11 w-full items-center gap-3 rounded-control px-1 text-sm font-medium text-muted hover:text-ink cursor-pointer"
                  >
                    <item.icon className="size-[18px] text-subtle" />
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <Link
                  href="/signup"
                  onClick={() => setSheetOpen(false)}
                  className="flex h-11 items-center gap-3 rounded-control px-1 text-sm font-semibold text-ink"
                >
                  <Settings2 className="size-[18px] text-coral" />
                  Set up {BRAND.module}
                </Link>
              </li>
            </ul>
          </div>
          <button
            type="button"
            onClick={resetDemo}
            className="mt-3 flex items-center gap-2 px-1 text-xs font-medium text-subtle hover:text-ink cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            Reset demo data
          </button>
        </Modal>

        {/* ---------------- Toast ---------------- */}
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom))] z-[70] flex justify-center px-4 lg:bottom-6 lg:pl-[264px]">
          {toast && (
            <div className="pointer-events-auto max-w-sm rounded-full bg-ink px-4 py-2.5 text-center text-[13px] font-medium text-white shadow-pop animate-pop-in">
              {toast}
            </div>
          )}
        </div>
      </div>
    </ViewerContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function Wordmark() {
  return (
    <Link href="/" className="flex items-baseline gap-0.5 text-[22px] font-extrabold leading-none tracking-tightest text-ink" aria-label={`${BRAND.hasPlatform ? BRAND.platformName + " " : ""}${BRAND.module} home`}>
      {BRAND.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={BRAND.logoUrl} alt={BRAND.hasPlatform ? BRAND.platformName : BRAND.moduleLong} className="h-6 w-auto" />
      ) : (
        BRAND.logoText
      )}
      <span className="size-1.5 rounded-full bg-coral" aria-hidden />
    </Link>
  );
}

function ViewAsToggle({ role, onChange }: { role: Role; onChange: (role: Role) => void }) {
  return (
    <div>
      <p className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-subtle">Viewing as</p>
      <Tabs
        size="sm"
        label="Viewing as"
        className="w-full"
        value={role}
        onChange={(next) => next !== role && onChange(next)}
        items={[
          { value: "MENTOR", label: VOCAB.Expert },
          { value: "MENTEE", label: VOCAB.Attendee }
        ]}
      />
    </div>
  );
}

function ProfileRow({ user, className }: { user: any | null; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-control px-1", className)}>
      <Avatar name={user?.name} size="sm" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">{user?.name ?? " "}</p>
        <p className="truncate text-xs text-muted">{user?.title ?? (user?.role === "MENTOR" ? VOCAB.Expert : VOCAB.Attendee)}</p>
      </div>
    </div>
  );
}
