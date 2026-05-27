"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Leaf,
  Menu,
  X,
  Trophy,
  Handshake,
  Info,
  Mail,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/leaderboard", label: "Ranking", icon: Trophy },
  { href: "/partners", label: "Partners", icon: Handshake },
  { href: "/about", label: "Sobre nosotros", icon: Info },
  { href: "/contact", label: "Contacto", icon: Mail },
];

export function PublicNavbar() {
  const router = useRouter();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [router]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/80 backdrop-blur-xl border-b border-white/[0.06] shadow-[0_1px_3px_rgba(0,0,0,0.3)]"
          : "bg-transparent",
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-bcp-red-500 to-bcp-red-700 flex items-center justify-center shadow-[0_0_20px_rgba(242,5,25,0.3)] group-hover:shadow-[0_0_35px_rgba(242,5,25,0.5)] transition-shadow duration-300">
              <Leaf className="h-5 w-5 text-white" />
            </div>
            <span className="font-heading font-extrabold text-xl gradient-text hidden sm:block">
              Kambio
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <button
                key={link.href}
                onClick={() => router.push(link.href)}
                className="px-3.5 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.04] transition-all duration-200"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Button
                onClick={() => router.push("/feed")}
                className="bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-bold shadow-[0_0_20px_rgba(242,5,25,0.3)]"
              >
                Ir al feed
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={() => router.push("/login")}
                  className="border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
                >
                  Iniciar sesión
                </Button>
                <Button
                  onClick={() => router.push("/register")}
                  className="bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-bold shadow-[0_0_20px_rgba(242,5,25,0.3)]"
                >
                  Registrarse
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-card border-r border-white/[0.06] z-50 flex flex-col md:hidden shadow-2xl"
            >
              <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-bcp-red-500 to-bcp-red-700 flex items-center justify-center">
                    <Leaf className="h-4 w-4 text-white" />
                  </div>
                  <span className="font-heading font-extrabold text-lg gradient-text">
                    Kambio
                  </span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-xl hover:bg-white/[0.04]"
                >
                  <X className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>

              <nav className="flex-1 p-4 space-y-1">
                {NAV_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.href}
                      onClick={() => {
                        router.push(link.href);
                        setMobileOpen(false);
                      }}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.04] transition-all duration-200"
                    >
                      {Icon && <Icon className="h-5 w-5" />}
                      {link.label}
                    </button>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-white/[0.06] space-y-2">
                {user ? (
                  <Button
                    onClick={() => {
                      router.push("/feed");
                      setMobileOpen(false);
                    }}
                    className="w-full bg-bcp-gold-500 hover:bg-bcp-gold-400 text-bcp-gold-900 font-bold"
                  >
                    Ir al feed
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                ) : (
                  <>
                    <Button
                      onClick={() => {
                        router.push("/register");
                        setMobileOpen(false);
                      }}
                      className="w-full bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-bold shadow-[0_0_20px_rgba(242,5,25,0.3)]"
                    >
                      Registrarse
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        router.push("/login");
                        setMobileOpen(false);
                      }}
                      className="w-full border-bcp-gold-500/30 text-bcp-gold-400"
                    >
                      Iniciar sesión
                    </Button>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
