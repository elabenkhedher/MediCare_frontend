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
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Patients</h1>
          {/* Bouton Ajouter Patient visible uniquement pour secrétaire et admin */}
          {canAddPatient && (
            <Dialog open={isAddPatientOpen} onOpenChange={setIsAddPatientOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Ajouter Patient
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Enregistrer un nouveau patient</DialogTitle></DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Prénom" value={newPatient.first_name} onChange={e => setNewPatient({ ...newPatient, first_name: e.target.value })} />
                    <Input placeholder="Nom" value={newPatient.last_name} onChange={e => setNewPatient({ ...newPatient, last_name: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs">Date de naissance</Label>
                      <Input type="date" value={newPatient.date_of_birth} onChange={e => setNewPatient({ ...newPatient, date_of_birth: e.target.value })} />
                    </div>
                    <Input placeholder="Email" className="self-end" value={newPatient.email} onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} />
                  </div>

                  {isMinor && (
                    <div className="space-y-3 p-3 border border-orange-200 bg-orange-50 rounded-md">
                      <div className="flex items-center gap-2 text-orange-700 font-semibold text-sm">
                        <User className="h-4 w-4" />
                        Informations du Tuteur (Mineur)
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input placeholder="Prénom du tuteur" value={newPatient.guardian.first_name} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, first_name: e.target.value } })} className="bg-white" />
                        <Input placeholder="Nom du tuteur" value={newPatient.guardian.last_name} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, last_name: e.target.value } })} className="bg-white" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <Input placeholder="Relation (ex: Père, Mère)" value={newPatient.guardian.relationship} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, relationship: e.target.value } })} className="bg-white" />
                        <Input placeholder="Téléphone du tuteur" value={newPatient.guardian.phone} onChange={e => setNewPatient({ ...newPatient, guardian: { ...newPatient.guardian, phone: e.target.value } })} className="bg-white" />
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 p-3 border border-primary/20 bg-primary/5 rounded-md">
                    <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                      <HeartPulse className="h-4 w-4" />
                      Contact d'Urgence (Principal)
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Input placeholder="Prénom" value={newPatient.emergency_contact.first_name} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, first_name: e.target.value } })} className="bg-white" />
                      <Input placeholder="Nom" value={newPatient.emergency_contact.last_name} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, last_name: e.target.value } })} className="bg-white" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Select value={newPatient.emergency_contact.relationship} onValueChange={v => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, relationship: v as any } })}>
                        <SelectTrigger className="bg-white h-9">
                          <SelectValue placeholder="Relation" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SPOUSE">Conjoint(e)</SelectItem>
                          <SelectItem value="PARENT">Parent</SelectItem>
                          <SelectItem value="CHILD">Enfant</SelectItem>
                          <SelectItem value="SIBLING">Frère/Sœur</SelectItem>
                          <SelectItem value="FRIEND">Ami(e)</SelectItem>
                          <SelectItem value="OTHER">Autre</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input placeholder="Téléphone" value={newPatient.emergency_contact.phone} onChange={e => setNewPatient({ ...newPatient, emergency_contact: { ...newPatient.emergency_contact, phone: e.target.value } })} className="bg-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input placeholder="Téléphone" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} />
                    <Select value={newPatient.language} onValueChange={v => setNewPatient({ ...newPatient, language: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Langue" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FR">Français</SelectItem>
                        <SelectItem value="AR">Arabe</SelectItem>
                        <SelectItem value="EN">Anglais</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Input placeholder="Origine" value={newPatient.origin} onChange={e => setNewPatient({ ...newPatient, origin: e.target.value })} />
                  <div className="grid grid-cols-3 gap-4">
                    <Input placeholder="Mutuelle" value={newPatient.insurance_provider} onChange={e => setNewPatient({ ...newPatient, insurance_provider: e.target.value })} />
                    <Input placeholder="N° Mutuelle" value={newPatient.insurance_number} onChange={e => setNewPatient({ ...newPatient, insurance_number: e.target.value })} />
                    <Input type="number" placeholder="% Copaiement" value={newPatient.copay_percentage} onChange={e => setNewPatient({ ...newPatient, copay_percentage: parseFloat(e.target.value) || 0 })} />
                  </div>
                  <div className="flex items-center space-x-2 p-2 border rounded-md">
                    <input type="checkbox" id="consent" checked={newPatient.consent_given} onChange={e => setNewPatient({ ...newPatient, consent_given: e.target.checked })} className="h-4 w-4" />
                    <Label htmlFor="consent" className="cursor-pointer">Consentement éclairé obtenu</Label>
                    {newPatient.consent_given && (
                      <Select value={newPatient.consent_type} onValueChange={v => setNewPatient({ ...newPatient, consent_type: v })}>
                        <SelectTrigger className="w-[180px] h-8 ml-auto">
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="GENERAL">Général</SelectItem>
                          <SelectItem value="DATA_SHARING">Partage de données</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                  <Input type="password" placeholder="Mot de passe" value={newPatient.password} onChange={e => setNewPatient({ ...newPatient, password: e.target.value })} />
                  <Input type="password" placeholder="Confirmer le mot de passe" value={newPatient.password2} onChange={e => setNewPatient({ ...newPatient, password2: e.target.value })} />
                </div>
                <DialogFooter><Button onClick={handleCreatePatient}>Créer le patient</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
        <PatientTable />
      </div>
    </ProtectedRoute>
  )
}

