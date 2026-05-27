"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Eye, EyeOff, Leaf, UserPlus, Mail, Lock, MapPin, User } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input, FormField } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { DISTRICTS } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", district: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDistrict, setShowDistrict] = useState(false);

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.district) return toast.error("Selecciona tu distrito");
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password, district: form.district });
      toast.success("¡Cuenta creada! Bienvenido a CivicYouth");
      router.push("/feed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al registrarse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md animate-scale-in">
      <CardHeader className="text-center space-y-3">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow-purple animate-float">
          <Leaf className="h-7 w-7 text-white" />
        </div>
        <div>
          <CardTitle className="text-3xl font-extrabold gradient-text">CivicYouth</CardTitle>
          <CardDescription className="mt-1 text-base">
            Únete. Actúa. Haz que tu impacto cuente.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Nombre completo">
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-11" placeholder="Lucía Quispe" value={form.name} onChange={update("name")} required />
            </div>
          </FormField>
          <FormField label="Email">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-11" type="email" placeholder="tu@email.com" value={form.email} onChange={update("email")} required />
            </div>
          </FormField>
          <FormField label="Contraseña">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-11 pr-11" type={showPw ? "text" : "password"} placeholder="Mínimo 8 caracteres" value={form.password} onChange={update("password")} minLength={8} required />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>
          <FormField label="Distrito">
            <div className="relative">
              <MapPin className="absolute left-4 top-[14px] h-4 w-4 text-muted-foreground z-10" />
              <div className="relative">
                <Input
                  className="pl-11 cursor-pointer"
                  placeholder="Selecciona tu distrito"
                  value={form.district}
                  onFocus={() => setShowDistrict(true)}
                  readOnly
                  required
                />
                {showDistrict && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowDistrict(false)} />
                    <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-card border rounded-2xl shadow-clay-lg max-h-48 overflow-y-auto animate-scale-in">
                      {DISTRICTS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          className="w-full text-left px-4 py-2.5 hover:bg-primary/10 transition-colors text-sm font-medium first:rounded-t-2xl last:rounded-b-2xl"
                          onClick={() => {
                            setForm({ ...form, district: d });
                            setShowDistrict(false);
                          }}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </FormField>
          <Button type="submit" className="w-full" size="lg" loading={loading}>
            <UserPlus className="h-5 w-5" />
            Crear Cuenta
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm">
        <span className="text-muted-foreground">¿Ya tienes cuenta?</span>{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline ml-1">
          Inicia sesión
        </Link>
      </CardFooter>
    </Card>
  );
}
