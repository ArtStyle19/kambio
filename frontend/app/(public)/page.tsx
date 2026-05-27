"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Zap,
  FileText,
  TrendingUp,
  Gift,
  Shield,
  Star,
  Building2,
  Trophy,
  Vote,
  Heart,
  Users,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const fadeInUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 0.44, 0.22, 1] },
  }),
};

const fadeInScale = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 0.44, 0.22, 1] },
  }),
};

function Section({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={fadeInUp}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const STEPS = [
  {
    number: "01",
    icon: FileText,
    title: "Regístrate",
    description:
      "Crea tu perfil en segundos. Elige tu distrito y empieza a participar en tu comunidad.",
  },
  {
    number: "02",
    icon: Zap,
    title: "Participa",
    description:
      "Reporta problemas, propón soluciones, vota propuestas y únete a iniciativas vecinales.",
  },
  {
    number: "03",
    icon: TrendingUp,
    title: "Gana reputación",
    description:
      "Cada acción suma puntos. Sube de nivel y desbloquea beneficios exclusivos.",
  },
  {
    number: "04",
    icon: Gift,
    title: "Desbloquea",
    description:
      "Canjea tu reputación por becas, cursos, descuentos y productos reales.",
  },
];

const LEVELS = [
  {
    name: "Semilla",
    icon: "🌱",
    pts: "0–49",
    gradient: "from-amber-500/20 to-yellow-500/10",
    barGrad: "from-amber-400 to-yellow-400",
    glow: "shadow-[0_0_20px_rgba(251,191,36,0.08)]",
  },
  {
    name: "Brote",
    icon: "🌿",
    pts: "50–149",
    gradient: "from-emerald-500/20 to-green-500/10",
    barGrad: "from-emerald-400 to-green-500",
    glow: "shadow-[0_0_20px_rgba(52,211,153,0.08)]",
  },
  {
    name: "Raíz",
    icon: "🪨",
    pts: "150–399",
    gradient: "from-cyan-500/20 to-teal-500/10",
    barGrad: "from-cyan-400 to-teal-500",
    glow: "shadow-[0_0_20px_rgba(34,211,238,0.08)]",
  },
  {
    name: "Tronco",
    icon: "🌳",
    pts: "400–999",
    gradient: "from-purple-500/20 to-violet-500/10",
    barGrad: "from-purple-400 to-violet-500",
    glow: "shadow-[0_0_20px_rgba(139,92,246,0.1)]",
  },
  {
    name: "Bosque",
    icon: "🏛️",
    pts: "1000+",
    gradient: "from-bcp-gold-500/20 to-amber-500/10",
    barGrad: "from-bcp-gold-400 to-bcp-gold-600",
    glow: "shadow-[0_0_30px_rgba(245,158,11,0.12)]",
  },
];

const FEATURES = [
  {
    icon: Globe,
    title: "Feed comunitario",
    description:
      "Publica problemas, iniciativas y voluntariados. Conecta con vecinos y haz que tu voz se escuche.",
    gradient: "from-cyan-500/15 to-teal-500/5",
    iconColor: "text-cyan-400",
  },
  {
    icon: Vote,
    title: "Votaciones vecinales",
    description:
      "Propón ideas para tu distrito. Las mejores propuestas reciben apoyo y visibilidad.",
    gradient: "from-purple-500/15 to-violet-500/5",
    iconColor: "text-purple-400",
  },
  {
    icon: Gift,
    title: "Oportunidades exclusivas",
    description:
      "Desbloquea becas, cursos y beneficios reales según tu reputación cívica acumulada.",
    gradient: "from-emerald-500/15 to-green-500/5",
    iconColor: "text-emerald-400",
  },
  {
    icon: Trophy,
    title: "Ranking por distrito",
    description:
      "Compite sanamente. Sube en el ranking y conviértete en un líder comunitario reconocido.",
    gradient: "from-bcp-gold-500/15 to-amber-500/5",
    iconColor: "text-bcp-gold-400",
  },
];

const STATS = [
  { icon: Users, value: "250+", label: "Jóvenes activos" },
  { icon: FileText, value: "3,500+", label: "Acciones cívicas" },
  { icon: Vote, value: "120+", label: "Propuestas votadas" },
  { icon: Gift, value: "45", label: "Oportunidades" },
];

export default function LandingPage() {
  const router = useRouter();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.94]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, 60]);

  return (
    <div className="overflow-x-hidden bg-background">
      {/* ============================================== */}
      {/* HERO */}
      {/* ============================================== */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      >
        {/* Aurora background */}
        <div className="aurora-bg absolute inset-0 pointer-events-none">
          <div className="aurora-third" />
        </div>

        {/* Dot grid overlay */}
        <div className="absolute inset-0 dot-grid pointer-events-none" />

        {/* Geometric lines */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]">
          <div className="absolute top-20 left-10 w-40 h-40 rounded-full border border-bcp-gold-400" />
          <div className="absolute bottom-20 right-10 w-60 h-60 rounded-full border border-bcp-gold-400" />
          <div className="absolute top-1/3 right-1/4 w-20 h-20 rounded-full border border-cyan-400" />
        </div>

        <motion.div
          style={{ opacity: heroOpacity, scale: heroScale, y: heroY }}
          className="relative z-10 max-w-5xl mx-auto px-4 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 0.44, 0.22, 1] }}
          >
            <Badge className="mb-6 px-4 py-1.5 text-sm bg-bcp-gold-500/10 text-bcp-gold-400 border border-bcp-gold-500/20">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Plataforma comunitaria juvenil
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 0.44, 0.22, 1] }}
            className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-7xl leading-[1.1] tracking-tight text-foreground"
          >
            Tu acción cívica
            <br />
            <span className="gradient-text-holo">vale puntos.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 0.44, 0.22, 1] }}
            className="mt-6 text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            Convierte tu participación comunitaria en reputación verificable.
            Gana puntos, sube de nivel y desbloquea oportunidades reales con
            impacto en tu futuro.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.22, 0.44, 0.22, 1] }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              size="lg"
              onClick={() => router.push("/register")}
              className="text-base px-8 py-6 bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-extrabold shadow-glow-red-lg hover:shadow-glow-red-lg transition-all duration-300 gap-2"
            >
              Registrarse gratis
              <ArrowRight className="h-5 w-5" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                const el = document.getElementById("how-it-works");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              className="text-base px-8 py-6 border-white/10 text-muted-foreground hover:text-foreground hover:border-white/20"
            >
              Ver cómo funciona
            </Button>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 rounded-full border border-white/10 flex items-start justify-center p-1.5"
          >
            <motion.div className="w-1.5 h-1.5 rounded-full bg-bcp-gold-400/60" />
          </motion.div>
        </motion.div>
      </section>

      {/* ============================================== */}
      {/* STATS STRIP */}
      {/* ============================================== */}
      <Section className="relative -mt-20 z-20 max-w-5xl mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              custom={i}
              variants={fadeInScale}
              className="glass rounded-2xl p-5 text-center hover:border-bcp-gold-500/20 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-bcp-gold-500/10 flex items-center justify-center mx-auto mb-3">
                <stat.icon className="h-5 w-5 text-bcp-gold-400" />
              </div>
              <p className="font-heading font-extrabold text-3xl sm:text-4xl text-foreground">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* ============================================== */}
      {/* HOW IT WORKS */}
      {/* ============================================== */}
      <section id="how-it-works" className="py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <div className="text-center mb-16">
              <Badge className="mb-4 px-4 py-1.5 bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/20">
                <Zap className="h-3.5 w-3.5 mr-1.5" />
                Cómo funciona
              </Badge>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-foreground">
                Cuatro pasos para empezar
              </h2>
              <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
                Así de simple es transformar tu participación comunitaria en
                oportunidades reales.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <motion.div
                  key={step.number}
                  custom={i}
                  variants={fadeInScale}
                  className="relative group"
                >
                  {i < STEPS.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -right-3 w-6 h-px bg-bcp-gold-500/15 z-0">
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-bcp-gold-400/30" />
                    </div>
                  )}
                  <Card className="relative h-full glass hover:border-bcp-gold-500/20 transition-all duration-400">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-bcp-gold-500/10 flex items-center justify-center">
                          <step.icon className="h-6 w-6 text-bcp-gold-400" />
                        </div>
                        <span className="font-heading font-black text-4xl text-bcp-gold-400/8 group-hover:text-bcp-gold-400/15 transition-colors duration-300">
                          {step.number}
                        </span>
                      </div>
                      <h3 className="font-heading font-bold text-lg text-foreground mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {step.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </Section>
        </div>
      </section>

      {/* ============================================== */}
      {/* REPUTATION LEVELS */}
      {/* ============================================== */}
      <section className="py-24 sm:py-32 relative">
        <div className="aurora-bg absolute inset-0 pointer-events-none">
          <div className="aurora-third" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Section>
            <div className="text-center mb-16">
              <Badge className="mb-4 px-4 py-1.5 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                <TrendingUp className="h-3.5 w-3.5 mr-1.5" />
                Sistema de reputación
              </Badge>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-foreground">
                Crece desde{" "}
                <span className="gradient-text-holo">semilla hasta bosque</span>
              </h2>
              <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
                Cada acción cívica te acerca al siguiente nivel. Mientras más
                participas, más oportunidades desbloqueas.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {LEVELS.map((level, i) => (
                <motion.div
                  key={level.name}
                  custom={i}
                  variants={fadeInScale}
                  className={cn(
                    "rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-bcp-gold-500/15",
                    level.glow,
                    level.gradient,
                  )}
                >
                  <div className="text-4xl mb-2">{level.icon}</div>
                  <h3 className="font-heading font-extrabold text-lg text-foreground">
                    {level.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 font-medium">
                    {level.pts} pts
                  </p>
                  <div className="mt-3 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full bg-gradient-to-r",
                        level.barGrad,
                      )}
                      style={{ width: `${(i + 1) * 20}%` }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </Section>
        </div>
      </section>

      {/* ============================================== */}
      {/* FEATURES GRID */}
      {/* ============================================== */}
      <section className="py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <div className="text-center mb-16">
              <Badge className="mb-4 px-4 py-1.5 bg-purple-500/10 text-purple-400 border-purple-500/20">
                <Star className="h-3.5 w-3.5 mr-1.5" />
                Funcionalidades
              </Badge>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-foreground">
                Todo para{" "}
                <span className="gradient-text-holo">impactar tu comunidad</span>
              </h2>
              <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
                Herramientas diseñadas para que tu participación se convierta
                en resultados visibles.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {FEATURES.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  custom={i}
                  variants={fadeInScale}
                >
                  <Card className="h-full group glass hover:border-bcp-gold-500/15 transition-all duration-400">
                    <CardContent className="p-6 sm:p-8 flex gap-5">
                      <div
                        className={cn(
                          "w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center shrink-0",
                          feature.gradient,
                        )}
                      >
                        <feature.icon
                          className={cn("h-7 w-7", feature.iconColor)}
                        />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-lg text-foreground mb-1.5">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </Section>
        </div>
      </section>

      {/* ============================================== */}
      {/* PRIVACY */}
      {/* ============================================== */}
      <Section className="max-w-4xl mx-auto px-4 pb-24">
        <Card className="glass border-emerald-500/10 bg-gradient-to-br from-emerald-500/[0.02] to-green-500/[0.02]">
          <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0">
              <Shield className="h-6 w-6 text-emerald-400" />
            </div>
            <div className="flex-1">
              <h3 className="font-heading font-extrabold text-xl text-foreground mb-2">
                Tú controlas tu privacidad
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Tu perfil es público por defecto para que las instituciones
                puedan verificar tu reputación. Pero puedes hacerlo privado en
                cualquier momento desde tu panel de control.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push("/register")}
              className="shrink-0"
            >
              Configurar privacidad
            </Button>
          </CardContent>
        </Card>
      </Section>

      {/* ============================================== */}
      {/* PARTNERS PREVIEW */}
      {/* ============================================== */}
      <section className="py-24 sm:py-32 relative">
        <div className="dot-grid absolute inset-0 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Section>
            <div className="text-center mb-14">
              <Badge className="mb-4 px-4 py-1.5 bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/20">
                <Building2 className="h-3.5 w-3.5 mr-1.5" />
                Para instituciones
              </Badge>
              <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-foreground">
                Bancos, universidades y ONGs
                <br />
                <span className="gradient-text-holo">ya confían en CivicYouth</span>
              </h2>
              <p className="mt-4 text-base sm:text-lg text-muted-foreground max-w-lg mx-auto">
                Nuestra API permite consultar la reputación cívica de los
                jóvenes para ofrecer productos personalizados.
              </p>
              <div className="mt-6">
                <Button
                  onClick={() => router.push("/partners")}
                  className="bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-extrabold gap-2 shadow-glow-red"
                >
                  <Building2 className="h-4 w-4" />
                  Conocer la API de partners
                </Button>
              </div>
            </div>
          </Section>
        </div>
      </section>

      {/* ============================================== */}
      {/* CTA BANNER */}
      {/* ============================================== */}
      <section className="py-10 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="relative rounded-3xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-bcp-gold-500/15 via-purple-500/10 to-cyan-500/10" />
            <div className="absolute inset-0 bg-card/80 backdrop-blur-sm" />
            <div className="absolute top-0 right-0 w-72 h-72 bg-bcp-gold-500/10 rounded-full blur-[80px] animate-float" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-[70px] animate-float" style={{ animationDelay: "2s" }} />

            <div className="relative z-10 p-8 sm:p-14 text-center">
              <motion.h2
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight"
              >
                ¿Listo para hacer que tu voz cuente?
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="mt-4 text-lg text-muted-foreground max-w-lg mx-auto"
              >
                Únete gratis a CivicYouth y empieza a ganar reputación con cada
                acción que hagas por tu comunidad.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <Button
                  size="lg"
                  onClick={() => router.push("/register")}
                  className="text-base px-10 py-6 bg-bcp-red-500 hover:bg-bcp-red-400 text-white shadow-glow-red-lg font-extrabold gap-2"
                >
                  Empezar ahora gratis
                  <ArrowRight className="h-5 w-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => router.push("/leaderboard")}
                  className="text-base px-10 py-6 border-white/10 text-muted-foreground hover:text-foreground"
                >
                  <Trophy className="h-4 w-4 mr-2" />
                  Ver el ranking
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
