"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Heart,
  HeartHandshake,
  Lightbulb,
  MapPin,
  MessageSquareText,
  PencilLine,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import type { PostOut, PostCreateForm, Page } from "@/types";
import { DISTRICTS, LEVEL_COLORS, POST_TYPE_LABELS } from "@/types";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FormField, Input } from "@/components/ui/input";
import { PostCardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const TYPE_BADGE_CLASSES: Record<string, string> = {
  PROBLEM: "border-transparent bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  INITIATIVE: "border-transparent bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
  VOLUNTEER: "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
};

const TYPE_ICONS: Record<string, React.ElementType> = {
  PROBLEM: AlertTriangle,
  INITIATIVE: Lightbulb,
  VOLUNTEER: Heart,
};

const FILTER_TABS = [
  { value: "all", label: "Todos" },
  { value: "PROBLEM", label: "Problemas" },
  { value: "INITIATIVE", label: "Iniciativas" },
  { value: "VOLUNTEER", label: "Voluntariados" },
];

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const diff = now - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Ahora";
  if (mins < 60) return `Hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `Hace ${days}d`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `Hace ${weeks} sem`;
  const months = Math.floor(days / 30);
  if (months < 12) return `Hace ${months} m`;
  return `Hace ${Math.floor(days / 365)}a`;
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* -------------------------------------------------------------------------- */
/*  Post Card                                                                 */
/* -------------------------------------------------------------------------- */

function PostCard({
  post,
  onJoin,
  onSupport,
  joiningId,
  supportingId,
}: {
  post: PostOut;
  onJoin: (id: number) => void;
  onSupport: (id: number) => void;
  joiningId: number | null;
  supportingId: number | null;
}) {
  const isActionable = post.type === "INITIATIVE" || post.type === "VOLUNTEER";

  return (
    <Card className="overflow-hidden">
      {post.image_url && (
        <div className="relative h-44 w-full">
          <img
            src={post.image_url}
            alt={post.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        </div>
      )}

      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar className="h-10 w-10 shrink-0">
              <AvatarImage src={post.author.avatar_url || undefined} />
              <AvatarFallback className="text-xs">
                {initials(post.author.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{post.author.name}</p>
              <Badge
                className={cn(
                  "text-[10px] px-2 py-0.5",
                  LEVEL_COLORS[post.author.level],
                )}
              >
                {post.author.level}
              </Badge>
            </div>
          </div>

          <Badge
            className={cn(
              "shrink-0 gap-1 px-2.5 py-1 text-xs font-bold",
              TYPE_BADGE_CLASSES[post.type],
            )}
          >
            {(() => {
              const Icon = TYPE_ICONS[post.type];
              return Icon ? <Icon className="h-3 w-3" /> : null;
            })()}
            {POST_TYPE_LABELS[post.type]?.label ?? post.type}
          </Badge>
        </div>

        <h3 className="font-heading font-bold text-lg leading-snug mt-2">
          {post.title}
        </h3>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
          {post.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {post.district}
          </span>

          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {post.participant_count}
          </span>

          <span className="inline-flex items-center gap-1">
            <HeartHandshake className="h-3.5 w-3.5" />
            {post.support_count}
          </span>

          <span className="text-muted-foreground/70">
            {relativeTime(post.created_at)}
          </span>
        </div>
      </CardContent>

      <CardFooter className="flex-wrap gap-2">
        {isActionable && (
          <Button
            size="sm"
            variant={post.is_participant ? "secondary" : "accent"}
            loading={joiningId === post.id}
            onClick={() => onJoin(post.id)}
            className="flex-1 sm:flex-none"
          >
            {post.is_participant ? "Unido" : "Unirse"}
          </Button>
        )}

        <Button
          size="sm"
          variant={post.has_supported ? "secondary" : "outline"}
          loading={supportingId === post.id}
          onClick={() => onSupport(post.id)}
          className="flex-1 sm:flex-none"
        >
          <HeartHandshake className="h-4 w-4" />
          {post.has_supported ? "Apoyado" : "Apoyar"}
        </Button>
      </CardFooter>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*  Create Post Dialog                                                        */
/* -------------------------------------------------------------------------- */

function CreatePostDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: () => void;
}) {
  const { user } = useAuth();
  const [form, setForm] = useState<PostCreateForm>({
    type: "PROBLEM",
    title: "",
    description: "",
    district: user?.district ?? "",
    location: "",
  });
  const [creating, setCreating] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user?.district && !form.district) {
      setForm((f) => ({ ...f, district: user.district }));
    }
  }, [user]);

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = "El título es obligatorio";
    else if (form.title.trim().length < 6)
      e.title = "Mínimo 6 caracteres";
    if (!form.description.trim()) e.description = "La descripción es obligatoria";
    else if (form.description.trim().length < 20)
      e.description = "Mínimo 20 caracteres";
    if (!form.district.trim()) e.district = "Selecciona un distrito";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = async () => {
    if (!validate()) return;
    setCreating(true);
    try {
      await api.posts.create({
        ...form,
        location: form.location?.trim() || undefined,
      });
      toast.success("Publicación creada");
      onOpenChange(false);
      resetForm();
      onCreated();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al crear");
    } finally {
      setCreating(false);
    }
  };

  const resetForm = () => {
    setForm({
      type: "PROBLEM",
      title: "",
      description: "",
      district: user?.district ?? "",
      location: "",
    });
    setErrors({});
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Crear publicación</DialogTitle>
          <DialogDescription>
            Comparte un problema, iniciativa o voluntariado con tu comunidad.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 mt-4">
          {/* Type selector */}
          <div className="space-y-2">
            <span className="text-sm font-semibold">Tipo de publicación</span>
            <div className="flex gap-2">
              {(["PROBLEM", "INITIATIVE", "VOLUNTEER"] as const).map(
                (type) => {
                  const Icon = TYPE_ICONS[type];
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, type }))}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition-all duration-200",
                        form.type === type
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:border-muted-foreground/40",
                      )}
                    >
                      {Icon && <Icon className="h-3.5 w-3.5" />}
                      {POST_TYPE_LABELS[type]?.label ?? type}
                    </button>
                  );
                },
              )}
            </div>
          </div>

          <FormField label="Título" error={errors.title}>
            <Input
              placeholder="Escribe un título claro..."
              value={form.title}
              onChange={(e) => {
                setForm((f) => ({ ...f, title: e.target.value }));
                if (errors.title) setErrors((p) => ({ ...p, title: "" }));
              }}
              maxLength={120}
            />
          </FormField>

          <FormField label="Descripción" error={errors.description}>
            <Textarea
              placeholder="Describe los detalles, el contexto y cómo otros pueden ayudar..."
              value={form.description}
              onChange={(e) => {
                setForm((f) => ({ ...f, description: e.target.value }));
                if (errors.description)
                  setErrors((p) => ({ ...p, description: "" }));
              }}
              className="min-h-[120px]"
            />
          </FormField>

          <FormField label="Distrito" error={errors.district}>
            <select
              value={form.district}
              onChange={(e) => {
                setForm((f) => ({ ...f, district: e.target.value }));
                if (errors.district) setErrors((p) => ({ ...p, district: "" }));
              }}
              className="flex h-11 w-full rounded-xl border-2 border-input bg-background px-4 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:border-transparent transition-all duration-200"
            >
              <option value="" disabled>
                Selecciona un distrito
              </option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Ubicación (opcional)">
            <Input
              placeholder="Ej. Parque Central, Av. Principal..."
              value={form.location ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, location: e.target.value }))
              }
            />
          </FormField>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                onOpenChange(false);
                resetForm();
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="accent"
              className="flex-1"
              loading={creating}
              onClick={handleCreate}
            >
              <Plus className="h-4 w-4" />
              Publicar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/*  Feed Page                                                                 */
/* -------------------------------------------------------------------------- */

export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<PostOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [joiningId, setJoiningId] = useState<number | null>(null);
  const [supportingId, setSupportingId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [fetchingMore, setFetchingMore] = useState(false);

  const typeParam = filter === "all" ? undefined : filter;

  const fetchPosts = useCallback(
    async (pageNum: number = 1, append: boolean = false) => {
      try {
        const res = await api.posts.list({
          type: typeParam,
          page: pageNum,
          size: 12,
        });
        setPosts((prev) => (append ? [...prev, ...res.items] : res.items));
        setTotal(res.total);
        setPage(pageNum);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Error al cargar publicaciones",
        );
      }
    },
    [typeParam],
  );

  useEffect(() => {
    setLoading(true);
    setPage(1);
    api.posts
      .list({ type: typeParam, page: 1, size: 12 })
      .then((res) => {
        setPosts(res.items);
        setTotal(res.total);
      })
      .catch((err) =>
        toast.error(
          err instanceof Error ? err.message : "Error al cargar",
        ),
      )
      .finally(() => setLoading(false));
  }, [filter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchPosts(1, false);
    setRefreshing(false);
  };

  const handleJoin = async (postId: number) => {
    setJoiningId(postId);
    try {
      const res = await api.posts.join(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                participant_count: res.participant_count,
                is_participant: res.is_participant,
              }
            : p,
        ),
      );
      toast.success(res.is_participant ? "Te has unido" : "Has salido");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al unirse");
    } finally {
      setJoiningId(null);
    }
  };

  const handleSupport = async (postId: number) => {
    setSupportingId(postId);
    try {
      const res = await api.posts.support(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                support_count: res.support_count,
                has_supported: res.has_supported,
              }
            : p,
        ),
      );
      toast.success(
        res.has_supported ? "Has apoyado la publicación" : "Has retirado tu apoyo",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al apoyar");
    } finally {
      setSupportingId(null);
    }
  };

  const loadMore = async () => {
    if (fetchingMore || posts.length >= total) return;
    setFetchingMore(true);
    await fetchPosts(page + 1, true);
    setFetchingMore(false);
  };

  const hasMore = posts.length < total;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-extrabold text-3xl gradient-text">
            Feed
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Enterate de lo que pasa en tu comunidad
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            loading={refreshing}
            onClick={handleRefresh}
            aria-label="Actualizar"
          >
            <RefreshCw className="h-5 w-5" />
          </Button>

          <Button
            variant="accent"
            size="sm"
            onClick={() => setDialogOpen(true)}
            className="gap-1.5"
          >
            <PencilLine className="h-4 w-4" />
            <span className="hidden sm:inline">Crear</span>
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="w-full sm:w-auto">
          {FILTER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="flex-1 sm:flex-initial">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {FILTER_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} forceMount className="hidden data-[state=active]:block">
            {/* Content is rendered conditionally below; using shared render */}
          </TabsContent>
        ))}
      </Tabs>

      {/* Post List */}
      <div className="space-y-4">
        {loading ? (
          /* Loading skeletons */
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
              >
                <PostCardSkeleton />
              </motion.div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          /* Empty state */
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-5">
              <Sparkles className="h-9 w-9 text-muted-foreground/50" />
            </div>
            <h3 className="font-heading font-bold text-xl mb-1">
              No hay publicaciones
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mb-6">
              {filter === "all"
                ? "Sé el primero en compartir algo con tu comunidad."
                : "No hay publicaciones de este tipo aún. ¡Crea la primera!"}
            </p>
            <Button variant="accent" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              Crear publicación
            </Button>
          </motion.div>
        ) : (
          /* Post cards */
          <AnimatePresence mode="popLayout">
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: Math.min(i * 0.05, 0.5), duration: 0.4, ease: "easeOut" }}
              >
                <PostCard
                  post={post}
                  onJoin={handleJoin}
                  onSupport={handleSupport}
                  joiningId={joiningId}
                  supportingId={supportingId}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {/* Load more */}
        {!loading && hasMore && (
          <div className="flex justify-center pt-2">
            <Button
              variant="ghost"
              loading={fetchingMore}
              onClick={loadMore}
              className="text-muted-foreground"
            >
              Cargar más publicaciones
            </Button>
          </div>
        )}

        {/* End of list indicator */}
        {!loading && posts.length > 0 && !hasMore && (
          <p className="text-center text-xs text-muted-foreground/60 py-4">
            Has llegado al final
          </p>
        )}
      </div>

      {/* Create Post Dialog */}
      <CreatePostDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreated={handleRefresh}
      />
    </div>
  );
}
