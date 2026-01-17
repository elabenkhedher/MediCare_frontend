"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { appointmentService } from "@/services/appointment.service"

interface AppointmentFormProps {
  patientId?: string
  doctorId?: string
  onSuccess?: () => void
}

export function AppointmentForm({ patientId, doctorId, onSuccess }: AppointmentFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    date: "",
    start_time: "",
    reason: "",
    notes: "",
    status: "pending",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    try {
      setLoading(true)

      // Calculate end time (30 mins duration)
      let calculatedEndTime = ""
      if (formData.start_time) {
        const [hours, minutes] = formData.start_time.split(':').map(Number)
        const d = new Date()
        d.setHours(hours, minutes + 30)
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
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="text-sm text-destructive">{error}</div>}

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
