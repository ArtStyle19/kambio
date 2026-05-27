import type { Metadata } from "next";
import { Toaster } from "sonner";
import { AuthProvider } from "@/hooks/use-auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kambio — Impacto que vale",
  description:
    "Plataforma comunitaria juvenil peruana. Cada acción cívica suma puntos de reputación verificable y desbloquea oportunidades reales.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <AuthProvider>
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              className:
                "rounded-2xl font-body text-sm bg-card text-foreground border border-white/10",
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
