"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"

import {
  login,
  getCurrentUserFromAPI,
  roleToRoute,
} from "@/lib/auth"

import { useLanguage, type Language } from "@/hooks/use-language"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

export function LoginForm() {
  const router = useRouter()
  const { language, setLanguage, t } = useLanguage()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Login → JWT
      await login(username, password)
  
      //  Get user securely
      const user = await getCurrentUserFromAPI()
  
      //  Map role → route
      const routeRole = roleToRoute[user.role]
  
      if (!routeRole) {
        throw new Error("Rôle inconnu : " + user.role)
      }
  
      //  Redirect
      router.push(`/dashboard/${routeRole}`)
    } catch (err) {
      console.error(err)
      setError(t("invalidCredentials"))
    } finally {
      setLoading(false)
    }
  }

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-border">
        <h1 className="text-2xl font-bold text-primary">
          {t("medicareHub")}
        </h1>

        <div className="flex gap-2">
          {(["en", "fr", "ar"] as Language[]).map((lang) => (
            <Button
              key={lang}
              size="sm"
              variant={language === lang ? "default" : "outline"}
              className="w-12"
              onClick={() => handleLanguageChange(lang)}
            >
              {lang.toUpperCase()}
            </Button>
          ))}
        </div>
      </div>

      {/* Login Card */}
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <div className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">
                {t("login")}
              </h2>
              <p className="text-muted-foreground">
                {t("professionalHealthcare")}
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium">
                  {t("username")}
                </label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div>
                <label className="text-sm font-medium">
                  {t("password")}
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? "..." : t("signIn")}
              </Button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  )
}
