"use client"

import { useState } from "react"
import { PatientTable } from "@/components/patients/PatientTable"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { UserPlus } from "lucide-react"
import api from "@/lib/api"

export default function PatientsPage() {
  const { user } = useCurrentUser()
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false)
  const [newPatient, setNewPatient] = useState({
    first_name: "", last_name: "", email: "", phone: "", password: "", password2: ""
  })

  // Vérifier si l'utilisateur peut ajouter des patients (secrétaire ou admin uniquement)
  const canAddPatient = user?.role === 'secretary' || user?.role === 'admin'

  const handleCreatePatient = async () => {
    // Validation côté client
    if (!newPatient.first_name || !newPatient.last_name) {
      alert("Veuillez renseigner le prénom et le nom du patient")
      return
    }
    if (!newPatient.email) {
      alert("Veuillez renseigner l'email du patient")
      return
    }
    if (!newPatient.password) {
      alert("Veuillez renseigner un mot de passe")
      return
    }
    if (newPatient.password !== newPatient.password2) {
      alert("Les mots de passe ne correspondent pas")
      return
    }

    try {
      await api.post('/api/auth/signup/', {
        ...newPatient,
        username: newPatient.email,
        role: 'patient'
      })
      setIsAddPatientOpen(false)
      setNewPatient({ first_name: "", last_name: "", email: "", phone: "", password: "", password2: "" })
      alert("Patient créé avec succès !")
      // Recharger la page pour rafraîchir la liste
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

      alert(errorMsg)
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
                  <Input placeholder="Email" value={newPatient.email} onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} />
                  <Input placeholder="Téléphone" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} />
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

