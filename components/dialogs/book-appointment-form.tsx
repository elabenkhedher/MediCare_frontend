"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

interface BookAppointmentFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface Doctor {
  id: number
  username: string
  first_name: string
  last_name: string
  role: string
}

export function BookAppointmentForm({ open, onOpenChange }: BookAppointmentFormProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    doctor: "",
    date: "",
    time: "",
    reason: "",
  })
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Fetch doctors from API when component mounts
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/patients/doctors/')
        if (!response.ok) {
          throw new Error('Failed to fetch doctors')
        }
        const data = await response.json()
        setDoctors(data)
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to load doctors",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    if (open) {
      fetchDoctors()
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.doctor || !formData.date || !formData.time) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
      })
      return
    }

    try {
      // Extract doctor ID from the selected doctor
      const selectedDoctor = doctors.find(d => `${d.first_name} ${d.last_name}` === formData.doctor)
      if (!selectedDoctor) {
        throw new Error('Selected doctor not found')
      }

      const response = await fetch('/api/appointments/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          doctor: selectedDoctor.id,
          patient: 1, // Default patient ID for testing
          date: formData.date,
          start_time: formData.time,
          reason: formData.reason,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to book appointment')
      }

      const result = await response.json()
      toast({
        title: "Success",
        description: `Your appointment has been booked for ${formData.date} at ${formData.time}`,
      })
      setFormData({ doctor: "", date: "", time: "", reason: "" })
      onOpenChange(false)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to book appointment",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle>Book New Appointment</DialogTitle>
          <DialogDescription>Select a doctor and preferred date/time</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <select
            name="doctor"
            value={formData.doctor}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            disabled={loading}
          >
            <option value="">Select Doctor *</option>
            {doctors.map((doc) => (
              <option key={doc.id} value={`${doc.first_name} ${doc.last_name}`}>
                Dr. {doc.first_name} {doc.last_name} - {doc.username}
              </option>
            ))}
          </select>
          <Input
            type="date"
            placeholder="Preferred Date *"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <Input
            type="time"
            placeholder="Preferred Time *"
            name="time"
            value={formData.time}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <textarea
            placeholder="Reason for visit (optional)"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-input border border-border rounded text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            rows={3}
          />
          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90 neon-glow">
              Book Appointment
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
