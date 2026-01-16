"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

interface Patient {
  id: string
  name: string
}

interface RegisterPatientFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPatientAdded?: () => void
}

export function RegisterPatientForm({ open, onOpenChange, onPatientAdded }: RegisterPatientFormProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    bloodType: "",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
      })
      return
    }
    toast({
      title: "Success",
      description: `Patient ${formData.firstName} ${formData.lastName} registered successfully`,
    })
    setFormData({ firstName: "", lastName: "", email: "", phone: "", dateOfBirth: "", bloodType: "" })
    onOpenChange(false)
    if (onPatientAdded) {
      onPatientAdded()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle>Register New Patient</DialogTitle>
          <DialogDescription>Add a new patient to the system</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              placeholder="First Name *"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className="bg-input border-border"
            />
            <Input
              placeholder="Last Name *"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="bg-input border-border"
            />
          </div>
          <Input
            type="email"
            placeholder="Email *"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <Input
            type="tel"
            placeholder="Phone Number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <Input
            type="date"
            placeholder="Date of Birth"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            className="bg-input border-border"
          />
          <Input
            placeholder="Blood Type (e.g., O+)"
            name="bloodType"
            value={formData.bloodType}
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
