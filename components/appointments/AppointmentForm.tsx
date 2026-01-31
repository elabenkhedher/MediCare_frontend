"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { appointmentService } from "@/services/appointment.service"
import { SmartSlotSuggestions } from "./SmartSlotSuggestions"

interface AppointmentFormProps {
  patientId?: string
  doctorId?: string
  onSuccess?: () => void
}

export function AppointmentForm({ patientId, doctorId, onSuccess }: AppointmentFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<{
    date: string
    start_time: string
    reason: string
    notes: string
    status: "pending" | "confirmed" | "completed" | "cancelled"
    appointment_type: "normal" | "urgent" | "follow_up" | "emergency"
  }>({
    date: "",
    start_time: "",
    reason: "",
    notes: "",
    status: "pending",
    appointment_type: "normal",
  })

  const handleSelectSlot = (date: string, startTime: string) => {
    setFormData({
      ...formData,
      date,
      start_time: startTime,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      setLoading(true)

      // Rule: Prevent scheduling in the past
      if (formData.date && formData.start_time) {
        const [ny, nm, nd] = formData.date.split("-").map(Number)
        const [nh, nmin] = formData.start_time.split(":").map(Number)
        const newDateTime = new Date(ny, nm - 1, nd, nh, nmin)
        const now = new Date()

        if (newDateTime <= now) {
          setError("La date et l'heure du rendez-vous doivent être dans le futur")
          return
        }
      }

      // Calculate end time based on type
      let calculatedEndTime = ""
      if (formData.start_time) {
        const [hours, minutes] = formData.start_time.split(':').map(Number)
        const d = new Date()

        // Follow-up = 45 mins, others = 30 mins
        const duration = formData.appointment_type === 'follow_up' ? 45 : 30
        d.setHours(hours, minutes + duration)
        calculatedEndTime = d.toTimeString().slice(0, 5)
      }

      await appointmentService.createAppointment({
        ...formData,
        end_time: calculatedEndTime,
        patient: Number(patientId),
        doctor: Number(doctorId),
        status: "pending" as const,
      })
      setFormData({
        date: "",
        start_time: "",
        reason: "",
        notes: "",
        status: "pending",
        appointment_type: "normal",
      })
      onSuccess?.()
    } catch {
      setError("Erreur lors de la création du rendez-vous")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Créer un Rendez-vous</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6 border-b pb-4">
          {doctorId && (
            <SmartSlotSuggestions
              doctorId={Number(doctorId)}
              priority={formData.appointment_type}
              onSelect={handleSelectSlot}
            />
          )}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="text-sm text-destructive">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="type">Type de Rendez-vous (Priorité)</Label>
              <Select
                value={formData.appointment_type}
                onValueChange={(v) => setFormData({ ...formData, appointment_type: v as any })}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal (30 min)</SelectItem>
                  <SelectItem value="urgent">Urgent (30 min)</SelectItem>
                  <SelectItem value="follow_up">Suivi (45 min)</SelectItem>
                  <SelectItem value="emergency">Urgence (30 min)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="date">Date du Rendez-vous</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    date: e.target.value,
                  })
                }
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="time">Heure du Rendez-vous</Label>
            <Input
              id="time"
              type="time"
              value={formData.start_time}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  start_time: e.target.value,
                })
              }
              required
            />
          </div>

          <div>
            <Label htmlFor="reason">Motif de la visite</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <Button type="submit" disabled={loading}>
            {loading ? "Création..." : "Créer le Rendez-vous"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
