"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { useAuth } from "@/context/AuthContext"
import { Eye, EyeOff, Lock, Mail, AlertCircle, Shield, FileText, Clock } from "lucide-react"

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  })
  
  const router = useRouter()
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!credentials.email || !credentials.password) {
      setError("Veuillez remplir tous les champs")
      return
    }

    try {
      setLoading(true)
      await login(credentials.email, credentials.password)
      router.push("/dashboard")
    } catch (err: any) {
      console.error("Login Error:", err)
      setError("Adresse email ou mot de passe incorrect")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof typeof credentials) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCredentials({ ...credentials, [field]: e.target.value })
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-teal-50 via-white to-blue-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-400/20 blur-[100px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/20 blur-[100px] animate-pulse delay-1000" />

      {/* Left side - Branding */}
      <div className="hidden md:flex md:w-1/2 flex-col items-center justify-center p-8 bg-gradient-to-br from-emerald-500 to-teal-600 text-white relative overflow-hidden">
        {/* Additional background shapes */}
        <div className="absolute top-[-50%] right-[-20%] w-[80%] h-[80%] rounded-full bg-emerald-400/10 blur-[80px]" />
        <div className="absolute bottom-[-30%] left-[-20%] w-[70%] h-[70%] rounded-full bg-teal-400/10 blur-[60px]" />
        
        <div className="max-w-md z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">MediCare<span className="text-emerald-200">Hub</span></h1>
          </div>
          
          <h2 className="text-3xl font-bold mb-4 leading-tight">
            Accès sécurisé à<br />votre espace médical
          </h2>
          
          <p className="text-emerald-100/80 mb-8 font-medium">
            Connectez-vous pour accéder à vos dossiers patients, 
            prescriptions et outils médicaux en toute sécurité.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium">Gestion des dossiers patients</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium">Chiffrement de niveau médical</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-sm font-medium">Accès 24h/24, 7j/7</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md glass border border-white/20 shadow-2xl rounded-[2.5rem] overflow-hidden backdrop-blur-sm">
          {/* Mobile header */}
          <div className="md:hidden p-8 bg-gradient-to-r from-emerald-500/10 via-transparent to-transparent border-b border-border/10">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 backdrop-blur-sm flex items-center justify-center border border-emerald-200/30 mb-4">
                <Shield className="w-8 h-8 text-emerald-600" />
              </div>
              <h1 className="text-3xl font-black tracking-tight">MediCare<span className="text-emerald-600">Hub</span></h1>
              <p className="text-muted-foreground font-medium mt-2 text-center">
                Portail Médical Unifié & Sécurisé
              </p>
            </div>
          </div>

          <CardHeader className="pb-6 pt-10 md:pt-10">
            <CardTitle className="text-2xl font-black text-center tracking-tight">
              Connexion
            </CardTitle>
            <CardDescription className="text-center font-medium">
              Entrez vos identifiants pour accéder à votre espace
            </CardDescription>
          </CardHeader>

          <CardContent className="p-8 pt-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {error && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-sm font-bold flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                  <div className="h-6 w-6 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                  {error}
                </div>
              )}

              {/* Email Field */}
              <div className="space-y-2 group">
                <Label htmlFor="email" className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground/70 ml-1 group-focus-within:text-emerald-600 transition-colors">
                  Adresse Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-4 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre.email@medicare.hub"
                    value={credentials.email}
                    onChange={handleInputChange("email")}
                    className="h-14 pl-12 rounded-2xl bg-muted/30 border-border/50 focus:bg-white focus:border-emerald-200 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium text-base"
                    disabled={loading}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2 group">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground/70 ml-1 group-focus-within:text-emerald-600 transition-colors">
                    Mot de passe
                  </Label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs font-medium text-emerald-600 hover:text-emerald-800 hover:underline transition-colors"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={credentials.password}
                    onChange={handleInputChange("password")}
                    className="h-14 pl-12 pr-12 rounded-2xl bg-muted/30 border-border/50 focus:bg-white focus:border-emerald-200 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium text-base"
                    disabled={loading}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-4 text-gray-400 hover:text-emerald-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember me checkbox */}
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <input
                    type="checkbox"
                    id="remember"
                    className="peer h-5 w-5 appearance-none rounded-lg border border-gray-300 checked:bg-emerald-500 checked:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                  <svg
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-3 w-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <label
                  htmlFor="remember"
                  className="text-sm text-gray-600 cursor-pointer font-medium"
                >
                  Se souvenir de moi
                </label>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:shadow-2xl hover:shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all duration-200"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                    CONNEXION...
                  </>
                ) : (
                  "ACCÉDER À L'ESPACE"
                )}
              </Button>

              {/* Divider */}
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200/50" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-4 text-gray-500 font-bold tracking-wider">
                    Nouveau ?
                  </span>
                </div>
              </div>

              {/* Contact admin */}
              <div className="text-center">
                <p className="text-sm text-gray-600 font-medium">
                  Contactez l'administrateur pour créer un compte{" "}
                  <a
                    href="mailto:admin@medicarehub.com"
                    className="font-bold text-emerald-600 hover:text-emerald-800 hover:underline transition-colors"
                  >
                    admin@medicarehub.com
                  </a>
                </p>
              </div>
            </form>

            {/* Security notice */}
            <div className="mt-8 pt-6 border-t border-gray-100/50">
              <div className="flex items-center justify-center gap-2 text-xs text-gray-500 font-medium">
                <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Lock className="w-3 h-3 text-emerald-600" />
                </div>
                <span>Connexion sécurisée & chiffrée</span>
              </div>
              <p className="text-center text-xs text-gray-400 mt-3 font-medium">
                © {new Date().getFullYear()} MediCareHub. Tous droits réservés.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}