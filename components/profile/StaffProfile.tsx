import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { User } from "@/types"
import { User as UserIcon, Mail, Phone, Shield, Edit } from "lucide-react"
import { EditProfileModal } from "./EditProfileModal"

interface StaffProfileProps {
    user: User
    onRefresh?: () => void
}

const ROLE_MAP: Record<string, string> = {
    doctor: "Médecin",
    secretary: "Secrétaire",
    patient: "Patient",
    admin: "Administrateur",
}

export function StaffProfile({ user, onRefresh }: StaffProfileProps) {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)

    return (
        <div className="space-y-8">
            <Card className="glass border-none shadow-2xl relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-primary/10 to-transparent" />

                <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10 pt-16 md:pt-10">
                    <div className="flex items-center gap-6">
                        <div className="h-24 w-24 rounded-[2rem] bg-white shadow-xl flex items-center justify-center border-4 border-white overflow-hidden">
                            <div className="h-full w-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-3xl font-black">
                                {user.first_name?.[0]}{user.last_name?.[0]}
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-3">
                                <CardTitle className="text-3xl font-black text-foreground">
                                    {user.first_name} {user.last_name}
                                </CardTitle>
                                <Badge className="bg-primary/10 text-primary border-none font-bold h-6 rounded-lg px-2 text-[9px] uppercase tracking-widest">
                                    {ROLE_MAP[user.role] || user.role}
                                </Badge>
                            </div>
                            <p className="text-muted-foreground font-medium italic mt-1">Personnel médical MediCareHub</p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        className="h-12 px-6 rounded-2xl border-border/50 bg-white/50 font-bold gap-3 transition-all hover:bg-white active:scale-95 shadow-lg shadow-black/5"
                        onClick={() => setIsEditModalOpen(true)}
                    >
                        <Edit className="h-5 w-5 text-primary" />
                        Modifier Profil
                    </Button>
                </CardHeader>
                <CardContent className="grid gap-8 px-8 py-10 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            { label: 'Adresse E-mail', value: user.email, icon: Mail, color: 'text-blue-600', bg: 'bg-blue-50/50' },
                            { label: 'Téléphone', value: user.phone || "Non renseigné", icon: Phone, color: 'text-emerald-600', bg: 'bg-emerald-50/50' },
                            { label: 'Rôle Système', value: ROLE_MAP[user.role] || user.role, icon: Shield, color: 'text-purple-600', bg: 'bg-purple-50/50' }
                        ].map((item, i) => (
                            <div key={i} className={cn("flex items-center gap-4 p-5 rounded-3xl border border-border/20 transition-all hover:shadow-lg hover:shadow-black/5", item.bg)}>
                                <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center bg-white shadow-sm", item.color)}>
                                    <item.icon className="h-6 w-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">{item.label}</p>
                                    <p className="font-bold text-foreground mt-0.5">{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <EditProfileModal
                user={user}
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSuccess={() => onRefresh?.()}
            />
        </div>
    )
}
