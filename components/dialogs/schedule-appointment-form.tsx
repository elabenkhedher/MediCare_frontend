"use client"

import type React from "react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import Cookies from "js-cookie"
import axios, { AxiosError } from "axios"

interface Doctor {
  id: string
  name: string
  specialty: string
}

interface Patient {
  id: string
  name: string
}

interface ScheduleAppointmentFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  doctors: Doctor[]
  patients: Patient[]
  onAddPatient?: () => void
}

export function ScheduleAppointmentForm({ open, onOpenChange, doctors, patients, onAddPatient }: ScheduleAppointmentFormProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    patientName: "",
    patientId: "",
    doctor: "",
    date: "",
    time: "",
    reason: "",
  })

  // Fonction pour mettre à jour le form
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Fonction pour ajouter des minutes en toute sécurité
  const addMinutes = (time: string, minutes: number) => {
    const [h, m] = time.split(":").map(Number)
    let totalMinutes = h * 60 + m + minutes
    const newH = Math.floor(totalMinutes / 60) % 24
    const newM = totalMinutes % 60
    return `${String(newH).padStart(2, "0")}:${String(newM).padStart(2, "0")}`
  }

  // Fonction pour gérer le submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // 1️⃣ Validation basique
    if (!formData.patientName || !formData.doctor || !formData.date || !formData.time) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    // 2️⃣ Vérification token
    const token = Cookies.get("access_token")
    if (!token) {
      toast({
        title: "Authentication Required",
        description: "Please login to schedule appointments.",
        variant: "destructive",
      })
      return
    }

    // 3️⃣ Trouver le docteur
    const selectedDoctor = doctors.find(doc => doc.name === formData.doctor)
    if (!selectedDoctor) {
      toast({
        title: "Error",
        description: "Selected doctor not found",
        variant: "destructive",
      })
      return
    }

    // 4️⃣ Trouver le patient
    const patientInput = formData.patientName.trim().toLowerCase()
    const selectedPatient = patients.find(p => p.name.toLowerCase() === patientInput)
    if (!selectedPatient) {
      toast({
        title: "Error",
        description: "Please select a valid patient from the list",
        variant: "destructive",
      })
      return
    }

    // 5️⃣ Préparer les données pour le backend
    const appointmentData = {
      patient: selectedPatient.id,
      doctor: selectedDoctor.id,
      date: formData.date,
      start_time: formData.time,
      end_time: addMinutes(formData.time, 30),
      reason: formData.reason,
    }

    console.log("Submitting appointment:", appointmentData)

    try {
      const response = await axios.post(
        "http://localhost:8000/api/appointments/",
        appointmentData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      )

      toast({
        title: "Success",
        description: `Appointment scheduled for ${selectedPatient.name} with ${selectedDoctor.name}`,
      })

      // Reset form
      setFormData({
        patientName: "",
        patientId: "",
        doctor: "",
        date: "",
        time: "",
        reason: "",
      })

      onOpenChange(false)
    } catch (err) {
      const error = err as AxiosError<any>
      console.error("Error scheduling appointment:", error)

      if (error.response) {
        console.error("Response data:", error.response.data)
        console.error("Response status:", error.response.status)

        toast({
          title: "Error",
          description:
            error.response.data?.detail ||
            "Failed to schedule appointment. Please try again.",
          variant: "destructive",
        })
        return
      }

      toast({
        title: "Network Error",
        description: "Server unreachable or network issue.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle>Schedule Appointment</DialogTitle>
          <DialogDescription>Book an appointment for a patient</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            list="patients-list"
            placeholder="Patient *"
            name="patientName"
            value={formData.patientName}
            onChange={(e) => {
              const selected = patients.find(p => p.name === e.target.value)
              if (selected) {
                setFormData(prev => ({
                  ...prev,
                  patientName: e.target.value,
                  patientId: selected.id
                }))
              } else {
                setFormData(prev => ({
                  ...prev,
                  patientName: e.target.value,
                  patientId: ""
                }))
              }
            }}
            className="bg-input border-border"
          />

          <datalist id="patients-list">
            {patients.map((p) => (
              <option key={p.id} value={p.name} />
            ))}
          </datalist>

          {onAddPatient && (
            <Button
              type="button"
              onClick={onAddPatient}
              variant="outline"
              className="w-full border-border bg-transparent"
            >
              + Add New Patient
            </Button>
          )}

          <select
            name="doctor"
            value={formData.doctor}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
          >
            <option value="">Select Doctor</option>
            {doctors.map((doc) => (
              <option key={doc.id} value={doc.name}>
                {doc.name} ({doc.specialty})
              </option>
            ))}
          </select>

          <Input
            type="date"
            placeholder="Date *"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="bg-input border-border"
          />

          <Input
            type="time"
            placeholder="Time *"
            name="time"
            value={formData.time}
            onChange={handleChange}
            className="bg-input border-border"
          />

          <textarea
            placeholder="Reason for visit"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-input border border-border rounded text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            rows={3}
          />

          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90 neon-glow">
              Schedule
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 border-border"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
