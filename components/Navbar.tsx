"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSession, logout } from "@/utils/auth";
import { cn } from "@/lib/cn";
import Icon from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/Modal";

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="ResumeAI home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25 transition-transform duration-300 group-hover:scale-105">
        <Icon name="logo" className="h-5 w-5" strokeWidth={2} />
      </span>
      <span className="text-lg font-bold tracking-tight text-slate-900">
        Resume<span className="text-indigo-600">AI</span>
      </span>
    </Link>
  );
}

function Avatar({ name, size = "sm" }: { name: string | null; size?: "sm" | "md" }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 font-semibold text-white",
        size === "sm" ? "h-8 w-8 text-sm" : "h-10 w-10 text-base"
      )}
      aria-hidden="true"
    >
      {name?.charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  // Menus remember the path they were opened on, so they close automatically after navigation.
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenPath === pathname;
  const menuOpen = menuOpenPath === pathname;
  const setMobileOpen = (open: boolean | ((o: boolean) => boolean)) =>
    setMobileOpenPath((cur) => ((typeof open === "function" ? open(cur === pathname) : open) ? pathname : null));
  const setMenuOpen = (open: boolean | ((o: boolean) => boolean)) =>
    setMenuOpenPath((cur) => ((typeof open === "function" ? open(cur === pathname) : open) ? pathname : null));
  const [confirmLogout, setConfirmLogout] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Refresh auth state on navigation (login/logout change cookies).
  useEffect(() => {
    let cancelled = false;
    void getSession().then((session) => {
      if (cancelled) return;
      setAuthed(session.authenticated);
      setUsername(session.username);
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onResize = () => setMobileOpenPath(null);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Close menus on outside click / Escape
  useEffect(() => {
    if (!menuOpen && !mobileOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpenPath(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpenPath(null);
        setMobileOpenPath(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, mobileOpen]);

  const requestLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    setConfirmLogout(true);
  };

  const navLink = (href: string, label: string) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(href));
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        )}
      >
        {label}
      </Link>
    );
  };

  return (
    <>
      <nav
        className={cn(
          "sticky top-0 z-50 border-b transition-all duration-300",
          scrolled || mobileOpen ? "border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl" : "border-transparent bg-white/60 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Logo />

          {/* Desktop */}
          <div className="hidden items-center gap-2 md:flex">
            {authed === null ? (
              <div className="h-8 w-40 animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />
            ) : authed ? (
              <>
                {navLink("/", "Home")}
                {navLink("/dashboard", "Dashboard")}
                <div className="relative ml-2" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((o) => !o)}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2.5 transition-colors hover:bg-slate-100"
                  >
                    <Avatar name={username} />
                    <span className="max-w-[120px] truncate text-sm font-medium text-slate-700">{username}</span>
                    <Icon name="chevronDown" className={cn("h-4 w-4 text-slate-400 transition-transform", menuOpen && "rotate-180")} strokeWidth={2} />
                  </button>
                  {menuOpen && (
                    <div role="menu" className="animate-scale-in absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
                      <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                        <Avatar name={username} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900">{username}</p>
                          <p className="text-xs text-slate-500">Signed in</p>
                        </div>
                      </div>
                      <div className="p-1.5">
                        <Link role="menuitem" onClick={() => setMenuOpenPath(null)} href="/dashboard" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                          <Icon name="grid" className="h-4 w-4 text-slate-400" />
                          Dashboard
                        </Link>
                        <Link role="menuitem" onClick={() => setMenuOpenPath(null)} href="/dashboard?tab=analyze" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                          <Icon name="upload" className="h-4 w-4 text-slate-400" />
                          Analyze a resume
                        </Link>
                        <button
                          role="menuitem"
                          type="button"
                          onClick={requestLogout}
                          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                        >
                          <Icon name="logout" className="h-4 w-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {navLink("/login", "Sign in")}
                <ButtonLink href="/signup" size="md" iconRight="arrowRight">
                  Get started
                </ButtonLink>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <Icon name={mobileOpen ? "x" : "menu"} className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div id="mobile-menu" className="animate-slide-down border-t border-slate-100 bg-white md:hidden">
            <div className="mx-auto max-w-7xl space-y-1 px-4 py-4">
              {authed ? (
                <>
                  <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                    <Avatar name={username} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{username}</p>
                      <p className="text-xs text-slate-500">Signed in</p>
                    </div>
                  </div>
                  <MobileLink href="/" icon="home" label="Home" active={pathname === "/"} />
                  <MobileLink href="/dashboard" icon="grid" label="Dashboard" active={pathname.startsWith("/dashboard")} />
                  <button
                    type="button"
                    onClick={requestLogout}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <Icon name="logout" className="h-5 w-5" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <MobileLink href="/login" icon="user" label="Sign in" active={pathname === "/login"} />
                  <ButtonLink href="/signup" fullWidth size="lg" iconRight="arrowRight" className="mt-2">
                    Get started
                  </ButtonLink>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign out?"
        description="You will need to sign in again to access your dashboard."
        confirmLabel="Sign out"
        tone="danger"
        icon="logout"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          void logout();
        }}
      />
    </>
  );
}

function MobileLink({ href, icon, label, active }: { href: string; icon: "home" | "grid" | "user"; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
        active ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-50"
      )}
    >
      <Icon name={icon} className="h-5 w-5" />
      {label}
    </Link>
  );
}
