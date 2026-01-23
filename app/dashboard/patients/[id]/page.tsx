"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { patientService } from "@/services/patient.service"
import type { Patient, MedicalDossier } from "@/types"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Edit, Save, X, Check, User, Activity, FileText, Clipboard, HeartPulse, Plus, Trash2, ExternalLink } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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

export default function PatientDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [dossier, setDossier] = useState<MedicalDossier | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)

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
      const [patientData, dossierData] = await Promise.all([
        patientService.getPatient(id as string),
        patientService.getMedicalDossier(id as string),
      ])
      setPatient(patientData)
      setDossier(dossierData)
      setEditPatient({
        ...patientData,
        guardian: patientData.guardian_details || { first_name: "", last_name: "", relationship: "", phone: "" }
      })
      setEditDossier(dossierData)
    } catch (err) {
      console.error(err)
      setError("Erreur lors du chargement des données patient")
    } finally {
      setLoading(false)
    }
  }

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
        patient_status: _ps, ...cleanPatient
      } = editPatient as any;

      await Promise.all([
        patientService.updatePatient(id as string, cleanPatient),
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
      <div className="container mx-auto py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-6 rounded-xl border shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
              {patient.first_name?.[0]}{patient.last_name?.[0]}
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                {patient.first_name} {patient.last_name}
              </h1>
              <p className="text-muted-foreground">ID: {patient.id} • {patient.gender === 'M' ? 'Homme' : 'Femme'} • {patient.date_of_birth}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)}>
                <Edit className="mr-2 h-4 w-4" /> Modifier la fiche
              </Button>
            ) : (
              <>
                <Button variant="outline" onClick={() => { setIsEditing(false); setEditPatient(patient); setEditDossier(dossier || {}); }}>
                  <X className="mr-2 h-4 w-4" /> Annuler
                </Button>
                <Button onClick={handleSave} disabled={loading}>
                  <Save className="mr-2 h-4 w-4" /> Enregistrer
                </Button>
              </>
            )}
          </div>
        </div>

        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 h-auto p-1 bg-muted/50">
            <TabsTrigger value="info" className="py-2.5"><User className="mr-2 h-4 w-4" /> Informations</TabsTrigger>
            <TabsTrigger value="history" className="py-2.5"><Clipboard className="mr-2 h-4 w-4" /> Antécédents</TabsTrigger>
            <TabsTrigger value="vitals" className="py-2.5"><Activity className="mr-2 h-4 w-4" /> Constantes</TabsTrigger>
            <TabsTrigger value="medical" className="py-2.5"><HeartPulse className="mr-2 h-4 w-4" /> Suivi Médical</TabsTrigger>
            <TabsTrigger value="docs" className="py-2.5"><FileText className="mr-2 h-4 w-4" /> Documents</TabsTrigger>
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
                    <div className="flex items-center space-x-2 p-2 border rounded-md">
                      {isEditing ? (
                        <>
                          <input type="checkbox" id="edit-consent" checked={editPatient.consent_given} onChange={e => setEditPatient({ ...editPatient, consent_given: e.target.checked })} className="h-4 w-4" />
                          <Label htmlFor="edit-consent" className="cursor-pointer text-xs">Consentement obtenu</Label>
                          {editPatient.consent_given && (
                            <Select value={editPatient.consent_type || "GENERAL"} onValueChange={v => setEditPatient({ ...editPatient, consent_type: v as any })}>
                              <SelectTrigger className="w-[120px] h-7 ml-auto text-xs">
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
                          <div className="flex items-center gap-2">
                            {patient.consent_given ? <Check className="h-4 w-4 text-green-500" /> : <X className="h-4 w-4 text-red-500" />}
                            <span className="text-sm font-medium">{patient.consent_given ? "Consentement obtenu" : "Consentement manquant"}</span>
                          </div>
                          {patient.consent_given && patient.consent_date && (
                            <p className="text-[10px] text-muted-foreground">Donné le: {new Date(patient.consent_date).toLocaleString()}</p>
                          )}
                          {patient.consent_given && (
                            <p className="text-[10px] text-muted-foreground">Type: {patient.consent_type === "GENERAL" ? "Général" : "Partage de données"}</p>
                          )}
                        </div>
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
    </ProtectedRoute >
  )
}
