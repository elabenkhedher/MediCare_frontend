"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { prescriptionService } from "@/services/prescription.service"
import type { Medication } from "@/types"
import { Trash2, Plus } from "lucide-react"
import { patientService } from "@/services/patient.service"
import { consultationService } from "@/services/consultation.service"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useEffect } from "react"
import type { Patient, Consultation } from "@/types"

interface PrescriptionFormProps {
  consultationId?: string
  patientId?: string
  doctorId: string
  onSuccess?: () => void
}

export function PrescriptionForm({ consultationId, patientId, doctorId, onSuccess }: PrescriptionFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [medications, setMedications] = useState<Medication[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState(patientId || "")
  const [selectedConsultationId, setSelectedConsultationId] = useState(consultationId || "")
  const [formData, setFormData] = useState({
    notes: "",
    expiry_date: "",
  })

  useEffect(() => {
    if (!patientId) {
      patientService.getPatients().then(setPatients).catch(console.error)
    }
  }, [patientId])

  useEffect(() => {
    if (!consultationId) {
      consultationService.getConsultations().then(setConsultations).catch(console.error)
    }
  }, [consultationId])

  const addMedication = () => {
    setMedications([...medications, { name: "", dosage: "", duration: "", instructions: "" }])
  }

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index))
  }

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const updated = [...medications]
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
      await prescriptionService.createPrescription({
        ...formData,
        consultation: selectedConsultationId,
        patient: selectedPatientId,
        items: medications,
      })
      setMedications([])
      setFormData({ notes: "", expiry_date: "" })
      onSuccess?.()
    } catch {
      setError("Failed to create prescription")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nouvelle Ordonnance</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="text-sm text-destructive">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            {!patientId && (
              <div>
                <Label htmlFor="patientSelect">Patient</Label>
                <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                  <SelectTrigger id="patientSelect">
                    <SelectValue placeholder="Choisir patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id.toString()}>
                        {p.first_name} {p.last_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            {!consultationId && (
              <div>
                <Label htmlFor="consultationSelect">Consultation</Label>
                <Select value={selectedConsultationId} onValueChange={setSelectedConsultationId}>
                  <SelectTrigger id="consultationSelect">
                    <SelectValue placeholder="Choisir consultation" />
                  </SelectTrigger>
                  <SelectContent>
                    {consultations
                      .filter(c => !selectedPatientId || c.patient.toString() === selectedPatientId.toString())
                      .map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>
                          {new Date(c.created_at).toLocaleDateString()} - {c.diagnosis.substring(0, 20)}...
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="expiry">Date d'expiration</Label>
            <Input
              id="expiry"
              type="date"
              value={formData.expiry_date}
              onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <Label>Médicaments</Label>
              <Button type="button" variant="outline" size="sm" onClick={addMedication}>
                <Plus className="h-4 w-4 mr-1" />
                Ajouter un médicament
              </Button>
            </div>

            {medications.map((med, index) => (
              <Card key={index} className="mb-4 p-4 border-primary/20 bg-primary/5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs">Nom du médicament</Label>
                    <Input
                      value={med.name}
                      onChange={(e) => updateMedication(index, "name", e.target.value)}
                      required
                      placeholder="ex: Doliprane"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Dosage</Label>
                    <Input
                      value={med.dosage}
                      onChange={(e) => updateMedication(index, "dosage", e.target.value)}
                      required
                      placeholder="ex: 1000mg"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Durée</Label>
                    <Input
                      value={med.duration}
                      onChange={(e) => updateMedication(index, "duration", e.target.value)}
                      required
                      placeholder="ex: 5 jours"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <Button type="button" variant="destructive" size="sm" onClick={() => removeMedication(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="mt-4">
                  <Label className="text-xs">Instructions / Posologie</Label>
                  <Textarea
                    value={med.instructions}
                    onChange={(e) => updateMedication(index, "instructions", e.target.value)}
                    required
                    placeholder="ex: 1 comprimé 3 fois par jour après les repas"
                  />
                </div>
              </Card>
            ))}
            {medications.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4 border-2 border-dashed rounded-lg">
                Aucun médicament ajouté. Cliquez sur le bouton ci-dessus pour commencer.
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optionnel)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Conseils supplémentaires..."
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Création en cours..." : "Générer l'Ordonnance"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
