"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { authService } from "@/services/auth.service"
import { LogOut } from "lucide-react"

export function Navbar() {
  const router = useRouter()
  const { user, loading } = useCurrentUser()

  const handleLogout = () => {
    authService.logout()
    router.push("/auth/login")
  }

  if (loading) return null

  return (
    <nav className="sticky top-0 z-50 bg-background/60 backdrop-blur-xl border-b border-sidebar-border animate-in">
      <div className="flex h-16 items-center justify-between px-8">
        <div className="flex items-center gap-2 md:hidden">
          <h1 className="text-xl font-bold tracking-tight">MediCare<span className="text-primary">Hub</span></h1>
        </div>

        <div className="ml-auto flex items-center gap-6">
          <div className="hidden sm:flex flex-col items-end">
            <p className="text-sm font-bold tracking-tight">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-[10px] uppercase font-extrabold tracking-widest text-primary/80">
              {user?.role === 'doctor' ? 'Médecin' : user?.role === 'secretary' ? 'Secrétaire' : user?.role === 'patient' ? 'Patient' : user?.role}
            </p>
          </div>

          <div className="flex items-center gap-2 border-l border-sidebar-border pl-6">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-xl hover:bg-primary/10 transition-colors"
              onClick={() => router.push("/dashboard/profile")}
              title="Mon Profil"
            >
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white shadow-md shadow-primary/20">
                <span className="text-xs font-bold">
                  {user?.first_name?.[0]}{user?.last_name?.[0]}
                </span>
              </div>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
              onClick={handleLogout}
              title="Déconnexion"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
