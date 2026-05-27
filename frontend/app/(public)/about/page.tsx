"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Heart,
  Target,
  Eye,
  Leaf,
  Sparkles,
  ArrowRight,
  Shield,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const VALUES = [
  {
    icon: Heart,
    title: "Impacto real",
    description:
      "Creemos que cada joven puede transformar su comunidad. Por eso convertimos cada acción cívica en reputación verificable que abre puertas.",
    gradient: "from-bcp-gold-500/15 to-amber-500/5",
    iconColor: "text-bcp-gold-400",
  },
  {
    icon: Shield,
    title: "Confianza verificable",
    description:
      "Toda la reputación en CivicYouth está respaldada por acciones reales: reportes, votaciones, iniciativas y participación comunitaria comprobable.",
    gradient: "from-emerald-500/15 to-green-500/5",
    iconColor: "text-emerald-400",
  },
  {
    icon: Users,
    title: "Comunidad primero",
    description:
      "Somos una plataforma construida por y para jóvenes peruanos. Cada distrito tiene voz y cada participación cuenta para el bien común.",
    gradient: "from-purple-500/15 to-violet-500/5",
    iconColor: "text-purple-400",
  },
];

const IMPACT = [
  { number: "250+", label: "Jóvenes registrados" },
  { number: "3,500+", label: "Acciones cívicas" },
  { number: "120+", label: "Propuestas votadas" },
  { number: "8", label: "Distritos activos" },
];

export default function AboutPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <div className="aurora-bg absolute inset-0 pointer-events-none">
          <div className="aurora-third" />
        </div>
        <div className="dot-grid absolute inset-0 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-5 px-4 py-1.5 bg-bcp-gold-500/10 text-bcp-gold-400 border border-bcp-gold-500/20">
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              Nuestra historia
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-foreground"
          >
            Sobre <span className="gradient-text-holo">CivicYouth</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            CivicYouth nace de una idea simple pero poderosa: la participación
            comunitaria de los jóvenes debería valer algo. Transformamos el
            compromiso cívico en reputación verificable que abre puertas a
            oportunidades reales.
          </motion.p>
        </div>
      </section>

      {/* Impact numbers */}
      <section className="relative -mt-12 z-20 max-w-4xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {IMPACT.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass rounded-2xl p-5 text-center"
            >
              <p className="font-heading font-extrabold text-3xl sm:text-4xl gradient-text-holo">
                {item.number}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid gap-6 sm:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Card className="h-full glass hover:border-bcp-gold-500/15 transition-all duration-300">
                <CardContent className="p-6 sm:p-8">
                  <div className="w-12 h-12 rounded-2xl bg-bcp-gold-500/10 flex items-center justify-center mb-4">
                    <Target className="h-6 w-6 text-bcp-gold-400" />
                  </div>
                  <h3 className="font-heading font-extrabold text-xl text-foreground mb-3">
                    Misión
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Democratizar el acceso a oportunidades para los jóvenes
                    peruanos mediante un sistema de reputación cívica
                    transparente, verificable y construido por la comunidad.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="h-full glass hover:border-emerald-500/15 transition-all duration-300">
                <CardContent className="p-6 sm:p-8">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
                    <Eye className="h-6 w-6 text-emerald-400" />
                  </div>
                  <h3 className="font-heading font-extrabold text-xl text-foreground mb-3">
                    Visión
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Un Perú donde cada joven, sin importar su origen o historial
                    crediticio, pueda acceder a productos financieros, becas y
                    oportunidades basadas en su compromiso con la comunidad.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="pb-16 sm:pb-20">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-3 px-4 py-1.5 bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/20">
              <Heart className="h-3.5 w-3.5 mr-1.5" />
              Nuestros valores
            </Badge>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl tracking-tight text-foreground">
              Lo que nos mueve
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {VALUES.map((value, i) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full glass hover:border-bcp-gold-500/15 transition-all duration-300">
                  <CardContent className="p-5">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center mb-4`}
                    >
                      <value.icon className={`h-6 w-6 ${value.iconColor}`} />
                    </div>
                    <h3 className="font-heading font-bold text-lg text-foreground mb-2">
                      {value.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="w-14 h-14 rounded-2xl bg-bcp-gold-500/10 flex items-center justify-center mx-auto mb-5">
              <Leaf className="h-7 w-7 text-bcp-gold-400" />
            </div>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-foreground mb-4">
              ¿Quieres ser parte del cambio?
            </h2>
            <p className="text-muted-foreground mb-7 max-w-md mx-auto">
              Regístrate y empieza a ganar reputación con cada acción que hagas
              por tu comunidad.
            </p>
            <Button
              size="lg"
              onClick={() => router.push("/register")}
              className="bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-bold gap-2 shadow-glow-red"
            >
              Unirme a Kambio
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
