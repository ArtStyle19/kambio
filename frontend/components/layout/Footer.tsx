"use client";

import { useRouter } from "next/navigation";
import { Leaf, Heart, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const FOOTER_LINKS = {
  Navegación: [
    { label: "Inicio", href: "/" },
    { label: "Ranking", href: "/leaderboard" },
    { label: "Partners", href: "/partners" },
    { label: "Sobre nosotros", href: "/about" },
    { label: "Contacto", href: "/contact" },
  ],
  Recursos: [
    { label: "Iniciar sesión", href: "/login" },
    { label: "Registrarse", href: "/register" },
    { label: "Términos de uso", href: "#" },
    { label: "Privacidad", href: "#" },
  ],
};

export function Footer() {
  const router = useRouter();

  return (
    <footer className="relative bg-card border-t border-white/[0.04]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-bcp-red-500 to-bcp-red-700 flex items-center justify-center">
                <Leaf className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading font-extrabold text-xl text-foreground">
                Kambio
              </span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Transformamos la acción comunitaria en oportunidades reales para
              los jóvenes peruanos.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/register")}
              className="border-white/10 text-muted-foreground hover:text-foreground gap-2"
            >
              Únete gratis
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-heading font-extrabold text-base mb-4 text-foreground">
                {category}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => router.push(link.href)}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Heart className="h-3 w-3 text-rose-400 fill-rose-400" />
            <span>Hecho con pasión en Perú</span>
            <MapPin className="h-3 w-3 ml-1" />
            <span>Lima, 2026</span>
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} CivicYouth. Todos los derechos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
