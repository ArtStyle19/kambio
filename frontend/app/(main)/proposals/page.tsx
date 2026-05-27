"use client";

import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  Plus,
  Trash2,
  Vote,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input, FormField } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { ProposalOut } from "@/types";
import { DISTRICTS, LEVEL_COLORS, LEVEL_BG } from "@/types";

function getTimeRemaining(deadline: string): {
  total: number;
  days: number;
  hours: number;
  minutes: number;
  expired: boolean;
} {
  const now = Date.now();
  const end = new Date(deadline).getTime();
  const total = end - now;
  if (total <= 0) {
    return { total: 0, days: 0, hours: 0, minutes: 0, expired: true };
  }
  return {
    total,
    days: Math.floor(total / (1000 * 60 * 60 * 24)),
    hours: Math.floor((total / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((total / (1000 * 60)) % 60),
    expired: false,
  };
}

function CountdownBadge({ deadline }: { deadline: string }) {
  const [remaining, setRemaining] = useState(() => getTimeRemaining(deadline));

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(getTimeRemaining(deadline));
    }, 60_000);
    return () => clearInterval(timer);
  }, [deadline]);

  if (remaining.expired) {
    return (
      <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
        <Clock className="h-3 w-3" />
        Finalizada
      </span>
    );
  }

  if (remaining.days > 0) {
    return (
      <span
        className={cn(
          "text-xs font-semibold flex items-center gap-1",
          remaining.days <= 1 ? "text-amber-600" : "text-emerald-600",
        )}
      >
        <Clock className="h-3 w-3" />
        {remaining.days}d {remaining.hours}h
      </span>
    );
  }

  return (
    <span className="text-xs font-semibold text-amber-600 flex items-center gap-1">
      <Clock className="h-3 w-3" />
      {remaining.hours}h {remaining.minutes}m
    </span>
  );
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  OPEN: { label: "Abierta", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-400" },
  CLOSED: { label: "Cerrada", className: "bg-muted text-muted-foreground" },
};

function ProposalCardSkeleton() {
  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-xl" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="space-y-2 pt-2">
        <Skeleton className="h-10 w-full rounded-xl" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    </Card>
  );
}

interface CreateProposalDialogProps {
  onCreated: () => void;
}

function CreateProposalDialog({ onCreated }: CreateProposalDialogProps) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [deadline, setDeadline] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);

  const addOption = () => {
    if (options.length < 6) {
      setOptions([...options, ""]);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedOptions = options.map((o) => o.trim()).filter(Boolean);
    if (trimmedOptions.length < 2) {
      toast.error("Agrega al menos 2 opciones");
      return;
    }
    setLoading(true);
    try {
      await api.proposals.create({
        title: title.trim(),
        description: description.trim(),
        district,
        deadline: new Date(deadline).toISOString(),
        options: trimmedOptions,
      });
      toast.success("Propuesta creada exitosamente");
      setOpen(false);
      resetForm();
      onCreated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al crear propuesta");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDistrict(user?.district ?? "");
    setDeadline("");
    setOptions(["", ""]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full shadow-clay" size="lg">
          <Plus className="h-5 w-5" />
          Nueva Propuesta
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Vote className="h-6 w-6 text-primary" />
            Nueva Propuesta
          </DialogTitle>
          <DialogDescription>
            Crea una votación para que la comunidad decida.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <FormField label="Título">
            <Input
              placeholder="Ej: Mejorar el parque central"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={150}
            />
          </FormField>
          <FormField label="Descripción">
            <Textarea
              placeholder="Describe tu propuesta en detalle..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={1000}
              className="min-h-[80px]"
            />
          </FormField>
          <FormField label="Distrito">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              required
              className="flex h-11 w-full rounded-xl border-2 border-input bg-background px-4 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:border-transparent transition-all duration-200"
            >
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Fecha límite">
            <Input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
              min={new Date().toISOString().slice(0, 16)}
            />
          </FormField>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Opciones ({options.length}/6)</Label>
              {options.length < 6 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  + Agregar opción
                </button>
              )}
            </div>
            <AnimatePresence>
              {options.map((opt, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2"
                >
                  <Input
                    placeholder={`Opción ${i + 1}`}
                    value={opt}
                    onChange={(e) => updateOption(i, e.target.value)}
                    required
                    className="flex-1"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(i)}
                      className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex gap-3 pt-2">
            <DialogClose asChild>
              <Button variant="outline" type="button" className="flex-1">
                Cancelar
              </Button>
            </DialogClose>
            <Button type="submit" className="flex-1" loading={loading} variant="accent">
              <Vote className="h-4 w-4" />
              Crear Propuesta
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ProposalsPage() {
  const [proposals, setProposals] = useState<ProposalOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingId, setVotingId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("ALL");

  const loadProposals = useCallback(async () => {
    setLoading(true);
    try {
      const params: { status?: string; page?: number; size?: number } = {
        page: 1,
        size: 50,
      };
      if (activeTab !== "ALL") {
        params.status = activeTab;
      }
      const data = await api.proposals.list(params);
      setProposals(data.items);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al cargar propuestas");
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  const handleVote = async (proposalId: number, optionId: number) => {
    setVotingId(proposalId);
    try {
      const updated = await api.proposals.vote(proposalId, optionId);
      setProposals((prev) => prev.map((p) => (p.id === proposalId ? updated : p)));
      toast.success("¡Voto registrado!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al votar");
    } finally {
      setVotingId(null);
    }
  };

  const openProposals = proposals.filter((p) => p.status === "OPEN");
  const closedProposals = proposals.filter((p) => p.status === "CLOSED");
  const displayedProposals = activeTab === "OPEN" ? openProposals : activeTab === "CLOSED" ? closedProposals : proposals;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading font-extrabold text-3xl gradient-text">Votaciones</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Participa en las decisiones de tu comunidad
        </p>
      </div>

      <CreateProposalDialog onCreated={loadProposals} />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          <TabsTrigger value="ALL" className="flex-1">
            Todas
          </TabsTrigger>
          <TabsTrigger value="OPEN" className="flex-1">
            Abiertas
          </TabsTrigger>
          <TabsTrigger value="CLOSED" className="flex-1">
            Cerradas
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {loading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {[...Array(3)].map((_, i) => (
                <ProposalCardSkeleton key={i} />
              ))}
            </motion.div>
          ) : displayedProposals.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Vote className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-heading font-bold text-lg mb-1">
                No hay votaciones activas
              </h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                {activeTab === "ALL"
                  ? "No hay propuestas aún. ¡Sé el primero en crear una!"
                  : activeTab === "OPEN"
                    ? "No hay votaciones abiertas en este momento."
                    : "No hay votaciones cerradas."}
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="space-y-4">
                {displayedProposals.map((proposal, index) => (
                  <ProposalCard
                    key={proposal.id}
                    proposal={proposal}
                    index={index}
                    onVote={handleVote}
                    votingId={votingId}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface ProposalCardProps {
  proposal: ProposalOut;
  index: number;
  onVote: (proposalId: number, optionId: number) => Promise<void>;
  votingId: number | null;
}

function ProposalCard({ proposal, index, onVote, votingId }: ProposalCardProps) {
  const isOpen = proposal.status === "OPEN";
  const hasVoted = proposal.my_vote_option_id !== null;
  const isVoting = votingId === proposal.id;
  const badge = STATUS_BADGE[proposal.status] ?? STATUS_BADGE.CLOSED;

  const authorInitials = proposal.author.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const maxVotes = Math.max(...proposal.options.map((o) => o.votes), 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
      layout
    >
      <Card className={cn("overflow-hidden", !isOpen && "opacity-75")}>
        <CardContent className="p-5 space-y-4">
          {/* Header: Author + Status + District */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={cn(
                  "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 text-white font-heading font-bold text-xs",
                  `bg-gradient-to-br ${LEVEL_BG[proposal.author.level] ?? "from-primary to-accent"}`,
                )}
              >
                {authorInitials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{proposal.author.name}</p>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-1.5 py-0.5 rounded-md",
                      LEVEL_COLORS[proposal.author.level],
                    )}
                  >
                    {proposal.author.level}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {proposal.author.reputation_points} pts
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge className={cn("text-[10px] border-0", badge.className)}>
                {badge.label}
              </Badge>
            </div>
          </div>

          {/* Title + Description */}
          <div>
            <h3 className="font-heading font-bold text-lg leading-tight">
              {proposal.title}
            </h3>
            {proposal.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {proposal.description}
              </p>
            )}
          </div>

          {/* Meta: District + Deadline + Votes */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {proposal.district}
            </span>
            <CountdownBadge deadline={proposal.deadline} />
            <span className="flex items-center gap-1 font-semibold">
              <Users className="h-3.5 w-3.5" />
              {proposal.total_votes} votos
            </span>
          </div>

          {/* Options */}
          <div className="space-y-2">
            {proposal.options.map((option) => {
              const isSelected = proposal.my_vote_option_id === option.id;
              const maxBarWidth = option.votes > 0 ? Math.max((option.votes / maxVotes) * 100, 6) : 0;

              if (!hasVoted && isOpen) {
                return (
                  <motion.button
                    key={option.id}
                    whileTap={{ scale: 0.98 }}
                    whileHover={{ scale: 1.01 }}
                    onClick={() => onVote(proposal.id, option.id)}
                    disabled={isVoting}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl border-2 border-border/50 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 text-left",
                      isVoting && "opacity-50 pointer-events-none",
                    )}
                  >
                    <div className="w-5 h-5 rounded-full border-2 border-muted-foreground/40 flex items-center justify-center shrink-0">
                      {isVoting ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full"
                        />
                      ) : null}
                    </div>
                    <span className="text-sm font-semibold flex-1">{option.text}</span>
                    <span className="text-xs text-muted-foreground">{option.votes}</span>
                  </motion.button>
                );
              }

              return (
                <motion.div
                  key={option.id}
                  initial={false}
                  animate={{ opacity: 1 }}
                  className={cn(
                    "relative flex items-center gap-3 p-3 rounded-xl border-2 overflow-hidden transition-colors duration-200",
                    isSelected
                      ? "border-primary/60 bg-primary/5"
                      : "border-border/50 bg-transparent",
                  )}
                >
                  {/* Background fill bar */}
                  {option.votes > 0 && (
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${maxBarWidth}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className={cn(
                        "absolute inset-0 rounded-xl -z-0",
                        isSelected ? "bg-primary/15" : "bg-muted/60",
                      )}
                    />
                  )}
                  <div className="relative z-10 flex items-center gap-3 w-full">
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center shrink-0",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "border-2 border-muted-foreground/30",
                      )}
                    >
                      {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-semibold">{option.text}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={cn(
                          "text-sm font-bold",
                          isSelected && "text-primary",
                        )}
                      >
                        {option.percentage.toFixed(1)}%
                      </span>
                      <span className="text-xs text-muted-foreground ml-1.5">
                        ({option.votes})
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Footer: vote call-to-action */}
          {isOpen && !hasVoted && (
            <p className="text-xs text-muted-foreground text-center pt-1">
              Toca una opción para votar
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
