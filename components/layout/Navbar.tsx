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
    <nav className="border-b bg-card">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold">MediCareHub</h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm">
            <p className="font-medium">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-xs text-muted-foreground capitalize">
              {user?.role === 'doctor' ? 'Médecin' : user?.role === 'secretary' ? 'Secrétaire' : user?.role === 'patient' ? 'Patient' : user?.role}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/dashboard/profile")}
              title="Mon Profil"
            >
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="text-xs font-bold">
                  {user?.first_name?.[0]}{user?.last_name?.[0]}
                </span>
              </div>
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout} title="Déconnexion">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
