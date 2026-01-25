"use client"

import type React from "react"
import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { authService } from "@/services/auth.service"
import { Lock, Eye, EyeOff, AlertCircle, Shield, CheckCircle2, ArrowRight } from "lucide-react"

function ResetPasswordForm() {
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    })

    const router = useRouter()
    const searchParams = useSearchParams()
    const uid = searchParams.get("uid")
    const token = searchParams.get("token")

    useEffect(() => {
        if (!uid || !token) {
            setError("Le lien de réinitialisation est invalide ou manquant.")
        }
    }, [uid, token])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        if (!uid || !token) {
            setError("Données de réinitialisation manquantes.")
            return
        }

        if (!formData.password || !formData.confirmPassword) {
            setError("Veuillez remplir tous les champs.")
            return
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Les mots de passe ne correspondent pas.")
            return
        }

        if (formData.password.length < 8) {
            setError("Le mot de passe doit contenir au moins 8 caractères.")
            return
        }

        try {
            setLoading(true)
            await authService.confirmPasswordReset(uid, token, formData.password)
            setSuccess(true)
            // Automatically redirect after 3 seconds
            setTimeout(() => {
                router.push("/auth/login")
            }, 3000)
        } catch (err: any) {
            console.error("Reset Password Error:", err)
            setError(err.response?.data?.error || "Le lien a expiré ou est invalide.")
        } finally {
            setLoading(false)
        }
    }

    const handleInputChange = (field: keyof typeof formData) => (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        setFormData({ ...formData, [field]: e.target.value })
    }

    if (success) {
        return (
            <div className="text-center space-y-6 py-4">
                <div className="flex justify-center">
                    <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
                        <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                    </div>
                </div>
                <div className="space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">Mot de passe réinitialisé !</h3>
                    <p className="text-gray-600 font-medium px-4">
                        Votre mot de passe a été mis à jour avec succès. Vous allez être redirigé vers la page de connexion.
                    </p>
                </div>
                <div className="pt-4">
                    <Link
                        href="/auth/login"
                        className="inline-flex items-center gap-2 text-sm font-bold text-emerald-600 hover:text-emerald-800 transition-colors"
                    >
                        Aller à la connexion
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        )
    }

    return (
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

            {/* Password Field */}
            <div className="space-y-2 group">
                <Label htmlFor="password" className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground/70 ml-1 group-focus-within:text-emerald-600 transition-colors">
                    Nouveau Mot de passe
                </Label>
                <div className="relative">
                    <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                    <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleInputChange("password")}
                        className="h-14 pl-12 pr-12 rounded-2xl bg-muted/30 border-border/50 focus:bg-white focus:border-emerald-200 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium text-base"
                        disabled={loading || !!(error && !uid)}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-4 text-gray-400 hover:text-emerald-600 transition-colors"
                    >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2 group">
                <Label htmlFor="confirmPassword" className="text-[10px] uppercase font-bold tracking-[0.2em] text-muted-foreground/70 ml-1 group-focus-within:text-emerald-600 transition-colors">
                    Confirmer le Mot de passe
                </Label>
                <div className="relative">
                    <Lock className="absolute left-4 top-4 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                    <Input
                        id="confirmPassword"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleInputChange("confirmPassword")}
                        className="h-14 pl-12 pr-12 rounded-2xl bg-muted/30 border-border/50 focus:bg-white focus:border-emerald-200 focus:ring-4 focus:ring-emerald-500/10 transition-all font-medium text-base"
                        disabled={loading || !!(error && !uid)}
                    />
                </div>
            </div>

            {/* Submit Button */}
            <Button
                type="submit"
                disabled={loading || !!(error && !uid)}
                className="w-full h-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:shadow-2xl hover:shadow-emerald-500/30 hover:scale-[1.02] active:scale-95 transition-all duration-200"
            >
                {loading ? (
                    <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                        RÉINITIALISATION...
                    </>
                ) : (
                    "RÉINITIALISER LE MOT DE PASSE"
                )}
            </Button>
        </form>
    )
}

export default function ResetPasswordPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-blue-50 relative overflow-hidden p-6">
            {/* Animated Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-400/20 blur-[100px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/20 blur-[100px] animate-pulse delay-1000" />

            <Card className="w-full max-w-md glass border border-white/20 shadow-2xl rounded-[2.5rem] overflow-hidden backdrop-blur-sm z-10">
                <CardHeader className="pb-6 pt-10">
                    <div className="flex justify-center mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 backdrop-blur-sm flex items-center justify-center border border-emerald-200/30">
                            <Shield className="w-8 h-8 text-emerald-600" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-black text-center tracking-tight">
                        Nouveau mot de passe
                    </CardTitle>
                    <CardDescription className="text-center font-medium">
                        Choisissez un mot de passe fort et sécurisé
                    </CardDescription>
                </CardHeader>

                <CardContent className="p-8 pt-2">
                    <Suspense fallback={<div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>}>
                        <ResetPasswordForm />
                    </Suspense>

                    {/* Security notice */}
                    <div className="mt-8 pt-6 border-t border-gray-100/50">
                        <p className="text-center text-xs text-gray-400 font-medium">
                            © {new Date().getFullYear()} MediCareHub. Tous droits réservés.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
