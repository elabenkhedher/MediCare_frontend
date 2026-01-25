"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { patientService } from "@/services/patient.service"
import api from "@/lib/api"
import type { Patient, MedicalDossier, EmergencyContact } from "@/types"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Edit, Save, X, Check, User, Activity, FileText, Clipboard, HeartPulse, Plus, Trash2, ExternalLink, Clock, Shield, Bell, Pill, ChevronLeft, Calendar } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { PrescriptionHistory } from "@/components/prescriptions/PrescriptionHistory"
import { AppointmentForm } from "@/components/appointments"
import { ConsentStatus } from "@/components/patients/ConsentStatus"
import { ConsentModal } from "@/components/patients/ConsentModal"
import { consentService } from "@/services/consent.service"

export default function PatientDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [dossier, setDossier] = useState<MedicalDossier | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const { user } = useCurrentUser()
  const [doctors, setDoctors] = useState<any[]>([])
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<string>("")

  // Edit states with initial empty values to prevent uncontrolled-to-controlled warnings
  const [editPatient, setEditPatient] = useState<Partial<Patient>>({
    first_name: "", last_name: "", date_of_birth: "", phone: "", address: "", city: "", blood_type: "", language: "FR", origin: "", insurance_provider: "", insurance_number: "", copay_percentage: 0, consent_given: false, consent_type: "GENERAL",
    guardian: { first_name: "", last_name: "", relationship: "", phone: "" }
  })
  const [editDossier, setEditDossier] = useState<Partial<MedicalDossier>>({
    antecedents_personnels: "", antecedents_familiaux: "", allergies: "", maladies_chroniques: "",
    historique_medical: "", chirurgies: "", hospitalisations: "", vaccinations: "",
    tension_arterielle: "", risques_particuliers: "", traitements_en_cours: "",
    traitements_anterieurs: "", notes_medecin: "", plan_suivi: "",
    commentaires_specialistes: "", observance_traitement: "",
    examens_biologiques: "", examens_radiologiques: "", resultats_laboratoire: ""
  })

  // Document states
  const [docModalOpen, setDocModalOpen] = useState(false)
  const [newDoc, setNewDoc] = useState({
    title: "",
    type: "PRESCRIPTION",
    description: "",
    file: null as File | null
  })
  const [docToDelete, setDocToDelete] = useState<number | null>(null)
  const [consentModalOpen, setConsentModalOpen] = useState(false)

  const calculateAge = (dobString: string | undefined | null) => {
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

  const patientAge = isEditing ? calculateAge(editPatient.date_of_birth) : (patient ? calculateAge(patient.date_of_birth) : null);
  const isMinor = patientAge !== null && patientAge < 18;
  const { toast } = useToast()

  const fetchData = async () => {
    try {
      setLoading(true)
      const [patientData, dossierData, usersRes] = await Promise.all([
        patientService.getPatient(id as string),
        patientService.getMedicalDossier(id as string),
        api.get('/api/auth/users/')
      ])
      setPatient(patientData)
      setDossier(dossierData)

      // Filter doctors
      const allUsers = Array.isArray(usersRes.data) ? usersRes.data : (usersRes.data.results || [])
      setDoctors(allUsers.filter((u: any) => u.role === 'doctor'))
      setEditPatient({
        ...patientData,
        guardian: patientData.guardian_details || { first_name: "", last_name: "", relationship: "", phone: "" },
        emergency_contacts: patientData.emergency_contacts_list || []
      })
      setEditDossier(dossierData)
    } catch (err) {
      console.error(err)
      setError("Erreur lors du chargement des données patient")
    } finally {
      setLoading(false)
    }
  }

  const addEmergencyContact = () => {
    const newContact: EmergencyContact = {
      first_name: "",
      last_name: "",
      relationship: "OTHER",
      phone: "",
      priority: (editPatient.emergency_contacts?.length || 0) + 1,
      is_active: true,
      can_give_consent: false,
      can_receive_results: false,
      notify_emergencies: true,
      notify_appointments: false,
      notify_billing: false,
    };
    setEditPatient({
      ...editPatient,
      emergency_contacts: [...(editPatient.emergency_contacts || []), newContact]
    });
  };

  const removeEmergencyContact = (index: number) => {
    const contacts = [...(editPatient.emergency_contacts || [])];
    contacts.splice(index, 1);
    // Re-order priorities
    const updatedContacts = contacts.map((c, i) => ({ ...c, priority: i + 1 }));
    setEditPatient({
      ...editPatient,
      emergency_contacts: updatedContacts
    });
  };

  const updateEmergencyContact = (index: number, field: keyof EmergencyContact, value: any) => {
    const contacts = [...(editPatient.emergency_contacts || [])];
    contacts[index] = { ...contacts[index], [field]: value };

    // Sort by priority if priority was changed
    if (field === 'priority') {
      contacts.sort((a, b) => a.priority - b.priority);
    }

    setEditPatient({
      ...editPatient,
      emergency_contacts: contacts
    });
  };

  const handleUploadDoc = async () => {
    if (!newDoc.file || !newDoc.title) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez remplir le titre et sélectionner un fichier",
      })
      return
    }

    try {
      setLoading(true)
      const formData = new FormData()
      formData.append("title", newDoc.title)
      formData.append("document_type", newDoc.type)
      formData.append("description", newDoc.description)
      formData.append("file_upload", newDoc.file)

      await patientService.uploadDocument(id as string, formData)
      setDocModalOpen(false)
      setNewDoc({ title: "", type: "PRESCRIPTION", description: "", file: null })
      await fetchData()
      toast({
        title: "Succès",
        description: "Document ajouté avec succès!",
      })
    } catch (err) {
      console.error(err)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Erreur lors de l'ajout du document",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteDoc = async (docId: number) => {
    setDocToDelete(docId)
  }

  const confirmDeleteDoc = async () => {
    if (!docToDelete) return

    try {
      setLoading(true)
      await patientService.deleteDocument(docToDelete)
      await fetchData()
      toast({
        title: "Succès",
        description: "Document supprimé avec succès!",
      })
    } catch (err) {
      console.error(err)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Erreur lors de la suppression du document",
      })
    } finally {
      setLoading(false)
      setDocToDelete(null)
    }
  }

  useEffect(() => {
    if (id) fetchData()
  }, [id])

  const handleSave = async () => {
    try {
      setLoading(true)
      // Calculate IMC if possible
      const imcVal = editDossier.poids && editDossier.taille ?
        parseFloat((editDossier.poids / Math.pow(editDossier.taille / 100, 2)).toFixed(1)) :
        editDossier.imc;

      const finalDossier = { ...editDossier, imc: imcVal };

      // Clean editPatient payload
      const {
        id: _id, user_id: _uid, email: _email, gender: _gender, name: _name,
        lastVisit: _lv, guardian_details: _gd, created_at: _ca, updated_at: _ua,
        patient_status: _ps, emergency_contacts_list: _ecl, emergency_contacts: ec, ...cleanPatient
      } = editPatient as any;

      await Promise.all([
        patientService.updatePatient(id as string, { ...cleanPatient, emergency_contacts_data: ec }),
        patientService.updateMedicalDossier(id as string, finalDossier)
      ])
      setIsEditing(false)
      await fetchData()
      toast({
        title: "Succès",
        description: "Modifications enregistrées avec succès!",
      })
    } catch (err) {
      console.error(err)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Erreur lors de la sauvegarde",
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading && !patient)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )

  if (error) return <div className="text-destructive p-8">{error}</div>
  if (!patient) return <div className="p-8">Patient non trouvé</div>

  return (
    <ProtectedRoute requiredRoles={["doctor", "secretary"]}>
      <div className="space-y-10 pb-16">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 glass p-8 rounded-[2.5rem] shadow-2xl animate-in">
          <div className="flex items-center gap-8">
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-12 w-12 rounded-2xl hover:bg-primary/10 transition-all active:scale-90">
              <ChevronLeft className="h-7 w-7" />
            </Button>
            <div className="relative group">
              <div className="h-24 w-24 rounded-[2rem] bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-4xl font-black shadow-inner border border-primary/10 transition-transform group-hover:scale-105">
                {patient.first_name?.[0]}{patient.last_name?.[0]}
              </div>
              {patient.consent_given && (
                <div className="absolute -bottom-1 -right-1 h-8 w-8 bg-emerald-500 rounded-xl border-4 border-white flex items-center justify-center text-white shadow-lg animate-bounce-subtle">
                  <Shield className="h-4 w-4" />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-4xl font-black tracking-tighter text-foreground">
                  {patient.first_name} <span className="text-primary">{patient.last_name}</span>
                </h1>
                <Badge className={cn(
                  "px-3 h-6 text-[10px] uppercase font-black tracking-widest rounded-xl border-none",
                  patient.patient_status === 'ACTIVE' ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"
                )}>
                  {patient.patient_status}
                </Badge>
              </div>
              <div className="flex items-center gap-4 mt-2 text-sm font-medium text-muted-foreground italic">
                <span>Dossier #{patient.id}</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                <span>{patient.gender === 'M' ? 'Homme' : 'Femme'}</span>
                <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                <span>Né le {new Date(patient.date_of_birth).toLocaleDateString("fr-FR", { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            {!isEditing ? (
              <>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="h-14 px-8 rounded-2xl border-border/50 bg-white/50 font-bold gap-3 transition-all hover:bg-white active:scale-95 shadow-lg shadow-black/5">
                      <Calendar className="h-5 w-5 text-primary" />
                      Programmer RDV
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="glass border-none shadow-2xl rounded-3xl max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold">Nouveau Rendez-vous</DialogTitle>
                      <DialogDescription className="font-medium italic">Préparation d'une nouvelle consultation pour {patient.first_name}.</DialogDescription>
                    </DialogHeader>
                    <div className="py-6 space-y-6">
                      <div className="space-y-1.5 text-xs font-bold text-primary/80 ml-1">Choix du spécialiste
                        <Select onValueChange={(v) => setSelectedDoctorForBooking(v)}>
                          <SelectTrigger className="h-12 rounded-xl bg-white/50 border-border/50 mt-1">
                            <SelectValue placeholder="Sélectionner un médecin" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            {doctors.map((d: any) => (
                              <SelectItem key={d.id} value={d.id.toString()}>
                                Dr. {d.first_name} {d.last_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {selectedDoctorForBooking && (
                        <div className="bg-primary/5 p-6 rounded-2xl border border-primary/10 shadow-inner animate-in">
                          <AppointmentForm
                            patientId={patient.id}
                            doctorId={selectedDoctorForBooking}
                            onSuccess={() => {
                              toast({ title: "Succès", description: "Rendez-vous programmé" })
                              window.location.reload()
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <Button onClick={() => setIsEditing(true)} className="h-14 px-8 rounded-2xl font-black shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3">
                  <Edit className="h-5 w-5" /> Modifier Dossier
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" className="h-14 px-8 rounded-2xl border-rose-100 bg-rose-50/30 text-rose-700 font-bold gap-3 transition-all active:scale-95" onClick={() => { setIsEditing(false); setEditPatient(patient); setEditDossier(dossier || {}); }}>
                  <X className="h-5 w-5" /> Annuler
                </Button>
                <Button onClick={handleSave} disabled={loading} className="h-14 px-8 rounded-2xl font-black shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3">
                  <Save className="h-5 w-5" /> Enregistrer les Modifications
                </Button>
              </>
            )}
          </div>
        </div>

        <Tabs defaultValue="info" className="w-full animate-in delay-200">
          <TabsList className="flex flex-wrap h-auto p-2 bg-white/30 backdrop-blur-xl border border-white/50 rounded-3xl gap-2 shadow-xl shadow-black/5">
            {[
              { value: 'info', label: 'Informations', icon: User, color: 'text-blue-600' },
              { value: 'history', label: 'Antécédents', icon: Clipboard, color: 'text-amber-600' },
              { value: 'vitals', label: 'Constantes', icon: Activity, color: 'text-emerald-600' },
              { value: 'medical', label: 'Suivi Médical', icon: HeartPulse, color: 'text-rose-600' },
              { value: 'prescriptions', label: 'Ordonnances', icon: Pill, color: 'text-purple-600' },
              { value: 'docs', label: 'Documents', icon: FileText, color: 'text-indigo-600' }
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="flex-1 py-3 px-6 rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all"
              >
                <tab.icon className={cn("mr-2 h-4 w-4", tab.color)} />
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Tab: General Information */}
          <TabsContent value="info" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle>Informations Personnelles</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Prénom</Label>
                      {isEditing ? <Input value={editPatient.first_name || ""} onChange={e => setEditPatient({ ...editPatient, first_name: e.target.value })} /> : <p className="font-medium p-2">{patient.first_name}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Nom</Label>
                      {isEditing ? <Input value={editPatient.last_name || ""} onChange={e => setEditPatient({ ...editPatient, last_name: e.target.value })} /> : <p className="font-medium p-2">{patient.last_name}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Sexe</Label>
                      {isEditing ? (
                        <Select value={editPatient.sex || "A"} onValueChange={v => setEditPatient({ ...editPatient, sex: v as any })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Sexe" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="M">Homme</SelectItem>
                            <SelectItem value="F">Femme</SelectItem>
                            <SelectItem value="A">Autre</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="font-medium p-2">{patient.sex === 'M' ? 'Homme' : patient.sex === 'F' ? 'Femme' : 'Autre'}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label>Date de naissance</Label>
                      {isEditing ? <Input type="date" value={editPatient.date_of_birth || ""} onChange={e => setEditPatient({ ...editPatient, date_of_birth: e.target.value })} /> : <p className="font-medium p-2">{patient.date_of_birth || "Non spécifiée"}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <p className="p-2 text-muted-foreground">{patient.email} (Non modifiable)</p>
                    </div>
                    <div className="space-y-2">
                      <Label>Téléphone</Label>
                      {isEditing ? <Input value={editPatient.phone || ""} onChange={e => setEditPatient({ ...editPatient, phone: e.target.value })} /> : <p className="font-medium p-2">{patient.phone}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Langue</Label>
                      {isEditing ? (
                        <Select value={editPatient.language || "FR"} onValueChange={v => setEditPatient({ ...editPatient, language: v })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choisir une langue" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="FR">Français</SelectItem>
                            <SelectItem value="AR">Arabe</SelectItem>
                            <SelectItem value="EN">Anglais</SelectItem>
                            <SelectItem value="ES">Espagnol</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <p className="font-medium p-2">
                          {patient.language === 'FR' ? 'Français' :
                            patient.language === 'AR' ? 'Arabe' :
                              patient.language === 'EN' ? 'Anglais' :
                                patient.language === 'ES' ? 'Espagnol' : patient.language}
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label>Origine</Label>
                      {isEditing ? <Input value={editPatient.origin || ""} onChange={e => setEditPatient({ ...editPatient, origin: e.target.value })} /> : <p className="font-medium p-2">{patient.origin || "N/A"}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Localisation & Urgence</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Adresse</Label>
                    {isEditing ? <Input value={editPatient.address || ""} onChange={e => setEditPatient({ ...editPatient, address: e.target.value })} /> : <p className="font-medium p-2">{patient.address}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Ville</Label>
                      {isEditing ? <Input value={editPatient.city || ""} onChange={e => setEditPatient({ ...editPatient, city: e.target.value })} /> : <p className="font-medium p-2">{patient.city || "N/A"}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Groupe Sanguin</Label>
                      {isEditing ? <Input value={editPatient.blood_type || ""} onChange={e => setEditPatient({ ...editPatient, blood_type: e.target.value })} /> : <p className="font-medium p-2">{patient.blood_type || "Inconnu"}</p>}
                    </div>
                  </div>

                  <div className="border-t pt-4 mt-2">
                    <h3 className="text-sm font-semibold mb-3">Informations de Couverture</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Mutuelle</Label>
                        {isEditing ? <Input value={editPatient.insurance_provider || ""} onChange={e => setEditPatient({ ...editPatient, insurance_provider: e.target.value })} /> : <p className="font-medium p-2">{patient.insurance_provider || "N/A"}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>N° Mutuelle</Label>
                        {isEditing ? <Input value={editPatient.insurance_number || ""} onChange={e => setEditPatient({ ...editPatient, insurance_number: e.target.value })} /> : <p className="font-medium p-2">{patient.insurance_number || "N/A"}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>% Copaiement</Label>
                        {isEditing ? <Input type="number" value={editPatient.copay_percentage || 0} onChange={e => setEditPatient({ ...editPatient, copay_percentage: parseFloat(e.target.value) || 0 })} /> : <p className="font-medium p-2">{patient.copay_percentage || 0}%</p>}
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4 mt-2">
                    <h3 className="text-sm font-semibold mb-3">Consentement & Conformité</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-2 border rounded-md">
                        {isEditing ? (
                          <>
                            <div className="flex items-center space-x-2">
                              <input type="checkbox" id="edit-consent" checked={editPatient.consent_given} onChange={e => setEditPatient({ ...editPatient, consent_given: e.target.checked })} className="h-4 w-4" />
                              <Label htmlFor="edit-consent" className="cursor-pointer text-xs">Consentement obtenu</Label>
                            </div>
                            {editPatient.consent_given && (
                              <Select value={editPatient.consent_type || "GENERAL"} onValueChange={v => setEditPatient({ ...editPatient, consent_type: v as any })}>
                                <SelectTrigger className="w-[120px] h-7 text-xs">
                                  <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="GENERAL">Général</SelectItem>
                                  <SelectItem value="DATA_SHARING">Partage</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          </>
                        ) : (
                          <div className="flex flex-col gap-1 w-full">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {patient.consent_given ? <Check className="h-4 w-4 text-green-500" /> : <X className="h-4 w-4 text-red-500" />}
                                <span className="text-sm font-medium">{patient.consent_given ? "Consentement obtenu" : "Consentement manquant"}</span>
                              </div>
                              <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => setConsentModalOpen(true)}>
                                {patient.consent_given ? "Mettre à jour" : "Obtenir"}
                              </Button>
                            </div>
                            {patient.consent_given && patient.consent_date && (
                              <p className="text-[10px] text-muted-foreground">Donné le: {new Date(patient.consent_date).toLocaleString()}</p>
                            )}
                          </div>
                        )}
                      </div>

                      {patient.id && (
                        <ConsentStatus
                          key={`${patient.id}-${patient.consent_date}`}
                          patientId={patient.id}
                          currentConsentGiven={patient.consent_given}
                        />
                      )}
                    </div>
                  </div>

                  {isMinor && isEditing && (
                    <div className="border-t pt-4 mt-2 space-y-4">
                      <div className="flex items-center gap-2 mb-2 text-orange-700">
                        <User className="h-4 w-4" />
                        <h3 className="text-sm font-semibold">Modifier les Informations du Tuteur</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Prénom du tuteur</Label>
                          <Input
                            value={(editPatient.guardian as any)?.first_name || ""}
                            onChange={e => setEditPatient({
                              ...editPatient,
                              guardian: { ...(editPatient.guardian as any || {}), first_name: e.target.value }
                            })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Nom du tuteur</Label>
                          <Input
                            value={(editPatient.guardian as any)?.last_name || ""}
                            onChange={e => setEditPatient({
                              ...editPatient,
                              guardian: { ...(editPatient.guardian as any || {}), last_name: e.target.value }
                            })}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Relation</Label>
                          <Input
                            value={(editPatient.guardian as any)?.relationship || ""}
                            onChange={e => setEditPatient({
                              ...editPatient,
                              guardian: { ...(editPatient.guardian as any || {}), relationship: e.target.value }
                            })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Téléphone du tuteur</Label>
                          <Input
                            value={(editPatient.guardian as any)?.phone || ""}
                            onChange={e => setEditPatient({
                              ...editPatient,
                              guardian: { ...(editPatient.guardian as any || {}), phone: e.target.value }
                            })}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {isMinor && !isEditing && patient.guardian_details && (
                    <div className="border-t pt-4 mt-2">
                      <div className="flex items-center gap-2 mb-3 text-orange-700">
                        <User className="h-4 w-4" />
                        <h3 className="text-sm font-semibold">Informations du Tuteur (Mineur)</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4 bg-orange-50/50 p-3 border border-orange-100 rounded-md">
                        <div>
                          <Label className="text-[10px] uppercase text-muted-foreground">Nom complet</Label>
                          <p className="font-medium">{patient.guardian_details.first_name} {patient.guardian_details.last_name}</p>
                        </div>
                        <div>
                          <Label className="text-[10px] uppercase text-muted-foreground">Relation</Label>
                          <p className="font-medium text-orange-800">{patient.guardian_details.relationship}</p>
                        </div>
                        <div>
                          <Label className="text-[10px] uppercase text-muted-foreground">Téléphone</Label>
                          <p className="font-medium">{patient.guardian_details.phone}</p>
                        </div>
                        {patient.guardian_details.email && (
                          <div>
                            <Label className="text-[10px] uppercase text-muted-foreground">Email</Label>
                            <p className="font-medium">{patient.guardian_details.email}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {isMinor && !patient.guardian_details && (
                    <div className="border-t pt-4 mt-2">
                      <div className="bg-red-50 border border-red-200 p-3 rounded-md flex items-center gap-2 text-red-700 text-sm">
                        <X className="h-4 w-4" />
                        <span>Attention: Ce patient est mineur mais aucun tuteur n'est enregistré. Cliquez sur "Modifier la fiche" pour en ajouter un.</span>
                      </div>
                    </div>
                  )}

                  <div className="border-t pt-6 mt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2 text-primary">
                        <HeartPulse className="h-5 w-5" />
                        <h3 className="text-lg font-bold">Contacts d'Urgence</h3>
                      </div>
                      {isEditing && (
                        <Button size="sm" variant="outline" onClick={addEmergencyContact} className="h-8">
                          <Plus className="h-4 w-4 mr-2" /> Ajouter un contact
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {isEditing ? (
                        editPatient.emergency_contacts?.map((contact, idx) => (
                          <Card key={idx} className="relative overflow-hidden border-primary/20 bg-primary/5">
                            <div className="absolute top-2 right-2 flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-destructive hover:text-red-600 hover:bg-red-50"
                                onClick={() => removeEmergencyContact(idx)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            <CardContent className="p-4 space-y-4">
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Prénom</Label>
                                  <Input
                                    value={contact.first_name}
                                    onChange={e => updateEmergencyContact(idx, 'first_name', e.target.value)}
                                    className="h-8 text-sm focus-visible:ring-primary"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Nom</Label>
                                  <Input
                                    value={contact.last_name}
                                    onChange={e => updateEmergencyContact(idx, 'last_name', e.target.value)}
                                    className="h-8 text-sm focus-visible:ring-primary"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Relation</Label>
                                  <Select
                                    value={contact.relationship}
                                    onValueChange={v => updateEmergencyContact(idx, 'relationship', v)}
                                  >
                                    <SelectTrigger className="h-8 text-xs">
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
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Téléphone</Label>
                                  <Input
                                    value={contact.phone}
                                    onChange={e => updateEmergencyContact(idx, 'phone', e.target.value)}
                                    className="h-8 text-sm focus-visible:ring-primary"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-3 gap-3 pt-2">
                                <div className="flex flex-col gap-2">
                                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Priorité</Label>
                                  <Input
                                    type="number"
                                    min="1"
                                    value={contact.priority}
                                    onChange={e => updateEmergencyContact(idx, 'priority', parseInt(e.target.value) || 1)}
                                    className="h-8 text-sm w-16"
                                  />
                                </div>
                                <div className="flex flex-col items-center justify-center gap-1">
                                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Consent.</Label>
                                  <Switch
                                    checked={contact.can_give_consent}
                                    onCheckedChange={v => updateEmergencyContact(idx, 'can_give_consent', v)}
                                  />
                                </div>
                                <div className="flex flex-col items-center justify-center gap-1">
                                  <Label className="text-[10px] uppercase font-bold text-muted-foreground">Urgences</Label>
                                  <Switch
                                    checked={contact.notify_emergencies}
                                    onCheckedChange={v => updateEmergencyContact(idx, 'notify_emergencies', v)}
                                  />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        patient.emergency_contacts_list && patient.emergency_contacts_list.length > 0 ? (
                          patient.emergency_contacts_list.map((contact, idx) => (
                            <div key={idx} className={`p-4 border rounded-xl flex items-start gap-4 ${contact.priority === 1 ? 'bg-primary/5 border-primary/20 shadow-sm' : 'bg-card'}`}>
                              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-lg font-bold">
                                {contact.priority}
                              </div>
                              <div className="flex-1 space-y-2">
                                <div className="flex justify-between items-center">
                                  <div>
                                    <h4 className="font-bold text-sm">{contact.first_name} {contact.last_name}</h4>
                                    <p className="text-xs text-primary font-medium">{contact.relationship_display}</p>
                                  </div>
                                  <div className="flex gap-1">
                                    {contact.can_give_consent && (
                                      <div title="Peut donner consentement médical" className="bg-blue-100 text-blue-700 p-1 rounded">
                                        <Shield className="h-3 w-3" />
                                      </div>
                                    )}
                                    {contact.notify_emergencies && (
                                      <div title="Reçoit les alertes d'urgence" className="bg-red-100 text-red-700 p-1 rounded">
                                        <Bell className="h-3 w-3" />
                                      </div>
                                    )}
                                    {!contact.is_currently_valid && (
                                      <div title="Contact non valide actuellement" className="bg-amber-100 text-amber-700 p-1 rounded">
                                        <Clock className="h-3 w-3" />
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="flex flex-col gap-1">
                                  <p className="text-xs font-medium flex items-center gap-2">
                                    <span className="text-muted-foreground">Tel:</span> {contact.phone}
                                  </p>
                                  {contact.email && (
                                    <p className="text-[10px] text-muted-foreground flex items-center gap-2 italic">
                                      <span className="font-normal">Email:</span> {contact.email}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="lg:col-span-2 py-8 text-center bg-muted/20 border border-dashed rounded-xl">
                            <HeartPulse className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">Aucun contact d'urgence configuré</p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab: History */}
          <TabsContent value="history" className="mt-6">
            <Card>
              <CardHeader><CardTitle>Historique & Antécédents</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Antécédents Personnels</Label>
                    {isEditing ? <Textarea value={editDossier.antecedents_personnels || ""} onChange={e => setEditDossier({ ...editDossier, antecedents_personnels: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[80px]">{dossier?.antecedents_personnels || "Aucun"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Antécédents Familiaux</Label>
                    {isEditing ? <Textarea value={editDossier.antecedents_familiaux || ""} onChange={e => setEditDossier({ ...editDossier, antecedents_familiaux: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[80px]">{dossier?.antecedents_familiaux || "Aucun"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Allergies</Label>
                    {isEditing ? <Textarea value={editDossier.allergies || ""} onChange={e => setEditDossier({ ...editDossier, allergies: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[80px] text-destructive font-medium">{dossier?.allergies || "Aucune"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Maladies Chroniques</Label>
                    {isEditing ? <Textarea value={editDossier.maladies_chroniques || ""} onChange={e => setEditDossier({ ...editDossier, maladies_chroniques: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[80px]">{dossier?.maladies_chroniques || "Aucune"}</p>}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Chirurgies</Label>
                    {isEditing ? <Textarea value={editDossier.chirurgies || ""} onChange={e => setEditDossier({ ...editDossier, chirurgies: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[80px]">{dossier?.chirurgies || "Aucune"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Hospitalisations</Label>
                    {isEditing ? <Textarea value={editDossier.hospitalisations || ""} onChange={e => setEditDossier({ ...editDossier, hospitalisations: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[80px]">{dossier?.hospitalisations || "Aucune"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Vaccinations</Label>
                    {isEditing ? <Textarea value={editDossier.vaccinations || ""} onChange={e => setEditDossier({ ...editDossier, vaccinations: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[80px]">{dossier?.vaccinations || "À jour"}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Vitals */}
          <TabsContent value="vitals" className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader><CardTitle>Mesures</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Taille (cm)</Label>
                    {isEditing ? <Input type="number" value={editDossier.taille || ""} onChange={e => setEditDossier({ ...editDossier, taille: parseFloat(e.target.value) || 0 })} /> : <p className="text-2xl font-bold">{dossier?.taille || "--"} cm</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Poids (kg)</Label>
                    {isEditing ? <Input type="number" value={editDossier.poids || ""} onChange={e => setEditDossier({ ...editDossier, poids: parseFloat(e.target.value) || 0 })} /> : <p className="text-2xl font-bold">{dossier?.poids || "--"} kg</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>IMC (Auto)</Label>
                    <p className="text-2xl font-bold text-primary">{dossier?.imc || "--"}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader><CardTitle>Signes Vitaux & Risques</CardTitle></CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Tension Artérielle</Label>
                      {isEditing ? <Input value={editDossier.tension_arterielle || ""} onChange={e => setEditDossier({ ...editDossier, tension_arterielle: e.target.value })} /> : <p className="text-xl font-medium">{dossier?.tension_arterielle || "--"}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Fréquence Cardiaque (bpm)</Label>
                      {isEditing ? <Input type="number" value={editDossier.frequence_cardiaque || ""} onChange={e => setEditDossier({ ...editDossier, frequence_cardiaque: parseInt(e.target.value) || 0 })} /> : <p className="text-xl font-medium">{dossier?.frequence_cardiaque || "--"}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Température (°C)</Label>
                      {isEditing ? <Input type="number" step="0.1" value={editDossier.temperature || ""} onChange={e => setEditDossier({ ...editDossier, temperature: parseFloat(e.target.value) || 0 })} /> : <p className="text-xl font-medium">{dossier?.temperature || "--"} °C</p>}
                    </div>
                    <div className="space-y-2">
                      <Label>Dernier Examen</Label>
                      {isEditing ? <Input type="date" value={editDossier.date_dernier_examen || ""} onChange={e => setEditDossier({ ...editDossier, date_dernier_examen: e.target.value })} /> : <p className="font-medium">{dossier?.date_dernier_examen || "N/A"}</p>}
                    </div>
                  </div>
                  <div className="space-y-4 pt-1">
                    <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg">
                      <Label htmlFor="severe-allergy">Réaction allergique grave</Label>
                      <Switch id="severe-allergy" checked={editDossier.reaction_allergique_grave || false} onCheckedChange={v => setEditDossier({ ...editDossier, reaction_allergique_grave: v })} disabled={!isEditing} />
                    </div>
                    <div className="flex items-center justify-between space-x-2 border p-3 rounded-lg">
                      <Label htmlFor="chronic-status">Statut Chronique</Label>
                      <Switch id="chronic-status" checked={editDossier.statut_chronique || false} onCheckedChange={v => setEditDossier({ ...editDossier, statut_chronique: v })} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label>Risques Particuliers</Label>
                      {isEditing ? <Input value={editDossier.risques_particuliers || ""} onChange={e => setEditDossier({ ...editDossier, risques_particuliers: e.target.value })} /> : <p className="font-medium">{dossier?.risques_particuliers || "Aucun"}</p>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab: Medical Follow-up */}
          <TabsContent value="medical" className="mt-6">
            <Card>
              <CardHeader><CardTitle>Traitements & Suivi</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Traitements en cours</Label>
                    {isEditing ? <Textarea value={editDossier.traitements_en_cours || ""} onChange={e => setEditDossier({ ...editDossier, traitements_en_cours: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[60px]">{dossier?.traitements_en_cours || "Aucun"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Traitements antérieurs</Label>
                    {isEditing ? <Textarea value={editDossier.traitements_anterieurs || ""} onChange={e => setEditDossier({ ...editDossier, traitements_anterieurs: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[60px]">{dossier?.traitements_anterieurs || "Aucun"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Notes Médecin (Confidentiel)</Label>
                    {isEditing ? <Textarea value={editDossier.notes_medecin || ""} onChange={e => setEditDossier({ ...editDossier, notes_medecin: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[100px] italic">{dossier?.notes_medecin || "Aucune note"}</p>}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Plan de suivi</Label>
                    {isEditing ? <Textarea value={editDossier.plan_suivi || ""} onChange={e => setEditDossier({ ...editDossier, plan_suivi: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[60px]">{dossier?.plan_suivi || "Non défini"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Commentaires Spécialistes</Label>
                    {isEditing ? <Textarea value={editDossier.commentaires_specialistes || ""} onChange={e => setEditDossier({ ...editDossier, commentaires_specialistes: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[60px]">{dossier?.commentaires_specialistes || "Aucun"}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Observance du traitement</Label>
                    {isEditing ? <Input value={editDossier.observance_traitement || ""} onChange={e => setEditDossier({ ...editDossier, observance_traitement: e.target.value })} /> : <p className="font-medium">{dossier?.observance_traitement || "Bonne"}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader><CardTitle>Examens & Résultats de Laboratoire</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label>Examens Biologiques</Label>
                  {isEditing ? <Textarea value={editDossier.examens_biologiques || ""} onChange={e => setEditDossier({ ...editDossier, examens_biologiques: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[60px]">{dossier?.examens_biologiques || "Aucun"}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Examens Radiologiques</Label>
                  {isEditing ? <Textarea value={editDossier.examens_radiologiques || ""} onChange={e => setEditDossier({ ...editDossier, examens_radiologiques: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[60px]">{dossier?.examens_radiologiques || "Aucun"}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Résultats Laboratoire</Label>
                  {isEditing ? <Textarea value={editDossier.resultats_laboratoire || ""} onChange={e => setEditDossier({ ...editDossier, resultats_laboratoire: e.target.value })} /> : <p className="bg-muted/30 p-3 rounded-md min-h-[60px]">{dossier?.resultats_laboratoire || "Aucun"}</p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Prescriptions */}
          <TabsContent value="prescriptions" className="mt-6">
            <PrescriptionHistory patientId={id as string} />
          </TabsContent>

          {/* Tab: Documents */}
          <TabsContent value="docs" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Dossier Numérique</CardTitle>
                <Dialog open={docModalOpen} onOpenChange={setDocModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Ajouter un document</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Ajouter un document</DialogTitle>
                      <DialogDescription>Importez un nouveau document médical pour ce patient.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Titre du document</Label>
                        <Input value={newDoc.title} onChange={e => setNewDoc({ ...newDoc, title: e.target.value })} placeholder="Ex: Radio Thorax" />
                      </div>
                      <div className="space-y-2">
                        <Label>Type de document</Label>
                        <Select value={newDoc.type} onValueChange={v => setNewDoc({ ...newDoc, type: v })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionner le type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PRESCRIPTION">Ordonnance</SelectItem>
                            <SelectItem value="ANALYSIS">Analyse Biologique</SelectItem>
                            <SelectItem value="IMAGING">Imagerie Médicale</SelectItem>
                            <SelectItem value="REPORT">Compte-rendu</SelectItem>
                            <SelectItem value="CERTIFICATE">Certificat</SelectItem>
                            <SelectItem value="DOCUMENT">Autre</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Description (Optionnel)</Label>
                        <Textarea value={newDoc.description} onChange={e => setNewDoc({ ...newDoc, description: e.target.value })} placeholder="Notes additionnelles..." />
                      </div>
                      <div className="space-y-2">
                        <Label>Fichier</Label>
                        <Input type="file" onChange={e => setNewDoc({ ...newDoc, file: e.target.files?.[0] || null })} />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setDocModalOpen(false)}>Annuler</Button>
                      <Button onClick={handleUploadDoc} disabled={loading}>Ajouter</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {dossier?.documents && dossier.documents.length > 0 ? dossier.documents.map(doc => (
                    <div key={doc.id} className="border p-4 rounded-lg flex items-center justify-between text-left hover:bg-muted/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">{doc.title}</p>
                          <p className="text-xs text-muted-foreground">{doc.document_type} • {new Date(doc.created_at).toLocaleDateString("fr-FR")}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => window.open(doc.file, "_blank")} title="Voir le document">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDeleteDoc(doc.id)} title="Supprimer">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-full py-12 text-center">
                      <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-20" />
                      <p className="text-muted-foreground">Aucun document numérisé pour ce patient</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <AlertDialog open={!!docToDelete} onOpenChange={(open) => !open && setDocToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Cela supprimera définitivement le document.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteDoc} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ConsentModal
        isOpen={consentModalOpen}
        onClose={() => setConsentModalOpen(false)}
        onConsentGiven={async () => {
          // Refresh patient data to reflect new consent status
          await fetchData()
          toast({
            title: "Succès",
            description: "Consentement mis à jour.",
          })
        }}
        patientId={patient?.id ? parseInt(patient.id) : undefined}
      />
    </ProtectedRoute >
  )
}
