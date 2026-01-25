"use client"

import { useState } from "react"
import { PatientTable } from "@/components/patients/PatientTable"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserPlus, User, HeartPulse } from "lucide-react"
import api from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

export default function PatientsPage() {
  const { user } = useCurrentUser()
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false)
  const [newPatient, setNewPatient] = useState({
    first_name: "", last_name: "", email: "", phone: "", password: "", password2: "",
    language: "FR", origin: "", insurance_provider: "", insurance_number: "",
    copay_percentage: 0, consent_given: false, consent_type: "GENERAL",
    date_of_birth: "",
    guardian: { first_name: "", last_name: "", relationship: "", phone: "" },
    emergency_contact: { first_name: "", last_name: "", relationship: "OTHER", phone: "", priority: 1, is_active: true, can_give_consent: false, notify_emergencies: true }
  })

  const calculateAge = (dobString: string) => {
    if (!dobString) return null;
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const isMinor = calculateAge(newPatient.date_of_birth) !== null && (calculateAge(newPatient.date_of_birth) || 0) < 18;
  const { toast } = useToast()

  const canAddPatient = user?.role === 'secretary' || user?.role === 'admin'

  const handleCreatePatient = async () => {
    if (!newPatient.first_name || !newPatient.last_name) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez renseigner le prénom et le nom du patient",
      })
      return
    }
    if (!newPatient.email) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez renseigner l'email du patient",
      })
      return
    }
    if (!newPatient.password) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez renseigner un mot de passe",
      })
      return
    }
    if (newPatient.password !== newPatient.password2) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Les mots de passe ne correspondent pas",
      })
      return
    }
    if (isMinor) {
      if (!newPatient.guardian.first_name || !newPatient.guardian.last_name || !newPatient.guardian.relationship || !newPatient.guardian.phone) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: "Veuillez renseigner toutes les informations du tuteur pour un mineur",
        })
        return
      }
    }

    try {
      const signupData = {
        ...newPatient,
        date_of_birth: newPatient.date_of_birth || null,
        guardian: isMinor ? newPatient.guardian : null,
        emergency_contacts_data: [newPatient.emergency_contact],
        username: newPatient.email,
        role: 'patient'
      }

      await api.post('/api/auth/signup/', signupData)
      setIsAddPatientOpen(false)
      setNewPatient({
        first_name: "", last_name: "", email: "", phone: "", password: "", password2: "",
        language: "FR", origin: "", insurance_provider: "", insurance_number: "",
        copay_percentage: 0, consent_given: false, consent_type: "GENERAL",
        date_of_birth: "",
        guardian: { first_name: "", last_name: "", relationship: "", phone: "" },
        emergency_contact: { first_name: "", last_name: "", relationship: "OTHER", phone: "", priority: 1, is_active: true, can_give_consent: false, notify_emergencies: true }
      })
      toast({
        title: "Succès",
        description: "Patient créé avec succès !",
      })
      window.location.reload()
    } catch (e: any) {
      console.error(e)
      let errorMsg = "Erreur lors de la création du patient"

      if (e.response?.data) {
        const data = e.response.data
        if (typeof data === 'string') {
          errorMsg = data
        } else if (data.error) {
          errorMsg = data.error
        } else if (data.username) {
          errorMsg = "Cet email/nom d'utilisateur est déjà utilisé"
        } else if (data.email) {
          errorMsg = "Cet email est déjà utilisé ou invalide"
        } else {
          errorMsg = Object.entries(data)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('\n')
        }
      }

      toast({
        variant: "destructive",
        title: "Erreur",
        description: errorMsg,
      })
    }
  }

  return (
    <ProtectedRoute requiredRoles={["doctor", "secretary"]}>
      <div className="space-y-8 pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 animate-in">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
              Gestion des <span className="text-primary">Patients</span>
            </h1>
            <p className="text-muted-foreground font-medium italic mt-2">Accès rapide à la base de données et dossiers médicaux.</p>
          </div>
          {/* Bouton Ajouter Patient visible uniquement pour secrétaire et admin */}
          {canAddPatient && (
            <Dialog open={isAddPatientOpen} onOpenChange={setIsAddPatientOpen}>
              <DialogTrigger asChild>
                <Button className="h-12 px-6 rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3">
                  <UserPlus className="h-5 w-5" />
                  <span className="font-bold text-md tracking-tight">Enregistrer un Patient</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl glass border-none shadow-2xl rounded-3xl overflow-y-auto max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">Nouveau Dossier Patient</DialogTitle>
                </DialogHeader>
                <div className="grid gap-6 py-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Prénom
                      <Input placeholder="Jean" value={newPatient.first_name} onChange={e => setNewPatient({ ...newPatient, first_name: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Nom
                      <Input placeholder="Dupont" value={newPatient.last_name} onChange={e => setNewPatient({ ...newPatient, last_name: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-primary/80 ml-1">Date de naissance</Label>
                      <Input type="date" value={newPatient.date_of_birth} onChange={e => setNewPatient({ ...newPatient, date_of_birth: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50" />
                    </div>
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1 self-end">Email
                      <Input placeholder="jean.dupont@email.com" value={newPatient.email} onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                  </div>

                  {isMinor && (
                    <div className="space-y-4 p-5 border border-amber-200/50 bg-amber-50/30 backdrop-blur-sm rounded-2xl shadow-inner animate-in">
                      <div className="flex items-center gap-3 text-amber-700 font-black text-xs uppercase tracking-widest">
                        <User className="h-4 w-4" />
                        Représentant Légal (Mineur)
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Input placeholder="Prénom" value={newPatient.guardian.first_name} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, first_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                        <Input placeholder="Nom" value={newPatient.guardian.last_name} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, last_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Input placeholder="Lien (ex: Père, Mère)" value={newPatient.guardian.relationship} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, relationship: e.target.value } })} className="bg-white/50 rounded-xl" />
                        <Input placeholder="Téléphone" value={newPatient.guardian.phone} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, phone: e.target.value } })} className="bg-white/50 rounded-xl" />
                      </div>
                    </div>
                  )}

                  <div className="space-y-4 p-5 border border-primary/20 bg-primary/5 rounded-2xl shadow-inner animate-in">
                    <div className="flex items-center gap-3 text-primary font-black text-xs uppercase tracking-widest">
                      <HeartPulse className="h-4 w-4" />
                      Contact d'Urgence
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input placeholder="Prénom" value={newPatient.emergency_contact.first_name} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, first_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                      <Input placeholder="Nom" value={newPatient.emergency_contact.last_name} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, last_name: e.target.value } })} className="bg-white/50 rounded-xl" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Select value={newPatient.emergency_contact.relationship} onValueChange={v => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, relationship: v as any } })}>
                        <SelectTrigger className="bg-white/50 h-10 rounded-xl border-border/40">
                          <SelectValue placeholder="Relation" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="SPOUSE">Conjoint(e)</SelectItem>
                          <SelectItem value="PARENT">Parent</SelectItem>
                          <SelectItem value="CHILD">Enfant</SelectItem>
                          <SelectItem value="SIBLING">Frère/Sœur</SelectItem>
                          <SelectItem value="FRIEND">Ami(e)</SelectItem>
                          <SelectItem value="OTHER">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input placeholder="Téléphone d'urgence" value={newPatient.emergency_contact.phone} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, phone: e.target.value } })} className="bg-white/50 rounded-xl" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Téléphone
                      <Input placeholder="+216 12 345 678" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Langue de Préférence
                      <Select value={newPatient.language} onValueChange={v => setNewPatient({ ...newPatient, language: v })}>
                        <SelectTrigger className="rounded-xl h-11 border-border/50 bg-white/50 mt-1">
                          <SelectValue placeholder="Langue" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="FR">Français</SelectItem>
                          <SelectItem value="AR">Arabe</SelectItem>
                          <SelectItem value="EN">Anglais</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Ville d'Origine / Résidence
                    <Input placeholder="Tunis, TF" value={newPatient.origin} onChange={e => setNewPatient({ ...newPatient, origin: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Mutuelle
                      <Input placeholder="EX: STAR" value={newPatient.insurance_provider} onChange={e => setNewPatient({ ...newPatient, insurance_provider: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Numéro Affilié
                      <Input placeholder="POL-123456" value={newPatient.insurance_number} onChange={e => setNewPatient({ ...newPatient, insurance_number: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">% Copaiement
                      <Input type="number" placeholder="20" value={newPatient.copay_percentage} onChange={e => setNewPatient({ ...newPatient, copay_percentage: parseFloat(e.target.value) || 0 })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-muted/30 rounded-2xl border border-border/50 transition-all hover:bg-muted/50">
                    <input type="checkbox" id="consent" checked={newPatient.consent_given} onChange={e => setNewPatient({ ...newPatient, consent_given: e.target.checked })} className="h-5 w-5 accent-primary rounded-md cursor-pointer" />
                    <Label htmlFor="consent" className="cursor-pointer font-bold text-sm tracking-tight">Consentement éclairé obtenu numériquement</Label>
                    {newPatient.consent_given && (
                      <Select value={newPatient.consent_type} onValueChange={v => setNewPatient({ ...newPatient, consent_type: v })}>
                        <SelectTrigger className="w-[180px] h-9 ml-auto rounded-xl bg-white shadow-sm border-border/50">
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="GENERAL">Général</SelectItem>
                          <SelectItem value="DATA_SHARING">Partage de données</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Mot de passe temporaire
                      <Input type="password" placeholder="••••••••" value={newPatient.password} onChange={e => setNewPatient({ ...newPatient, password: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                    <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Confirmation
                      <Input type="password" placeholder="••••••••" value={newPatient.password2} onChange={e => setNewPatient({ ...newPatient, password2: e.target.value })} className="rounded-xl h-11 border-border/50 bg-white/50 mt-1" />
                    </div>
                  </div>
                </div>
                <DialogFooter className="pt-2">
                  <Button onClick={handleCreatePatient} className="w-full h-12 rounded-2xl font-black text-md shadow-xl shadow-primary/20 transition-all hover:translate-y-[-1px]">Finaliser l'Enregistrement</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
        <PatientTable />
      </div>
    </ProtectedRoute>
  )
}

