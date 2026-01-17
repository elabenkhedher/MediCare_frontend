"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { consultationService } from "@/services/consultation.service"
import { patientService } from "@/services/patient.service"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useEffect } from "react"
import type { Patient } from "@/types"

interface ConsultationFormProps {
  appointmentId?: string
  patientId?: string
  doctorId: string
  onSuccess?: () => void
}

export function ConsultationForm({ appointmentId, patientId, doctorId, onSuccess }: ConsultationFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState(patientId || "")
  const [formData, setFormData] = useState({
    diagnosis: "",
    treatment_plan: "",
    notes: "",
  })

  useEffect(() => {
    if (!patientId) {
      const fetchPatients = async () => {
        try {
          const data = await patientService.getPatients()
          setPatients(data)
        } catch (err) {
          console.error("Failed to fetch patients", err)
        }
      }
      fetchPatients()
    }
  }, [patientId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      setLoading(true)
      if (!selectedPatientId) {
        throw new Error("Veuillez sélectionner un patient")
      }
      await consultationService.createConsultation({
        ...formData,
        appointment: appointmentId,
        patient: selectedPatientId,
        // doctor is handled by backend from session
      })
      setFormData({ diagnosis: "", treatment_plan: "", notes: "" })
      onSuccess?.()
    } catch {
      setError("Failed to create consultation")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nouvelle Consultation</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="text-sm text-destructive">{error}</div>}

          {!patientId && (
            <div>
              <Label htmlFor="patientSelect">Sélectionner un Patient</Label>
              <Select value={selectedPatientId} onValueChange={setSelectedPatientId}>
                <SelectTrigger id="patientSelect">
                  <SelectValue placeholder="Choisir un patient..." />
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

          <div>
            <Label htmlFor="diagnosis">Diagnostic</Label>
            <Textarea
              id="diagnosis"
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              required
              placeholder="Saisissez le diagnostic..."
            />
          </div>

          <div>
            <Label htmlFor="plan">Plan de Traitement</Label>
            <Textarea
              id="plan"
              value={formData.treatment_plan}
              onChange={(e) => setFormData({ ...formData, treatment_plan: e.target.value })}
              required
              placeholder="Médicaments, examens, repos..."
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes Complémentaires</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Observations supplémentaires..."
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Création en cours..." : "Enregistrer la Consultation"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
