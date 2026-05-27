"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Building2,
  GraduationCap,
  Heart,
  Shield,
  Eye,
  Code,
  Key,
  Server,
  TrendingUp,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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

function Section({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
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
    icon: Key,
    title: "Registro como partner",
    description:
      "Solicita acceso a la API de CivicYouth. Recibirás una API Key única vinculada a tu institución.",
  },
  {
    number: "02",
    icon: Eye,
    title: "Consulta reputación",
    description:
      "Integra nuestros endpoints REST en tu sistema para consultar la reputación cívica de los jóvenes.",
  },
  {
    number: "03",
    icon: TrendingUp,
    title: "Ofrece productos diferenciados",
    description:
      "Diseña ofertas personalizadas basadas en la reputación cívica: mejores tasas, líneas de crédito, becas.",
  },
];

const BENEFITS = [
  {
    icon: Heart,
    title: "Inclusión financiera juvenil",
    description:
      "Llega a jóvenes sin historial crediticio tradicional usando su reputación cívica como señal de confianza.",
  },
  {
    icon: Shield,
    title: "Señal complementaria al credit score",
    description:
      "Combina nuestro score cívico con tu evaluación de riesgo tradicional para decisiones más informadas.",
  },
  {
    icon: GraduationCap,
    title: "Descubre talento cívico",
    description:
      "Identifica jóvenes comprometidos con su comunidad: voluntarios, líderes, participantes activos.",
  },
  {
    icon: Server,
    title: "API simple y segura",
    description:
      "Endpoints REST documentados, autenticación por API Key, respuestas JSON. Integración en minutos.",
  },
];

const ENDPOINTS = [
  {
    method: "GET",
    path: "/external/me",
    description:
      "Información del partner autenticado y cuota de uso consumida.",
  },
  {
    method: "GET",
    path: "/external/users/{id}/reputation",
    description: "Consulta la reputación cívica de un usuario por su ID.",
  },
  {
    method: "GET",
    path: "/external/users/lookup",
    description: "Busca un usuario por email para obtener su perfil público.",
  },
  {
    method: "GET",
    path: "/external/users/search",
    description: "Búsqueda de usuarios por distrito, nivel o puntaje mínimo.",
  },
];

const PARTNERS = [
  {
    name: "BCP",
    tier: "Platinum",
    tierColor: "bg-gradient-to-r from-slate-500 to-slate-400 text-slate-900",
    description:
      "El banco más grande del Perú, pionero en inclusión financiera juvenil.",
  },
  {
    name: "Interbank",
    tier: "Gold",
    tierColor:
      "bg-gradient-to-r from-bcp-gold-400 to-bcp-gold-300 text-bcp-gold-900",
    description:
      "Innovación digital y productos financieros para la nueva generación.",
  },
  {
    name: "BBVA",
    tier: "Gold",
    tierColor:
      "bg-gradient-to-r from-bcp-gold-400 to-bcp-gold-300 text-bcp-gold-900",
    description:
      "Banca global comprometida con la educación y el talento joven.",
  },
];

export default function PartnersPage() {
  return (
    <div className="min-h-screen bg-background pt-16">
      <div className="space-y-16 pb-8">
        {/* Hero */}
        <div className="relative overflow-hidden py-16 sm:py-24">
          <div className="aurora-bg absolute inset-0 pointer-events-none">
            <div className="aurora-third" />
          </div>
          <div className="dot-grid absolute inset-0 pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto text-center px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 0.44, 0.22, 1] }}
            >
              <Badge className="mb-4 px-4 py-1.5 text-sm bg-bcp-gold-500/10 text-bcp-gold-400 border border-bcp-gold-500/20">
                <Building2 className="h-3.5 w-3.5 mr-1.5" />
                API para Instituciones
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.1,
                ease: [0.22, 0.44, 0.22, 1],
              }}
              className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-tight tracking-tight text-foreground"
            >
              Tu banco puede ver la{" "}
              <span className="gradient-text-holo">reputación cívica</span> de
              los jóvenes
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.2,
                ease: [0.22, 0.44, 0.22, 1],
              }}
              className="mt-4 text-base sm:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed"
            >
              Kambio convierte la acción comunitaria en una señal de confianza
              verificable. Integra nuestra API y descubre una nueva forma de
              evaluar a la juventud peruana.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.35,
                ease: [0.22, 0.44, 0.22, 1],
              }}
              className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <Button
                size="lg"
                className="bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-bold shadow-glow-red gap-2"
              >
                Solicitar acceso
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-bcp-gold-500/30 text-bcp-gold-400"
              >
                Ver documentación
              </Button>
            </motion.div>
          </div>
        </div>

        {/* How it works */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <div className="text-center mb-10">
              <Badge className="mb-3 bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/20">
                <Code className="h-3.5 w-3.5 mr-1.5" />
                Cómo funciona
              </Badge>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-foreground">
                Tres pasos para empezar
              </h2>
              <p className="mt-2 text-muted-foreground max-w-md mx-auto">
                Integrar CivicYouth en tu banco es rápido y no requiere cambios
                en tu infraestructura.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {STEPS.map((step, i) => (
                <motion.div
                  key={step.number}
                  custom={i}
                  variants={fadeInScale}
                  className="relative"
                >
                  <Card className="h-full glass hover:border-bcp-gold-500/15 transition-all duration-300">
                    <CardContent className="p-5">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-bcp-gold-500/10 flex items-center justify-center">
                          <step.icon className="h-5 w-5 text-bcp-gold-400" />
                        </div>
                        <span className="font-heading font-black text-3xl text-bcp-gold-400/10">
                          {step.number}
                        </span>
                      </div>
                      <h3 className="font-heading font-bold text-base text-foreground mb-1.5">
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

        {/* Benefits */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <div className="text-center mb-10">
              <Badge className="mb-3 bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                <Heart className="h-3.5 w-3.5 mr-1.5" />
                Beneficios
              </Badge>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-foreground">
                ¿Por qué integrar Kambio?
              </h2>
              <p className="mt-2 text-muted-foreground max-w-md mx-auto">
                Datos cívicos verificables que complementan tu evaluación de
                riesgo tradicional.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {BENEFITS.map((benefit, i) => (
                <motion.div
                  key={benefit.title}
                  custom={i}
                  variants={fadeInScale}
                >
                  <Card className="h-full glass hover:border-bcp-gold-500/15 transition-all duration-300">
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-bcp-gold-500/15 to-purple-500/10 flex items-center justify-center shrink-0">
                          <benefit.icon className="h-5 w-5 text-bcp-gold-400" />
                        </div>
                        <div>
                          <h3 className="font-heading font-bold text-base text-foreground mb-1">
                            {benefit.title}
                          </h3>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </Section>
        </div>

        {/* Endpoints */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <div className="text-center mb-10">
              <Badge className="mb-3 bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/20">
                <Server className="h-3.5 w-3.5 mr-1.5" />
                Endpoints
              </Badge>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-foreground">
                Cuatro endpoints, infinitas posibilidades
              </h2>
              <p className="mt-2 text-muted-foreground max-w-md mx-auto">
                API REST con respuestas JSON. Autenticación por header HTTP.
              </p>
            </div>

            <Card className="glass overflow-hidden">
              <CardContent className="p-0">
                {ENDPOINTS.map((ep, i) => (
                  <div
                    key={ep.path}
                    className={cn(
                      "flex items-start gap-4 p-4 transition-colors hover:bg-white/[0.02]",
                      i < ENDPOINTS.length - 1 &&
                        "border-b border-white/[0.04]",
                    )}
                  >
                    <span className="mt-px shrink-0 px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 font-mono text-xs font-bold">
                      {ep.method}
                    </span>
                    <div className="min-w-0 flex-1">
                      <code className="text-sm font-semibold text-foreground break-all">
                        {ep.path}
                      </code>
                      <p className="text-xs text-muted-foreground mt-1">
                        {ep.description}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </Section>
        </div>

        {/* Security */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <Card className="glass border-emerald-500/10 bg-gradient-to-br from-emerald-500/[0.02] to-green-500/[0.02]">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 mb-1">
                      Seguridad
                    </Badge>
                    <h3 className="font-heading font-extrabold text-lg text-foreground">
                      Tu integración, blindada
                    </h3>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="flex items-start gap-3 p-3 rounded-xl glass border-bcp-gold-500/8">
                    <Key className="h-4 w-4 text-bcp-gold-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        API Key
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Header X-API-Key en cada request. Claves únicas por
                        institución.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-xl glass border-bcp-gold-500/8">
                    <Shield className="h-4 w-4 text-bcp-gold-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Bcrypt Hashing
                      </p>
                      <p className="text-xs text-muted-foreground">
                        API Keys almacenadas con hash bcrypt. Nunca en texto
                        plano.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-xl glass border-bcp-gold-500/8">
                    <Eye className="h-4 w-4 text-bcp-gold-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Access Log
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Cada consulta queda registrada. Transparencia total para
                        los usuarios.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Section>
        </div>

        {/* Demo Partners */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Section>
            <div className="text-center mb-10">
              <Badge className="mb-3 bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/20">
                <Building2 className="h-3.5 w-3.5 mr-1.5" />
                Partners
              </Badge>
              <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-foreground">
                Ellos ya confían en CivicYouth
              </h2>
              <p className="mt-2 text-muted-foreground max-w-md mx-auto">
                Instituciones líderes que están transformando el acceso
                financiero juvenil.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {PARTNERS.map((partner, i) => (
                <motion.div
                  key={partner.name}
                  custom={i}
                  variants={fadeInScale}
                >
                  <Card className="h-full glass hover:border-bcp-gold-500/15 transition-all duration-300">
                    <CardContent className="p-5 flex flex-col items-center text-center">
                      <Avatar className="h-16 w-16 mb-3">
                        <AvatarFallback className="text-lg bg-gradient-to-br from-bcp-gold-500/20 to-purple-500/10 text-bcp-gold-400">
                          {partner.name.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="font-heading font-extrabold text-lg text-foreground">
                        {partner.name}
                      </h3>
                      <Badge
                        className={cn("mt-1.5 text-[11px]", partner.tierColor)}
                      >
                        {partner.tier}
                      </Badge>
                      <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                        {partner.description}
                      </p>
                      <div className="mt-4 flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Partner verificado
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </Section>
        </div>

        {/* CTA */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
          <Section>
            <div className="relative rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-bcp-gold-500/15 via-purple-500/10 to-cyan-500/10" />
              <div className="absolute inset-0 bg-card/80 backdrop-blur-sm" />
              <div className="absolute top-0 right-0 w-48 h-48 bg-bcp-gold-500/10 rounded-full blur-[60px] animate-float" />
              <div
                className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/10 rounded-full blur-[50px] animate-float"
                style={{ animationDelay: "1.5s" }}
              />

              <div className="relative z-10 p-8 sm:p-10 text-center">
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-foreground">
                  ¿Quieres ser partner?
                </h2>
                <p className="mt-3 text-muted-foreground max-w-md mx-auto text-base leading-relaxed">
                  Únete a las instituciones que están redefiniendo la inclusión
                  financiera juvenil en el Perú.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button
                    size="lg"
                    className="bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-extrabold shadow-glow-red gap-2"
                  >
                    Solicitar acceso
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/10 text-muted-foreground hover:text-foreground"
                  >
                    Hablar con el equipo
                  </Button>
                </div>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
