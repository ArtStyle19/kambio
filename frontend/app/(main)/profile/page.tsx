"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Shield,
  ShieldOff,
  Eye,
  Award,
  Copy,
  Check,
  ExternalLink,
  QrCode,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { LEVEL_COLORS } from "@/types";
import { MetallicCard, BadgeCoin } from "@/components/reputation/MetallicCard";

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [isPublic, setIsPublic] = useState(user?.is_public ?? true);
  const [updating, setUpdating] = useState(false);
  const [accessLog, setAccessLog] = useState<any[]>([]);
  const [logTotal, setLogTotal] = useState(0);
  const [loadingLog, setLoadingLog] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadAccessLog();
  }, []);

  const loadAccessLog = async () => {
    setLoadingLog(true);
    try {
      const data = await api.auth.accessLog(1, 20);
      setAccessLog(data.items);
      setLogTotal(data.total);
    } catch {
      // silently fail
    } finally {
      setLoadingLog(false);
    }
  };

  const togglePrivacy = async () => {
    setUpdating(true);
    try {
      const res = await api.auth.updatePrivacy(!isPublic);
      setIsPublic(res.is_public);
      await refresh();
      toast.success(res.is_public ? "Perfil público" : "Perfil privado");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error");
    } finally {
      setUpdating(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/u/${user?.id}`;
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  if (!user) return null;

  const points = user.reputation.points;
  const level = user.reputation.level;
  const progress = user.reputation.progress_to_next * 100;
  const initials = user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver
      </button>

      {/* Page title */}
      <div>
        <h1 className="font-heading font-extrabold text-2xl">{user.name}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{user.district} · <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", isPublic ? "text-emerald-400" : "text-muted-foreground")}>
          {isPublic ? "Perfil público" : "Perfil privado"}
        </span></p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="card">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="card" className="gap-1.5 text-xs sm:text-sm">
            <QrCode className="h-3.5 w-3.5" />
            Mi Tarjeta
          </TabsTrigger>
          <TabsTrigger value="reputation" className="gap-1.5 text-xs sm:text-sm">
            <Award className="h-3.5 w-3.5" />
            Reputación
          </TabsTrigger>
          <TabsTrigger value="privacy" className="gap-1.5 text-xs sm:text-sm">
            <Shield className="h-3.5 w-3.5" />
            Privacidad
          </TabsTrigger>
        </TabsList>

        {/* ── TAB: Mi Tarjeta ── */}
        <TabsContent value="card" className="mt-5 space-y-4">
          <MetallicCard
            name={user.name}
            district={user.district}
            avatarUrl={user.avatar_url}
            bio={user.bio}
            userId={user.id}
            points={points}
            level={level}
            nextLevelAt={user.reputation.next_level_at}
            progressToNext={user.reputation.progress_to_next}
            badges={user.badges}
            initials={initials}
          />

          {/* Actions below card */}
          <div className="flex items-center justify-center gap-3 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="gap-2"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copiar enlace
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/u/${user.id}`)}
              className="gap-2"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Ver perfil público
            </Button>
          </div>

          <p className="text-center text-[11px] text-muted-foreground/50">
            Comparte el QR o el enlace — quien lo escanee verá tu tarjeta cívica
          </p>
        </TabsContent>

        {/* ── TAB: Reputación ── */}
        <TabsContent value="reputation" className="mt-5 space-y-4">
          {/* Score summary */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-lg">Reputación</h3>
              <Badge className={LEVEL_COLORS[level] || ""}>{level}</Badge>
            </div>
            <div className="text-center py-2">
              <motion.span
                key={points}
                initial={{ scale: 1.2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="font-heading font-black text-5xl bg-gradient-to-br from-primary to-accent bg-clip-text text-transparent"
              >
                {points}
              </motion.span>
              <p className="text-sm text-muted-foreground mt-1">puntos acumulados</p>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs font-semibold text-muted-foreground mb-1.5">
                <span>{level}</span>
                <span>
                  {user.reputation.next_level_at
                    ? `Próximo: ${user.reputation.next_level_at} pts`
                    : "¡Nivel máximo!"}
                </span>
              </div>
              <div className="h-3 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                />
              </div>
            </div>
          </Card>

          {/* Badges */}
          {user.badges.length > 0 && (
            <Card className="p-5">
              <h3 className="font-heading font-bold text-lg mb-4">Insignias</h3>
              <div className="flex flex-wrap justify-center gap-6">
                {user.badges.map((badge, i) => (
                  <BadgeCoin key={badge.code} badge={badge} delay={i * 0.07} />
                ))}
              </div>
            </Card>
          )}

          {user.badges.length === 0 && (
            <Card className="p-8 text-center">
              <Award className="h-10 w-10 mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                Participa en iniciativas para ganar insignias
              </p>
            </Card>
          )}
        </TabsContent>

        {/* ── TAB: Privacidad ── */}
        <TabsContent value="privacy" className="mt-5 space-y-4">
          {/* Privacy toggle */}
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  isPublic ? "bg-emerald-500/10 text-emerald-400" : "bg-muted text-muted-foreground",
                )}>
                  {isPublic ? <Shield className="h-5 w-5" /> : <ShieldOff className="h-5 w-5" />}
                </div>
                <div>
                  <p className="font-bold text-sm">
                    {isPublic ? "Perfil público" : "Perfil privado"}
                  </p>
                  <p className="text-xs text-muted-foreground max-w-[200px]">
                    {isPublic
                      ? "Bancos y partners pueden consultar tu reputación"
                      : "Tu reputación está oculta para partners externos"}
                  </p>
                </div>
              </div>
              <button
                onClick={togglePrivacy}
                disabled={updating}
                className={cn(
                  "relative w-14 h-8 rounded-full transition-colors duration-200 shrink-0",
                  isPublic ? "bg-emerald-500" : "bg-muted-foreground/30",
                )}
              >
                <motion.div
                  animate={{ x: isPublic ? 24 : 4 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="w-6 h-6 bg-card rounded-full shadow-md absolute top-1"
                />
              </button>
            </div>
          </Card>

          {/* Access log */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="h-5 w-5 text-primary" />
              <h3 className="font-heading font-bold text-lg">Quién consultó tu perfil</h3>
              {logTotal > 0 && (
                <Badge variant="secondary" className="ml-auto text-xs">{logTotal}</Badge>
              )}
            </div>
            {loadingLog ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : accessLog.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Eye className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Ningún partner ha consultado tu perfil aún</p>
              </div>
            ) : (
              <div className="space-y-2">
                {accessLog.map((entry, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/40"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                      {entry.partner_name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold">{entry.partner_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.queried_at).toLocaleDateString("es-PE", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <Badge
                      variant={
                        entry.result_status === "ok"
                          ? "success"
                          : entry.result_status === "private"
                            ? "destructive"
                            : "secondary"
                      }
                      className="text-[10px] shrink-0"
                    >
                      {entry.result_status === "ok"
                        ? "Visto"
                        : entry.result_status === "private"
                          ? "Privado"
                          : "No encontrado"}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
