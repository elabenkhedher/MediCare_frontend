"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Users, Calendar, Stethoscope, Pill, LayoutDashboard, Wallet, Icon, Settings, Box } from "lucide-react"
import { cn } from "@/lib/utils"

const MENU_ITEMS = [
  { label: "Tableau de Bord", href: "/dashboard", icon: LayoutDashboard },
  { label: "Patients", href: "/dashboard/patients", icon: Users, roles: ["doctor", "secretary"] },
  { label: "Rendez-vous", href: "/dashboard/appointments", icon: Calendar, roles: ["doctor", "secretary", "patient"] },
  { label: "Utilisateurs", href: "/dashboard/admin/users", icon: Users, roles: ["admin"] },
  { label: "Finances", href: "/dashboard/finances", icon: Wallet, roles: ["admin", "secretary"] },
  { label: "Consultations", href: "/dashboard/consultations", icon: Stethoscope, roles: ["doctor"] },
  { label: "Ordonnances", href: "/dashboard/prescriptions", icon: Pill, roles: ["doctor", "patient"] },
  { label: "Mes Médicaments", href: "/dashboard/doctor/medications", icon: Box , roles: ["doctor"] },
  { label: "Disponibilités", href: "/dashboard/doctor/availability", icon: Calendar, roles: ["doctor"] },
  { label: "Journal d'Audit", href: "/dashboard/admin/audit", icon: Calendar, roles: ["admin"] },
  {label: "systéme" , href: "/dashboard/admin/settings", icon: Settings , roles:["admin"]},



]

export function Sidebar() {
  const pathname = usePathname()
  const { user, hasRole } = useCurrentUser()

  if (!user) return null

  const visibleItems = MENU_ITEMS.filter((item) => !item.roles || hasRole(item.roles))

  return (
    <aside className="w-64 border-r bg-sidebar">
      <div className="p-6">
        <nav className="space-y-2">
          {visibleItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-2",
                    isActive && "bg-sidebar-primary text-sidebar-primary-foreground",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
