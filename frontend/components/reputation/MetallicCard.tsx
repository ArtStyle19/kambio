"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { MapPin, Cpu, Wifi } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { BadgeOut } from "@/types";

const LEVEL_ICONS: Record<string, string> = {
  Semilla: "🌱",
  Brote: "🌿",
  Raíz: "🪨",
  Tronco: "🌳",
  Bosque: "🏛️",
};

const LEVEL_BAR_GRADIENTS: Record<string, string> = {
  Semilla: "from-amber-400 to-yellow-500",
  Brote: "from-emerald-400 to-green-500",
  Raíz: "from-cyan-400 to-teal-500",
  Tronco: "from-purple-400 to-violet-500",
  Bosque: "from-bcp-gold-400 to-bcp-gold-600",
};

const LEVEL_BADGE_COLORS: Record<string, string> = {
  Semilla: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Brote: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Raíz: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  Tronco: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  Bosque: "bg-bcp-gold-500/15 text-bcp-gold-300 border-bcp-gold-500/35",
};

interface MetallicCardProps {
  name: string;
  district: string;
  avatarUrl: string | null;
  bio: string | null;
  userId: number;
  points: number;
  level: string;
  nextLevelAt: number | null;
  progressToNext: number;
  badges: BadgeOut[];
  initials: string;
  className?: string;
}

export function MetallicCard({
  name,
  district,
  avatarUrl,
  bio,
  userId,
  points,
  level,
  nextLevelAt,
  progressToNext,
  badges,
  initials,
  className,
}: MetallicCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [shine, setShine] = useState({ x: 50, y: 50, opacity: 0 });

  useEffect(() => { setMounted(true); }, []);

  const levelIcon = LEVEL_ICONS[level] ?? "⭐";
  const barGradient = LEVEL_BAR_GRADIENTS[level] ?? "from-bcp-gold-400 to-bcp-gold-600";
  const badgeColor = LEVEL_BADGE_COLORS[level] ?? "bg-bcp-gold-500/15 text-bcp-gold-300 border-bcp-gold-500/35";
  const formattedId = `•••• •••• •••• ${String(userId).padStart(4, "0")}`;
  const profileUrl = mounted ? `${window.location.origin}/u/${userId}` : `/u/${userId}`;

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const tiltX = (y - 0.5) * -14;
    const tiltY = (x - 0.5) * 14;
    cardRef.current.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.015)`;
    cardRef.current.style.transition = "transform 0.08s ease-out";

    setShine({ x: x * 100, y: y * 100, opacity: 0.18 });
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "";
    cardRef.current.style.transition = "transform 0.6s cubic-bezier(0.22,0.44,0.22,1)";
    setShine((s) => ({ ...s, opacity: 0 }));
  }, []);

  return (
    <div className={cn("w-full", className)}>
      {/* Outer wrapper for tilt — keeps overflow:hidden on the inner card */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ perspective: "1200px" }}
        className="w-full"
      >
        <div
          ref={cardRef}
          className="
            metal-card metal-edge
            w-full aspect-[1.586/1]
            rounded-2xl p-5 sm:p-6
            will-change-transform
            cursor-default
            flex flex-col justify-between
            relative overflow-hidden
          "
        >
          {/* Cursor-following shine overlay */}
          <div
            className="absolute inset-0 pointer-events-none z-10 rounded-2xl transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${shine.x}% ${shine.y}%, rgba(255,255,255,${shine.opacity}), transparent 55%)`,
              opacity: shine.opacity > 0 ? 1 : 0,
            }}
          />

          {/* Security micro-line texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.025]"
            style={{
              backgroundImage: `repeating-linear-gradient(
                60deg,
                rgba(255,215,0,1) 0px,
                rgba(255,215,0,1) 0.4px,
                transparent 0.4px,
                transparent 8px
              )`,
            }}
          />

          {/* Top edge highlight */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-bcp-gold-400/40 to-transparent" />

          {/* ── TOP ROW: Brand chip + contactless ── */}
          <div className="relative flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              {/* EMV Chip */}
              <div className="w-10 h-7 rounded-[5px] bg-gradient-to-br from-bcp-gold-200 via-bcp-gold-400 to-bcp-gold-700 p-[1.5px] shadow-md">
                <div className="w-full h-full rounded-[4px] bg-gradient-to-br from-[#1a1400] to-[#0a0a1a] flex items-center justify-center">
                  <Cpu className="h-3.5 w-3.5 text-bcp-gold-400" />
                </div>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-[0.3em] text-bcp-gold-400/75 font-black leading-none">
                  Civic
                </p>
                <p className="text-[7px] uppercase tracking-[0.35em] text-bcp-gold-400/40 font-bold leading-none mt-0.5">
                  Reputation Card
                </p>
              </div>
            </div>

            {/* Contactless + network indicator */}
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-bcp-gold-400/50 rotate-90" />
            </div>
          </div>

          {/* ── MIDDLE ROW: Avatar + Score ── */}
          <div className="relative flex items-center gap-4 flex-1 my-1">
            {/* Avatar with animated gold ring */}
            <div className="shrink-0 relative">
              {/* Outer glow ring */}
              <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-bcp-gold-400/30 via-bcp-red-500/15 to-bcp-gold-600/20 blur-sm" />
              <div className="relative p-[2px] rounded-full bg-gradient-to-br from-bcp-gold-300/60 via-bcp-gold-500/30 to-bcp-gold-700/40">
                <Avatar className="h-14 w-14 sm:h-16 sm:w-16 ring-2 ring-black/60">
                  <AvatarImage src={avatarUrl || undefined} />
                  <AvatarFallback className="text-base sm:text-lg font-extrabold bg-gradient-to-br from-navy-800 to-[#0a0a1e] text-bcp-gold-400">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>

            {/* Score block */}
            <div className="flex-1 min-w-0">
              {/* Points */}
              <div className="flex items-baseline gap-1.5">
                <motion.p
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", damping: 9, stiffness: 70, delay: 0.1 }}
                  className="font-heading font-black text-4xl sm:text-5xl text-bcp-gold-400 text-glow-gold leading-none tabular-nums"
                >
                  {points.toLocaleString("es-PE")}
                </motion.p>
                <span className="text-[8px] uppercase tracking-[0.3em] text-bcp-gold-400/35 font-bold pb-1">
                  pts
                </span>
              </div>

              {/* Level */}
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-lg leading-none drop-shadow-sm">{levelIcon}</span>
                <span className={cn(
                  "px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                  badgeColor,
                )}>
                  {level}
                </span>
              </div>

              {/* Progress bar */}
              {nextLevelAt && (
                <div className="mt-2">
                  <div className="h-[3px] rounded-full bg-white/[0.05] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(Math.round(progressToNext * 100), 3)}%` }}
                      transition={{ duration: 1.4, delay: 0.3, ease: [0.22, 0.44, 0.22, 1] }}
                      className={cn("h-full rounded-full bg-gradient-to-r", barGradient)}
                      style={{ boxShadow: "0 0 6px currentColor" }}
                    />
                  </div>
                  <p className="text-[8px] text-bcp-gold-400/30 font-medium mt-0.5">
                    {Math.round(progressToNext * 100)}% hacia {level === "Bosque" ? "el máximo" : "el siguiente nivel"}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* ── BOTTOM ROW: Identity + QR ── */}
          <div className="relative border-t border-bcp-gold-400/[0.08] pt-2.5 flex items-end justify-between gap-3">
            {/* Left: Name, District, Card ID */}
            <div className="min-w-0 flex-1">
              <p className="embossed text-xs sm:text-sm font-black truncate leading-tight">
                {name.toUpperCase()}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <MapPin className="h-2 w-2 text-bcp-gold-400/25 shrink-0" />
                <span className="text-[9px] text-bcp-gold-400/25 uppercase tracking-wider truncate">
                  {district}
                </span>
              </div>

              {/* Badges mini row */}
              {badges.length > 0 && (
                <div className="flex items-center gap-1 mt-1.5">
                  {badges.slice(0, 5).map((b) => (
                    <span key={b.code} className="text-xs leading-none" title={b.name}>{b.icon}</span>
                  ))}
                  {badges.length > 5 && (
                    <span className="text-[8px] text-bcp-gold-400/30 font-bold">+{badges.length - 5}</span>
                  )}
                </div>
              )}

              <p className="font-mono text-[8px] tracking-[0.22em] text-bcp-gold-400/10 select-none mt-1.5">
                {formattedId}
              </p>
            </div>

            {/* Right: QR Code — white box for scannability */}
            <div className="shrink-0">
              {mounted ? (
                <div
                  className="p-[5px] bg-white rounded-lg"
                  style={{
                    boxShadow: "0 0 0 1px rgba(255,215,0,0.12), 0 2px 8px rgba(0,0,0,0.4)",
                  }}
                >
                  <QRCodeSVG
                    value={profileUrl}
                    size={46}
                    bgColor="#ffffff"
                    fgColor="#0d0c22"
                    level="M"
                  />
                </div>
              ) : (
                <div className="w-[56px] h-[56px] rounded-lg bg-white/[0.03]" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bio below card */}
      {bio && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-3 text-center"
        >
          <div className="inline-block glass rounded-xl px-4 py-2 border border-white/[0.04]">
            <span className="text-xs text-muted-foreground italic">"{bio}"</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function BadgeCoin({ badge, delay = 0 }: { badge: BadgeOut; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", damping: 12, stiffness: 100, delay }}
      className="flex flex-col items-center gap-2 group cursor-default"
    >
      <div className="coin-badge group-hover:scale-110 group-hover:shadow-glow-gold transition-all duration-300 text-2xl">
        {badge.icon}
      </div>
      <p className="text-[11px] font-bold text-bcp-gold-400/80 text-center leading-tight max-w-[80px]">
        {badge.name}
      </p>
      <p className="text-[9px] text-muted-foreground text-center leading-tight max-w-[90px] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {badge.description}
      </p>
    </motion.div>
  );
}
