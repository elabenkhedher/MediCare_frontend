"use client"

import { useState } from "react"
import { HealthSummaryCard } from "./health-summary-card"
import { createPatient } from "@/lib/patients"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function AddPatientWithHealthSummary() {
  const [patientId, setPatientId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    blood_type: "",
    email: "",
    phone_number: "",
    address: "",
    gender: ""
  })
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      // Create patient via API
      const newPatient = await createPatient(formData)
      
      // Set the new patient ID to display their health summary
      setPatientId(newPatient.id)
      
      // Close the dialog
      setIsDialogOpen(false)
      
      // Reset form
      setFormData({
        first_name: "",
        last_name: "",
        date_of_birth: "",
        blood_type: "",
        email: "",
        phone_number: "",
        address: "",
        gender: ""
      })
    } catch (error: any) {
      console.error("Error creating patient:", error)
      alert(error.message || "Failed to create patient")
    }
  }

  return (
    <div className="space-y-6">
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground neon-glow">
            Add New Patient
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Register New Patient</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                placeholder="First Name *"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
                className="bg-input border-border"
              />
              <Input
                placeholder="Last Name *"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
                className="bg-input border-border"
              />
            </div>
            <Input
              type="email"
              placeholder="Email *"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="bg-input border-border"
            />
            <Input
              type="tel"
              placeholder="Phone Number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              className="bg-input border-border"
            />
            <Input
              type="date"
              placeholder="Date of Birth"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              className="bg-input border-border"
            />
            <Input
              placeholder="Blood Type (e.g., O+)"
              name="blood_type"
              value={formData.blood_type}
              onChange={handleChange}
              className="bg-input border-border"
            />
            <Input
              placeholder="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="bg-input border-border"
            />
            <Input
              placeholder="Gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className="bg-input border-border"
            />
            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1 bg-primary hover:bg-primary/90 neon-glow">
                Register Patient
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="flex-1 border-border"
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {patientId && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Patient Health Summary</h2>
          <HealthSummaryCard patientId={patientId} />
        </div>
      )}
    </div>
  )
}