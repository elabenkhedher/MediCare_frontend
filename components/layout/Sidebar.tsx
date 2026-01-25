"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { useModuleStatus } from "@/hooks/useModuleStatus"
import { Users, Calendar, Stethoscope, Pill, LayoutDashboard, Wallet, Icon, Settings, Box, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

const MENU_ITEMS = [
  { label: "Tableau de Bord", href: "/dashboard", icon: LayoutDashboard },
  { label: "Patients", href: "/dashboard/patients", icon: Users, roles: ["doctor", "secretary"] },
  { label: "Rendez-vous", href: "/dashboard/appointments", icon: Calendar, roles: ["doctor", "secretary", "patient"] },
  { label: "Utilisateurs", href: "/dashboard/admin/users", icon: Users, roles: ["admin"] },
  { label: "Finances", href: "/dashboard/finances", icon: Wallet, roles: ["admin", "secretary"], module: "ENABLE_TREASURY" },
  { label: "Consultations", href: "/dashboard/consultations", icon: Stethoscope, roles: ["doctor"] },
  { label: "Ordonnances", href: "/dashboard/prescriptions", icon: Pill, roles: ["doctor"] },
  { label: "Disponibilités", href: "/dashboard/doctor/availability", icon: Calendar, roles: ["doctor"] },
  { label: "Journal d'Audit", href: "/dashboard/admin/audit", icon: Shield, roles: ["admin"] },
  { label: "Système", href: "/dashboard/admin/settings", icon: Settings, roles: ["admin"] },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, hasRole } = useCurrentUser()
  const { isEnabled } = useModuleStatus()

  if (!user) return null

  const visibleItems = MENU_ITEMS.filter((item: any) => {
    if (item.roles && !hasRole(item.roles)) return false
    if (item.module && !isEnabled(item.module)) return false
    return true
  })

  return (
    <aside className="w-64 h-screen sticky top-0 bg-sidebar/40 backdrop-blur-xl border-r border-sidebar-border hidden md:flex flex-col animate-in">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-10 px-2 group cursor-pointer">
          <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 transition-transform group-hover:scale-110">
            <Stethoscope className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-xl tracking-tight text-sidebar-foreground">MediCare<span className="text-primary">Hub</span></h2>
            <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground opacity-70">Healthcare OS</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {visibleItems.map((item, index) => {
            const Icon = item.icon
            const isActive = pathname === item.href

            return (
              <Link key={item.href} href={item.href} className={cn("block stagger-" + (index % 4 + 1))}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 h-11 px-4 transition-all duration-300 rounded-xl font-medium",
                    isActive
                      ? "bg-primary text-white shadow-md shadow-primary/20"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:translate-x-1"
                  )}
                >
                  <Icon className={cn("h-5 w-5 transition-transform", isActive ? "scale-110" : "scale-100")} />
                  {item.label}
                </Button>
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto p-6">
        <div className="glass rounded-2xl p-4 bg-primary/5 border-primary/10">
          <p className="text-xs font-semibold text-primary mb-1">Besoin d'aide ?</p>
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            Consultez le guide de l'utilisateur ou contactez le support technique.
          </p>
          <Button variant="link" className="p-0 h-auto text-[10px] font-bold text-primary mt-2">
            Ouvrir la documentation
          </Button>
        </div>
      </div>
    </aside>
  )
}
