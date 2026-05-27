"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Lock,
  Unlock,
  CheckCircle2,
  Shield,
  Users,
  BookOpen,
  Calendar,
  Sparkles,
  Gift,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { OpportunityOut } from "@/types";

const TYPE_CONFIG: Record<
  string,
  { label: string; icon: typeof BookOpen; badgeClass: string }
> = {
  CURSO: {
    label: "Curso",
    icon: BookOpen,
    badgeClass: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  },
  EVENTO: {
    label: "Evento",
    icon: Calendar,
    badgeClass: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  },
  BENEFICIO: {
    label: "Beneficio",
    icon: Sparkles,
    badgeClass: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  },
};

export default function OpportunitiesPage() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState<OpportunityOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<number | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<OpportunityOut | null>(
    null,
  );

  useEffect(() => {
    fetchOpportunities();
  }, []);

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const data = await api.opportunities.list();
      setOpportunities(data);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Error al cargar oportunidades",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmClaim = async () => {
    if (!confirmDialog) return;
    const id = confirmDialog.id;
    setConfirmDialog(null);
    setClaimingId(id);
    try {
      await api.opportunities.claim(id);
      toast.success("¡Oportunidad reclamada!");
      await fetchOpportunities();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al reclamar");
    } finally {
      setClaimingId(null);
    }
  };

  if (!user) return null;

  const userPoints = user.reputation.points;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Gift className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading font-extrabold text-2xl">
            Oportunidades
          </h1>
          <p className="text-sm text-muted-foreground">
            Desbloquea beneficios con tu reputación
          </p>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : opportunities.length === 0 ? (
        <EmptyState />
      ) : (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {opportunities.map((opp) => (
            <motion.div
              key={opp.id}
              variants={{
                hidden: { opacity: 0, y: 24 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <OpportunityCard
                opportunity={opp}
                userPoints={userPoints}
                claiming={claimingId === opp.id}
                onClaim={() => setConfirmDialog(opp)}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      <Dialog
        open={!!confirmDialog}
        onOpenChange={(open) => {
          if (!open) setConfirmDialog(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Reclamar oportunidad?</DialogTitle>
            <DialogDescription asChild>
              <div>
                {confirmDialog && (
                  <>
                    Estás a punto de reclamar{" "}
                    <strong>{confirmDialog.title}</strong> de{" "}
                    <strong>{confirmDialog.provider}</strong>.
                    {confirmDialog.slots_left > 0 && (
                      <span className="block mt-1 text-emerald-600 font-medium">
                        Quedan {confirmDialog.slots_left} de{" "}
                        {confirmDialog.slots} cupos
                      </span>
                    )}
                  </>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setConfirmDialog(null)}>
              Cancelar
            </Button>
            <Button
              variant="accent"
              loading={claimingId === confirmDialog?.id}
              onClick={handleConfirmClaim}
            >
              Confirmar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OpportunityCard({
  opportunity,
  userPoints,
  claiming,
  onClaim,
}: {
  opportunity: OpportunityOut;
  userPoints: number;
  claiming: boolean;
  onClaim: () => void;
}) {
  const typeMeta = TYPE_CONFIG[opportunity.type];
  const TypeIcon = typeMeta.icon;
  const isLocked = opportunity.status === "locked";
  const isClaimed = opportunity.status === "claimed";
  const missingPoints = isLocked
    ? opportunity.min_reputation - userPoints
    : 0;
  const progressPercent = isLocked
    ? Math.min((userPoints / opportunity.min_reputation) * 100, 100)
    : 0;

  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <div className="relative h-40 bg-gradient-to-br from-muted/50 to-muted overflow-hidden">
        {opportunity.image_url ? (
          <img
            src={opportunity.image_url}
            alt={opportunity.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <TypeIcon className="h-16 w-16 text-muted-foreground/25" />
          </div>
        )}
        <Badge className={cn("absolute top-3 left-3", typeMeta.badgeClass)}>
          {typeMeta.label}
        </Badge>
      </div>

      <CardContent className="flex-1 flex flex-col gap-3">
        <h3 className="font-heading font-bold text-lg leading-tight line-clamp-1">
          {opportunity.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
          {opportunity.description}
        </p>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold shrink-0">
              {opportunity.provider.charAt(0).toUpperCase()}
            </div>
            <span className="truncate">{opportunity.provider}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Shield className="h-4 w-4 text-amber-500 shrink-0" />
            <span className="text-muted-foreground">
              {opportunity.min_reputation} pts requeridos
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">
              {opportunity.slots_left}/{opportunity.slots} cupos
            </span>
          </div>
        </div>

        <div className="mt-2 pt-3 border-t border-border/50">
          {isLocked && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm font-semibold text-muted-foreground">
                  Necesitas {missingPoints} pts más
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-neutral-400 to-neutral-300"
                />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
                <span>{userPoints} pts</span>
                <span>{opportunity.min_reputation} pts</span>
              </div>
            </div>
          )}

          {opportunity.status === "unlocked" && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Unlock className="h-4 w-4 text-emerald-500 shrink-0" />
                <span className="text-sm font-bold text-emerald-600">
                  ¡Disponible!
                </span>
              </div>
              <Button
                variant="accent"
                size="sm"
                className="w-full"
                loading={claiming}
                onClick={onClaim}
              >
                Reclamar
              </Button>
            </div>
          )}

          {isClaimed && (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
              <span className="text-sm font-bold text-primary">Reclamado</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="overflow-hidden">
          <Skeleton className="h-40 w-full rounded-none" />
          <CardContent className="space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-4 w-1/3" />
            </div>
            <Skeleton className="h-9 w-full rounded-xl mt-2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
        <Gift className="h-8 w-8 text-muted-foreground" />
      </div>
      <p className="text-muted-foreground font-medium">
        No hay oportunidades disponibles
      </p>
      <p className="text-sm text-muted-foreground/70 mt-1">
        Vuelve más tarde para descubrir nuevos beneficios
      </p>
    </motion.div>
  );
}
