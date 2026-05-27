"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Crown, Medal, MapPin, Users, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { DISTRICTS } from "@/types";
import type { LeaderboardOut, LeaderboardEntry } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const LEVEL_BADGE_COLORS: Record<string, string> = {
  Semilla: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Brote: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Raíz: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  Tronco: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  Bosque: "bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/30",
};

const PERIOD_OPTIONS = [
  { value: "all", label: "General" },
  { value: "month", label: "Este mes" },
  { value: "week", label: "Esta semana" },
] as const;

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

function RankIcon({ rank }: { rank: number }) {
  switch (rank) {
    case 1:
      return (
        <div className="relative flex items-center justify-center w-9 h-9 shrink-0">
          <Crown className="h-6 w-6 text-bcp-gold-400 fill-bcp-gold-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
        </div>
      );
    case 2:
      return (
        <div className="relative flex items-center justify-center w-9 h-9 shrink-0">
          <Medal className="h-6 w-6 text-slate-300 fill-slate-300" />
        </div>
      );
    case 3:
      return (
        <div className="relative flex items-center justify-center w-9 h-9 shrink-0">
          <Medal className="h-6 w-6 text-amber-700 fill-amber-700" />
        </div>
      );
    default:
      return (
        <span className="w-9 h-9 flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0">
          {rank}
        </span>
      );
  }
}

function getTopRowClass(rank: number) {
  switch (rank) {
    case 1:
      return "bg-bcp-gold-500/[0.04] border-bcp-gold-500/15";
    case 2:
      return "bg-slate-500/[0.04] border-slate-500/10";
    case 3:
      return "bg-amber-800/[0.04] border-amber-800/10";
    default:
      return "";
  }
}

function EntrySkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl glass">
      <Skeleton className="h-9 w-9 rounded-full shrink-0 bg-white/[0.05]" />
      <Skeleton className="h-10 w-10 rounded-xl shrink-0 bg-white/[0.05]" />
      <div className="flex-1 space-y-1.5 min-w-0">
        <Skeleton className="h-4 w-28 bg-white/[0.05]" />
        <Skeleton className="h-3 w-20 bg-white/[0.05]" />
      </div>
      <div className="text-right space-y-1 shrink-0">
        <Skeleton className="h-4 w-12 ml-auto bg-white/[0.05]" />
        <Skeleton className="h-5 w-16 rounded-full ml-auto bg-white/[0.05]" />
      </div>
    </div>
  );
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<string>("all");
  const [district, setDistrict] = useState<string>("");
  const [data, setData] = useState<LeaderboardOut | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.reputation
      .leaderboard({
        period: period !== "all" ? period : undefined,
        district: district || undefined,
      })
      .then(setData)
      .catch(() => {
        toast.error("No se pudo cargar el ranking");
      })
      .finally(() => setLoading(false));
  }, [period, district]);

  const entries = data?.items ?? [];

  return (
    <div className="min-h-screen bg-background pt-20">
      <div className="max-w-2xl mx-auto px-4 pb-12 space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-bcp-gold-500/10 flex items-center justify-center shrink-0">
              <Trophy className="h-5 w-5 text-bcp-gold-400" />
            </div>
            <div>
              <h1 className="font-heading font-extrabold text-2xl tracking-tight text-foreground">
                Ranking
              </h1>
              <p className="text-sm text-muted-foreground">
                Líderes de reputación comunitaria
              </p>
            </div>
          </div>
        </div>

        {!loading && entries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-3 p-4 rounded-2xl glass"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
              <Users className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-heading font-extrabold text-foreground">
                {entries.length}
              </p>
              <p className="text-xs text-muted-foreground">Participantes</p>
            </div>
            {data?.district && (
              <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground bg-white/[0.04] px-2.5 py-1 rounded-full">
                <MapPin className="h-3 w-3 text-bcp-gold-400" />
                {data.district}
              </div>
            )}
          </motion.div>
        )}

        <div className="space-y-3">
          <Tabs value={period} onValueChange={setPeriod}>
            <TabsList className="w-full glass">
              {PERIOD_OPTIONS.map((opt) => (
                <TabsTrigger key={opt.value} value={opt.value} className="flex-1">
                  {opt.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="relative">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full h-11 px-4 pr-10 rounded-2xl border border-white/[0.06] bg-card text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-bcp-gold-500/30 focus:border-transparent appearance-none cursor-pointer"
            >
              <option value="">Todos los distritos</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <EntrySkeleton key={i} />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.04] flex items-center justify-center mb-4">
              <Trophy className="h-8 w-8 text-muted-foreground/20" />
            </div>
            <p className="text-muted-foreground font-medium">
              No hay rankings disponibles
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              No se encontraron participantes en este período
            </p>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-2"
          >
            {entries.map((entry) => {
              const isMe = user?.id === entry.user_id;
              const isTop3 = entry.rank <= 3;

              return (
                <motion.div
                  key={entry.user_id}
                  variants={itemVariants}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 rounded-2xl border transition-colors glass",
                    isTop3 && getTopRowClass(entry.rank),
                    isMe && "ring-2 ring-bcp-gold-500/40 ring-offset-1 ring-offset-background",
                    entry.rank === 1 && "shadow-[0_0_30px_rgba(245,158,11,0.12)]",
                  )}
                >
                  <RankIcon rank={entry.rank} />

                  <Avatar className="h-10 w-10 shrink-0 ring-2 ring-white/[0.06]">
                    <AvatarImage src={entry.avatar_url || undefined} />
                    <AvatarFallback className="text-xs bg-bcp-gold-500/10 text-bcp-gold-400">
                      {entry.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate text-foreground">
                      {entry.name}
                      {isMe && (
                        <span className="ml-1.5 text-[10px] text-bcp-gold-400 font-bold">
                          TÚ
                        </span>
                      )}
                    </p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{entry.district}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold tabular-nums text-bcp-gold-400">
                      {entry.points.toLocaleString("es-PE")}
                    </p>
                    <Badge
                      className={cn(
                        "text-[10px] px-2 py-0 h-5 font-semibold border",
                        LEVEL_BADGE_COLORS[entry.level] ??
                          "bg-muted text-muted-foreground",
                      )}
                    >
                      {entry.level}
                    </Badge>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
