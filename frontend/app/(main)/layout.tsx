"use client";

import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  HeartHandshake,
  Vote,
  Gift,
  Shield,
  LogOut,
  Leaf,
  Menu,
  X,
  User as UserIcon,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/feed", label: "Feed", icon: LayoutDashboard },
  { href: "/proposals", label: "Votaciones", icon: Vote },
  { href: "/opportunities", label: "Oportunidades", icon: Gift },
];

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, logout, refresh } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(e.target as Node)
      ) {
        setSidebarOpen(false);
      }
    };
    if (sidebarOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [sidebarOpen]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        >
          <Leaf className="h-10 w-10 text-bcp-gold-400" />
        </motion.div>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 glass border-b border-white/[0.04]">
        <div className="flex items-center justify-between h-16 px-4 max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-white/[0.04] transition-colors"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5 text-muted-foreground" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-bcp-red-500 to-bcp-red-700 flex items-center justify-center shadow-glow-red hidden sm:flex">
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <h1 className="font-heading font-extrabold text-xl gradient-text hidden sm:block">
              Kambio
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push("/profile")}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/[0.04] transition-colors"
            >
              <Avatar className="h-8 w-8 ring-2 ring-white/[0.06]">
                <AvatarImage src={user.avatar_url || undefined} />
                <AvatarFallback className="text-xs bg-bcp-gold-500/10 text-bcp-gold-400">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-semibold hidden sm:block max-w-[120px] truncate text-foreground">
                {user.name}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              ref={sidebarRef}
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-card border-r border-white/[0.04] z-50 flex flex-col lg:hidden"
            >
              <SidebarContent
                user={user}
                pathname={pathname}
                onClose={() => setSidebarOpen(false)}
                onLogout={logout}
                router={router}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed top-16 left-0 bottom-0 w-64 flex-col border-r border-white/[0.04] bg-card/50 backdrop-blur-sm">
        <SidebarContent
          user={user}
          pathname={pathname}
          side
          onLogout={logout}
          router={router}
        />
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64 min-h-[calc(100vh-4rem-4rem)] lg:min-h-[calc(100vh-4rem)]">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass border-t border-white/[0.04]">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-200 min-w-0",
                  active
                    ? "text-bcp-gold-400"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5",
                    active && "drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]",
                  )}
                />
                <span className="text-[10px] font-semibold truncate">
                  {item.label}
                </span>
                {active && (
                  <motion.div
                    layoutId="bottom-nav-active"
                    className="absolute -top-0.5 h-0.5 w-8 rounded-full bg-bcp-gold-400"
                  />
                )}
              </button>
            );
          })}
          {user.role === "MODERATOR" && (
            <button
              onClick={() => router.push("/moderator")}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-2 rounded-2xl transition-all duration-200 min-w-0",
                pathname === "/moderator" || pathname.startsWith("/moderator/")
                  ? "text-bcp-gold-400"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Shield
                className={cn(
                  "h-5 w-5",
                  (pathname === "/moderator" ||
                    pathname.startsWith("/moderator/")) &&
                    "drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]",
                )}
              />
              <span className="text-[10px] font-semibold truncate">Mod</span>
              {(pathname === "/moderator" ||
                pathname.startsWith("/moderator/")) && (
                <motion.div
                  layoutId="bottom-nav-active"
                  className="absolute -top-0.5 h-0.5 w-8 rounded-full bg-bcp-gold-400"
                />
              )}
            </button>
          )}
        </div>
      </nav>

      {/* Bottom spacer for mobile */}
      <div className="h-16 lg:hidden" />
    </div>
  );
}

function SidebarContent({
  user,
  pathname,
  onClose,
  onLogout,
  router,
  side,
}: {
  user: any;
  pathname: string;
  onClose?: () => void;
  onLogout: () => void;
  router: any;
  side?: boolean;
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 flex items-center justify-between border-b border-white/[0.04]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-bcp-red-500 to-bcp-red-700 flex items-center justify-center shadow-glow-red">
            <Leaf className="h-4 w-4 text-white" />
          </div>
          <span className="font-heading font-extrabold text-lg gradient-text">
            Kambio
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/[0.04]"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        )}
      </div>

      <div className="px-4 pb-4">
        <button
          onClick={() => {
            router.push("/profile");
            onClose?.();
          }}
          className="flex items-center gap-3 p-3 w-full rounded-2xl hover:bg-white/[0.04] transition-colors"
        >
          <Avatar className="h-10 w-10 ring-2 ring-white/[0.06]">
            <AvatarImage src={user.avatar_url || undefined} />
            <AvatarFallback className="bg-bcp-gold-500/10 text-bcp-gold-400">
              {user.name
                .split(" ")
                .map((n: string) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="text-left min-w-0">
            <p className="text-sm font-bold text-foreground truncate">
              {user.name}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user.district}
            </p>
          </div>
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <button
              key={item.href}
              onClick={() => {
                router.push(item.href);
                onClose?.();
              }}
              className={cn(
                "flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200",
                active
                  ? "bg-bcp-gold-500/10 text-bcp-gold-400"
                  : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
        {user.role === "MODERATOR" && (
          <button
            onClick={() => {
              router.push("/moderator");
              onClose?.();
            }}
            className={cn(
              "flex items-center gap-3 w-full px-4 py-3 rounded-2xl font-semibold text-sm transition-all duration-200",
              pathname === "/moderator" || pathname.startsWith("/moderator/")
                ? "bg-bcp-gold-500/10 text-bcp-gold-400"
                : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
            )}
          >
            <Shield className="h-5 w-5" />
            Moderación
          </button>
        )}
      </nav>

      <div className="p-3 border-t border-white/[0.04] mt-auto">
        <button
          onClick={() => {
            onLogout();
            onClose?.();
            router.push("/login");
          }}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-muted-foreground hover:bg-rose-500/10 hover:text-rose-400 transition-all duration-200 font-semibold text-sm"
        >
          <LogOut className="h-5 w-5" />
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
}
