"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { logout } from "@/lib/auth"
import { useLanguage, type Language } from "@/hooks/use-language"
import { useToast } from "@/hooks/use-toast"

interface TopNavBarProps {
  title: string
  subtitle?: string
}

export function TopNavBar({ title, subtitle }: TopNavBarProps) {
  const router = useRouter()
  const { language, setLanguage, t } = useLanguage()
  const { toast } = useToast()

  const handleLogout = () => {
    logout()
    toast({
      title: t("logoutSuccess") || "Logged out",
      description: "You have been successfully logged out.",
    })
    router.push("/")
  }

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang)
    toast({
      title: "Language Changed",
      description: `Language switched to ${lang.toUpperCase()}`,
    })
  }

  return (
    <div className="border-b border-border sticky top-0 z-50 bg-background/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary">{title}</h1>
          {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
        </div>

        <div className="flex gap-2 items-center">
          <div className="flex gap-1 mr-4">
            {(["en", "fr", "ar"] as const).map((lang) => (
              <Button
                key={lang}
                variant={language === lang ? "default" : "outline"}
                size="sm"
                onClick={() => handleLanguageChange(lang as Language)}
                className={`w-12 ${
                  language === lang ? "bg-primary text-primary-foreground" : "border-border bg-transparent"
                }`}
              >
                {lang.toUpperCase()}
              </Button>
            ))}
          </div>

          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-border bg-transparent hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
          >
            {t("logout")}
          </Button>
        </div>
      </div>
    </div>
  )
}
