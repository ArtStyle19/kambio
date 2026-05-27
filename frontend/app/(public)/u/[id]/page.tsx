"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Shield, Trophy, ArrowLeft, Star, Copy, Check, QrCode } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MetallicCard, BadgeCoin } from "@/components/reputation/MetallicCard";
import type { BadgeOut } from "@/types";

interface UserPublic {
  id: number;
  name: string;
  district: string;
  avatar_url: string | null;
  bio: string | null;
  reputation: {
    points: number;
    level: string;
    next_level_at: number | null;
    progress_to_next: number;
  };
  badges: BadgeOut[];
}

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = Number(params.id);
  const [profile, setProfile] = useState<UserPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);
    api.reputation
      .userProfile(userId)
      .then((data) => setProfile(data as unknown as UserPublic))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [userId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background dot-grid pt-20">
        <div className="max-w-lg mx-auto px-6 py-8 space-y-6">
          <Skeleton className="h-6 w-28 bg-white/[0.05]" />
          <Skeleton className="h-72 w-full rounded-2xl bg-white/[0.05]" />
          <div className="flex gap-4 justify-center">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-20 rounded-full bg-white/[0.05]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-background dot-grid pt-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-sm mx-auto px-4"
        >
          <div className="w-20 h-20 rounded-3xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto mb-5">
            <Shield className="h-10 w-10 text-bcp-gold-400/20" />
          </div>
          <h2 className="font-heading font-extrabold text-2xl text-foreground mb-2">
            Perfil no disponible
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Este perfil es privado o no existe.
          </p>
          <Button onClick={() => router.push("/leaderboard")} variant="outline" className="gap-2">
            <Trophy className="h-4 w-4" />
            Ver el ranking
          </Button>
        </motion.div>
      </div>
    );
  }

  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background dot-grid">
      {/* Aurora background */}
      <div className="aurora-bg fixed inset-0 pointer-events-none -z-0">
        <div className="aurora-third opacity-60" />
      </div>

      <div className="relative z-10 max-w-lg mx-auto px-5 pt-16 pb-16">
        {/* Back */}
        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="gap-2 text-muted-foreground hover:text-bcp-gold-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Button>
        </motion.div>

        {/* Label above card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex items-center justify-center mb-4"
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5">
            <QrCode className="h-3 w-3 text-bcp-gold-400/60" />
            <span className="text-[11px] font-bold text-bcp-gold-400/60 uppercase tracking-wider">
              Tarjeta Cívica
            </span>
          </div>
        </motion.div>

        {/* Metallic Card — hero */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 6 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 0.44, 0.22, 1] }}
          className="w-full"
          style={{ perspective: 1200 }}
        >
          <MetallicCard
            name={profile.name}
            district={profile.district}
            avatarUrl={profile.avatar_url}
            bio={profile.bio}
            userId={profile.id}
            points={profile.reputation.points}
            level={profile.reputation.level}
            nextLevelAt={profile.reputation.next_level_at}
            progressToNext={profile.reputation.progress_to_next}
            badges={profile.badges}
            initials={initials}
          />
        </motion.div>

        {/* QR hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-[11px] text-muted-foreground/50 mt-3"
        >
          Escanea el QR de la tarjeta para compartir este perfil
        </motion.p>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="flex items-center justify-center gap-3 mt-5"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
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
            onClick={() => router.push("/leaderboard")}
            className="gap-2"
          >
            <Trophy className="h-3.5 w-3.5" />
            Ver ranking
          </Button>
        </motion.div>

        {/* Badges section */}
        {profile.badges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="mt-10"
          >
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5">
                <Star className="h-3.5 w-3.5 text-bcp-gold-400" />
                <span className="text-xs font-bold text-bcp-gold-400/80 tracking-wider uppercase">
                  Insignias · {profile.badges.length}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              {profile.badges.map((badge, i) => (
                <BadgeCoin key={badge.code} badge={badge} delay={0.55 + i * 0.07} />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
