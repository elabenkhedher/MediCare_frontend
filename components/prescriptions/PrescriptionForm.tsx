import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { prescriptionService } from "@/services/prescription.service"
import { medicationService } from "@/services/medication.service"
import type { Medication, PrescriptionItem } from "@/types"
import { Trash2, Plus, Check, ChevronsUpDown, Pill } from "lucide-react"
import { patientService } from "@/services/patient.service"
import { consultationService } from "@/services/consultation.service"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import type { Patient, Consultation, Prescription } from "@/types"

interface PrescriptionFormProps {
  consultationId?: string
  patientId?: string
  doctorId: string
  initialData?: Prescription
  onSuccess?: (prescription: Prescription) => void
}

export function PrescriptionForm({ consultationId, patientId, doctorId, initialData, onSuccess }: PrescriptionFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [medications, setMedications] = useState<PrescriptionItem[]>(
    initialData?.items?.map(item => ({
      ...item,
      name: item.name || item.medication_name || ""
    })) || []
  )
  const [availableMedications, setAvailableMedications] = useState<Medication[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState(patientId || initialData?.patient || "")
  const [selectedConsultationId, setSelectedConsultationId] = useState(consultationId || initialData?.consultation || "")
  const [openCombobox, setOpenCombobox] = useState(false)
  const [formData, setFormData] = useState({
    notes: initialData?.notes || "",
    expiry_date: initialData?.created_at ? new Date(initialData.created_at).toISOString().split('T')[0] : "", // Defaulting or use dedicated field if available
  })
  const [officialMedications, setOfficialMedications] = useState<Medication[]>([])
  const [officialLoading, setOfficialLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    loadMedications()
    if (!patientId) {
      patientService.getPatients().then(setPatients).catch(console.error)
    }
  }, [patientId])

  const loadMedications = async () => {
    try {
      const data = await medicationService.getAll()
      setAvailableMedications(data)
    } catch (err) {
      console.error("Failed to load medications", err)
    }
  }

  const handleOfficialSearch = async () => {
    if (!searchQuery || searchQuery.length < 2) return

    try {
      setOfficialLoading(true)
      const data = await medicationService.searchOfficial(searchQuery)
      setOfficialMedications(data)
    } catch (err) {
      console.error("Official search failed", err)
    } finally {
      setOfficialLoading(false)
    }
  }

  useEffect(() => {
    if (!consultationId) {
      consultationService.getConsultations().then(setConsultations).catch(console.error)
    }
  }, [consultationId])

  const addMedication = (med?: Medication) => {
    const newItem: PrescriptionItem = med ? {
      medication: med.id,
      name: med.name,
      dosage: med.strength || "",
      duration: med.default_duration || "",
      instructions: med.instructions || ""
    } : { name: "", dosage: "", duration: "", instructions: "" }

    setMedications([...medications, newItem])
    setOpenCombobox(false)
  }

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index))
  }

  const updateMedication = (index: number, field: keyof PrescriptionItem, value: string) => {
    const updated = [...medications]
    // @ts-ignore
    updated[index][field] = value
    setMedications(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (medications.length === 0) {
      setError("Add at least one medication")
      return
    }

    try {
      setLoading(true)
      if (!selectedPatientId || !selectedConsultationId) {
        throw new Error("Veuillez sélectionner un patient et une consultation")
      }

      let result;
      if (initialData) {
        result = await prescriptionService.updatePrescription(initialData.id, {
          ...formData,
          consultation: selectedConsultationId,
          patient: selectedPatientId,
          items: medications,
        })
      } else {
        result = await prescriptionService.createPrescription({
          ...formData,
          consultation: selectedConsultationId,
          patient: selectedPatientId,
          items: medications,
        })
      }

      setMedications([])
      setFormData({ notes: "", expiry_date: "" })
      onSuccess?.(result)
    } catch {
      setError(initialData ? "Failed to update prescription" : "Failed to create prescription")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3 text-rose-700 text-sm font-black animate-in slide-in-from-top-2">
          <Trash2 className="h-4 w-4" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!patientId && (
            <div className="space-y-1.5 ml-1">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Patient bénéficiaire</Label>
              <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                <SelectTrigger className="h-12 rounded-xl bg-white/50 border-border/50 shadow-inner font-bold">
                  <SelectValue placeholder="Choisir patient" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {patients.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()} className="rounded-lg">
                      {p.first_name} {p.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {!consultationId && (
            <div className="space-y-1.5 ml-1">
              <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Consultation associée</Label>
              <Select value={selectedConsultationId} onValueChange={setSelectedConsultationId}>
                <SelectTrigger className="h-12 rounded-xl bg-white/50 border-border/50 shadow-inner font-bold">
                  <SelectValue placeholder="Choisir consultation" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {consultations
                    .filter(c => !selectedPatientId || c.patient.toString() === selectedPatientId.toString())
                    .map((c) => (
                      <SelectItem key={c.id} value={c.id.toString()} className="rounded-lg">
                        {new Date(c.created_at).toLocaleDateString()} - {c.diagnosis.substring(0, 20)}...
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="space-y-1.5 ml-1">
          <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Date de fin de validité</Label>
          <Input
            type="date"
            value={formData.expiry_date}
            onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
            required
            className="h-12 rounded-xl bg-white/50 border-border/50 shadow-inner font-bold"
          />
        </div>

        <div className="relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 px-1">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-primary/10 text-primary">
                <Pill className="h-5 w-5" />
              </div>
              <div>
                <Label className="text-xl font-black text-foreground">Plan de traitement</Label>
                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest italic">Médicaments et posologies</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="h-11 rounded-xl border-border/50 bg-white/50 font-bold gap-3 transition-all hover:bg-white active:scale-95 shadow-sm">
                    Rechercher...
                    <ChevronsUpDown className="h-4 w-4 opacity-50 transition-transform" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[320px] p-0 rounded-2xl border-none shadow-2xl overflow-hidden">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Trouver une molécule..."
                      className="h-12 border-none ring-0 focus:ring-0"
                      value={searchQuery}
                      onValueChange={(val) => {
                        setSearchQuery(val)
                        if (val.length < 2) setOfficialMedications([])
                      }}
                    />
                    <CommandList className="max-h-[350px]">
                      {availableMedications.filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase())).length === 0 && (
                        <div className="py-6 px-4 text-center">
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Aucun résultat local.</p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full rounded-xl border-primary/20 hover:bg-primary/5 font-bold"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleOfficialSearch();
                            }}
                            disabled={officialLoading || searchQuery.length < 2}
                          >
                            {officialLoading ? (
                              <div className="h-3 w-3 rounded-full border-2 border-primary/30 border-t-primary animate-spin mr-2" />
                            ) : <Plus className="h-3 w-3 mr-2" />}
                            Chercher dans la base officielle
                          </Button>
                        </div>
                      )}

                      <CommandGroup heading="Base locale">
                        {availableMedications
                          .filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()))
                          .map((med) => (
                            <CommandItem
                              key={med.id}
                              value={med.name}
                              onSelect={() => {
                                addMedication(med)
                                setSearchQuery("")
                              }}
                              className="p-3 cursor-pointer hover:bg-primary/5 transition-colors border-b border-border/5 last:border-none"
                            >
                              <div className="flex flex-col gap-0.5">
                                <span className="font-bold text-sm text-foreground">{med.name}</span>
                                <span className="text-[10px] font-black text-primary uppercase tracking-tighter opacity-70">{med.strength}</span>
                              </div>
                            </CommandItem>
                          ))}
                      </CommandGroup>

                      {officialMedications.length > 0 && (
                        <CommandGroup heading="Base de données officielle">
                          {officialMedications.map((med) => (
                            <CommandItem
                              key={med.id}
                              value={med.name}
                              onSelect={() => {
                                addMedication(med)
                                setSearchQuery("")
                                setOfficialMedications([])
                              }}
                              className="p-3 cursor-pointer hover:bg-blue-50/50 transition-colors border-b border-border/5 last:border-none"
                            >
                              <div className="flex items-start justify-between w-full">
                                <div className="flex flex-col gap-0.5">
                                  <span className="font-bold text-sm text-foreground">{med.name}</span>
                                  <span className="text-[10px] font-black text-blue-600 uppercase tracking-tighter opacity-70">
                                    {med.form}
                                  </span>
                                </div>
                                <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">OFFICIEL</span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      )}

                      {searchQuery.length >= 2 && !officialLoading && officialMedications.length === 0 && (
                        <div className="p-2 border-t border-border/5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="w-full rounded-xl text-primary font-bold text-[10px] uppercase tracking-widest hover:bg-primary/5"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleOfficialSearch();
                            }}
                          >
                            Élargir la recherche à la base officielle
                          </Button>
                        </div>
                      )}
                    </CommandList>
                  </Command>

                </PopoverContent>
              </Popover>

              <Button type="button" variant="secondary" className="h-11 rounded-xl font-bold gap-2 px-5" onClick={() => addMedication()}>
                <Plus className="h-4 w-4" />
                Ajout Manuel
              </Button>
            </div>
          </div>

          <div className="space-y-6">
            {medications.map((med, index) => (
              <div key={index} className="group relative glass border-none shadow-xl rounded-3xl p-6 transition-all hover:shadow-2xl hover:bg-white/80 animate-in slide-in-from-bottom-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeMedication(index)}
                  className="absolute top-4 right-4 h-9 w-9 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Médicament</Label>
                    <Input
                      value={med.name}
                      onChange={(e) => updateMedication(index, "name", e.target.value)}
                      required
                      placeholder="Nom de la spécialité"
                      className="h-11 rounded-xl bg-white/50 border-border/50 font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Dosage / Force</Label>
                    <Input
                      value={med.dosage}
                      onChange={(e) => updateMedication(index, "dosage", e.target.value)}
                      required
                      placeholder="ex: 500mg"
                      className="h-11 rounded-xl bg-white/50 border-border/50 font-bold tabular-nums"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Durée du traitement</Label>
                    <Input
                      value={med.duration}
                      onChange={(e) => updateMedication(index, "duration", e.target.value)}
                      required
                      placeholder="ex: 7 jours"
                      className="h-11 rounded-xl bg-white/50 border-border/50 font-bold"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60 ml-1">Instructions & Posologie</Label>
                  <Textarea
                    value={med.instructions}
                    onChange={(e) => updateMedication(index, "instructions", e.target.value)}
                    required
                    placeholder="ex: 1 comprimé le matin au cours du petit-déjeuner pendant toute la durée"
                    className="rounded-2xl bg-white/50 border-border/50 min-h-[80px] font-medium"
                  />
                </div>
              </div>
            ))}

            {medications.length === 0 && (
              <div className="py-20 text-center text-muted-foreground italic border-2 border-dashed border-border/20 rounded-[2.5rem] bg-muted/5">
                <Pill className="h-16 w-16 mx-auto mb-4 opacity-5" />
                <p className="font-bold">Aucun médicament n'a été ajouté à cette prescription.</p>
                <p className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">Utilisez la recherche ci-dessus pour commencer.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1.5 ml-1 pt-4">
          <Label className="text-[10px] font-black uppercase tracking-widest text-primary/70">Observations confidentielles</Label>
          <Textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Conseils d'hygiène de vie, contre-indications spécifiques..."
            className="rounded-[2rem] bg-white/50 border-border/50 min-h-[120px] font-medium p-6 shadow-inner"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-16 rounded-[2rem] font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95 gap-3"
        >
          {loading ? (
            <div className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <Check className="h-6 w-6" />
          )}
          {loading ? "Calcul en cours..." : (initialData ? "Mettre à jour l'ordonnance" : "Générer l'Ordonnance Médicale")}
        </Button>
      </form>
    </div>
  )
}
