"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Shield,
  Users,
  FileText,
  Vote,
  Gift,
  TrendingUp,
  Activity,
  MapPin,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { AdminStatsOut } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const STAT_CARDS = [
  {
    key: "total_users",
    label: "Total Usuarios",
    icon: Users,
    gradient: "from-blue-500/20 to-cyan-500/10",
    iconColor: "text-blue-500",
  },
  {
    key: "total_posts",
    label: "Publicaciones",
    icon: FileText,
    gradient: "from-bcp-gold-500/20 to-purple-400/10",
    iconColor: "text-bcp-gold-400",
  },
  {
    key: "total_proposals",
    label: "Propuestas",
    icon: Vote,
    gradient: "from-amber-500/20 to-orange-500/10",
    iconColor: "text-amber-500",
  },
  {
    key: "total_votes",
    label: "Votos emitidos",
    icon: Activity,
    gradient: "from-[#16A34A]/20 to-emerald-500/10",
    iconColor: "text-emerald-400",
  },
];

export default function ModeratorPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState<AdminStatsOut | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user?.role !== "MODERATOR") {
      router.push("/feed");
      return;
    }
    if (user?.role === "MODERATOR") {
      api.admin
        .stats()
        .then(setStats)
        .catch(() => toast.error("No se pudieron cargar las estadísticas"))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  if (authLoading || (user && user.role !== "MODERATOR")) {
    return (
      <div className="flex items-center justify-center py-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        >
          <Shield className="h-10 w-10 text-primary" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-4">
      {/* Header */}
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-bcp-gold-500/10 flex items-center justify-center shrink-0">
            <Shield className="h-5 w-5 text-bcp-gold-400" />
          </div>
          <div>
            <h1 className="font-heading font-extrabold text-2xl tracking-tight">
              Moderación
            </h1>
            <p className="text-sm text-muted-foreground">
              Panel de control para moderadores
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STAT_CARDS.map((sc) => (
            <Skeleton key={sc.key} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : stats ? (
        <>
          {/* Stat cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STAT_CARDS.map((sc, i) => {
              const value =
                sc.key === "total_users"
                  ? stats.total_users
                  : sc.key === "total_posts"
                    ? stats.total_posts
                    : sc.key === "total_proposals"
                      ? stats.total_proposals
                      : stats.total_votes;

              return (
                <motion.div
                  key={sc.key}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Card className="border-bcp-gold-500/8 bg-card backdrop-blur-sm">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div
                          className={cn(
                            "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center",
                            sc.gradient,
                          )}
                        >
                          <sc.icon className={cn("h-5 w-5", sc.iconColor)} />
                        </div>
                        <TrendingUp className="h-4 w-4 text-muted-foreground/30" />
                      </div>
                      <p className="font-heading font-black text-3xl text-foreground">
                        {value?.toLocaleString("es-PE") ?? 0}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 font-medium">
                        {sc.label}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Posts by type + Users by district */}
          <div className="grid gap-4 sm:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-bcp-gold-500/8 bg-card backdrop-blur-sm">
                <CardContent className="p-5">
                  <h3 className="font-heading font-bold text-base mb-4 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-bcp-gold-400" />
                    Publicaciones por tipo
                  </h3>
                  <div className="space-y-3">
                    {[
                      { key: "PROBLEM", label: "Problemas", color: "bg-amber-500" },
                      {
                        key: "INITIATIVE",
                        label: "Iniciativas",
                        color: "bg-bcp-gold-500",
                      },
                      {
                        key: "VOLUNTEER",
                        label: "Voluntariados",
                        color: "bg-emerald-500",
                      },
                    ].map((item) => {
                      const count = stats.posts_by_type[item.key] ?? 0;
                      const total = stats.total_posts || 1;
                      const pct = Math.round((count / total) * 100);
                      return (
                        <div key={item.key} className="flex items-center gap-3">
                          <div
                            className={cn(
                              "w-2.5 h-2.5 rounded-full shrink-0",
                              item.color,
                            )}
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between text-sm mb-0.5">
                              <span className="font-medium">{item.label}</span>
                              <span className="font-bold tabular-nums">
                                {count}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  item.color,
                                )}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Card className="border-bcp-gold-500/8 bg-card backdrop-blur-sm">
                <CardContent className="p-5">
                  <h3 className="font-heading font-bold text-base mb-4 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-400" />
                    Usuarios por distrito
                  </h3>
                  {Object.keys(stats.users_by_district).length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      No hay datos de distritos
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {Object.entries(stats.users_by_district)
                        .sort(([, a], [, b]) => b - a)
                        .map(([district, count]) => (
                          <div
                            key={district}
                            className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/[0.04] transition-colors"
                          >
                            <span className="text-sm font-medium truncate mr-2">
                              {district}
                            </span>
                            <Badge variant="secondary" className="shrink-0">
                              {count}
                            </Badge>
                          </div>
                        ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Recent activity */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="border-bcp-gold-500/8 bg-card backdrop-blur-sm">
              <CardContent className="p-5">
                <h3 className="font-heading font-bold text-base mb-4 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-amber-500" />
                  Actividad reciente
                </h3>

                {stats.recent_activity.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    No hay actividad reciente
                  </p>
                ) : (
                  <div className="space-y-2">
                    {stats.recent_activity.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-bcp-gold-500/8 flex items-center justify-center shrink-0">
                          <FileText className="h-4 w-4 text-bcp-gold-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            por {item.user_name}
                          </p>
                        </div>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {new Date(item.created_at).toLocaleDateString(
                            "es-PE",
                            { day: "numeric", month: "short" },
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Additional stats */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-bcp-gold-500/5 to-purple-500/5 border border-bcp-gold-500/10"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
              <Gift className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="font-heading font-extrabold text-2xl">
                {stats.total_opportunities_claimed}
              </p>
              <p className="text-xs text-muted-foreground">
                Oportunidades reclamadas
              </p>
            </div>
          </motion.div>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <AlertTriangle className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <p className="text-muted-foreground font-medium">
            No se pudieron cargar las estadísticas
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => window.location.reload()}
          >
            Reintentar
          </Button>
        </motion.div>
      )}
    </div>
  );
}
