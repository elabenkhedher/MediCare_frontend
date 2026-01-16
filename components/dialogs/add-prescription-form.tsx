"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

interface AddPrescriptionFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddPrescriptionForm({ open, onOpenChange }: AddPrescriptionFormProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    patientName: "",
    medicine: "",
    dosage: "",
    frequency: "",
    duration: "",
    notes: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.patientName || !formData.medicine || !formData.dosage || !formData.frequency) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
      })
      return
    }
    toast({
      title: "Success",
      description: `Prescription for ${formData.medicine} added for ${formData.patientName}`,
    })
    setFormData({ patientName: "", medicine: "", dosage: "", frequency: "", duration: "", notes: "" })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border max-h-96 overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Prescription</DialogTitle>
          <DialogDescription>Create a new prescription for a patient</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Patient Name *"
            name="patientName"
            value={formData.patientName}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <Input
            placeholder="Medicine Name *"
            name="medicine"
            value={formData.medicine}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <Input
            placeholder="Dosage (e.g., 10mg) *"
            name="dosage"
            value={formData.dosage}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <select
            name="frequency"
            value={formData.frequency}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
          >
            <option value="">Select Frequency *</option>
            <option value="Once daily">Once daily</option>
            <option value="Twice daily">Twice daily</option>
            <option value="Three times daily">Three times daily</option>
            <option value="As needed">As needed</option>
          </select>
          <Input
            placeholder="Duration (e.g., 30 days)"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <textarea
            placeholder="Additional notes (optional)"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-input border border-border rounded text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            rows={3}
          />
          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90 neon-glow">
              Add Prescription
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
