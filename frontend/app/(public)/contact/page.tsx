"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MapPin, Send, CheckCircle, MessageSquare, Clock, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input, FormField } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Completa todos los campos");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      toast.success("Mensaje enviado. Gracias por contactarnos.");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="aurora-bg absolute inset-0 pointer-events-none">
          <div className="aurora-third" />
        </div>
        <div className="dot-grid absolute inset-0 pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="mb-4 px-4 py-1.5 bg-bcp-gold-500/10 text-bcp-gold-400 border-bcp-gold-500/20">
              <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
              Contacto
            </Badge>
            <h1 className="font-heading font-extrabold text-3xl sm:text-5xl tracking-tight text-foreground">
              Hablemos
            </h1>
            <p className="mt-4 text-base text-muted-foreground max-w-lg mx-auto">
              ¿Tienes preguntas, sugerencias o quieres colaborar con CivicYouth?
              Escríbenos y te responderemos pronto.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="relative -mt-8 z-20 max-w-5xl mx-auto px-4 pb-20">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Info sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2 space-y-4"
          >
            <Card className="glass">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-bcp-gold-500/10 flex items-center justify-center shrink-0">
                    <Mail className="h-5 w-5 text-bcp-gold-400" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">Email</p>
                    <p className="text-sm text-muted-foreground">
                      hola@civicyouth.pe
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                    <MapPin className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">Oficina</p>
                    <p className="text-sm text-muted-foreground">
                      Av. Javier Prado 1234
                      <br />
                      San Isidro, Lima, Perú
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
                    <Clock className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-foreground">Horario</p>
                    <p className="text-sm text-muted-foreground">
                      Lunes a Viernes · 9:00 AM - 6:00 PM
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass border-bcp-gold-500/10">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-bcp-gold-400" />
                  <span className="text-xs font-bold text-bcp-gold-400/80">Partner API</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Si quieres ser partner institucional, visita{" "}
                  <a href="/partners" className="text-bcp-gold-400 font-bold hover:underline">
                    nuestra página de partners
                  </a>{" "}
                  para más información sobre la API e integración.
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-3"
          >
            <Card className="glass">
              <CardContent className="p-6 sm:p-8">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-5">
                      <CheckCircle className="h-8 w-8 text-emerald-400" />
                    </div>
                    <h3 className="font-heading font-extrabold text-2xl text-foreground mb-2">
                      ¡Mensaje enviado!
                    </h3>
                    <p className="text-muted-foreground max-w-sm">
                      Gracias por contactarnos. Te responderemos dentro de 24-48
                      horas hábiles.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <FormField label="Nombre completo">
                      <Input
                        placeholder="Tu nombre"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        required
                      />
                    </FormField>

                    <FormField label="Email">
                      <Input
                        type="email"
                        placeholder="tu@email.com"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        required
                      />
                    </FormField>

                    <FormField label="Mensaje">
                      <Textarea
                        placeholder="Cuéntanos en qué podemos ayudarte..."
                        value={form.message}
                        onChange={(e) =>
                          setForm({ ...form, message: e.target.value })
                        }
                        className="min-h-[120px]"
                        required
                      />
                    </FormField>

                    <Button
                      type="submit"
                      className="w-full bg-bcp-red-500 hover:bg-bcp-red-400 text-white font-bold shadow-glow-red"
                      disabled={loading}
                    >
                      {loading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        >
                          <Send className="h-4 w-4" />
                        </motion.div>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Enviar mensaje
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
