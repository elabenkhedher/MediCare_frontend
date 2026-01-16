"use client"

import type React from "react"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"
import Cookies from "js-cookie"

interface AddDoctorFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDoctorAdded?: () => void
}

const specialties = [
  "Cardiologist",
  "Neurologist",
  "Orthopedist",
  "Pediatrician",
  "Dermatologist",
  "General Practitioner",
]

export function AddDoctorForm({ open, onOpenChange, onDoctorAdded }: AddDoctorFormProps) {
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    specialty: "",
    licenseNumber: "",
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Form submitted", formData)
    try {
      const token = Cookies.get("access_token");
      const requestBody = {
        username:
          formData.email ||
          `${formData.firstName.toLowerCase()}_${formData.lastName.toLowerCase()}`,
        email: formData.email,
        password: formData.licenseNumber,
        password2: formData.licenseNumber,
        role: "doctor",
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone: formData.phone,
      };
      
      console.log("Request body:", JSON.stringify(requestBody, null, 2));
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/accounts/signup/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify(requestBody),
        }
      )

      const data = await response.json()
      console.log("Response data:", data)

      if (!response.ok) {
        let errorMessage = "Failed to add doctor"
        if (typeof data === "object") {
          errorMessage = Object.values(data).flat().join(" ")
        } else if (typeof data === "string") {
          errorMessage = data
        }
        throw new Error(errorMessage)
      }

      toast({
        title: "Success",
        description: `Dr. ${formData.firstName} ${formData.lastName} added successfully`,
      })

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        specialty: "",
        licenseNumber: "",
      })

      onOpenChange(false)
      if (onDoctorAdded) onDoctorAdded()
    } catch (error: any) {
      console.error("Error:", error)
      toast({
        title: "Error",
        description: error.message || "Server error",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle>Add New Doctor</DialogTitle>
          <DialogDescription>
            Register a new doctor in the system
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              name="firstName"
              placeholder="First Name *"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
            <Input
              name="lastName"
              placeholder="Last Name"
              value={formData.lastName}
              onChange={handleChange}
            />
          </div>

          <Input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
          />

          <Input
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
          />

          <select
            name="specialty"
            value={formData.specialty}
            onChange={handleChange}
            className="w-full px-3 py-2 bg-input border border-border rounded"
            required
          >
            <option value="">Select Specialty *</option>
            {specialties.map(spec => (
              <option key={spec} value={spec}>
                {spec}
              </option>
            ))}
          </select>

          <Input
            name="licenseNumber"
            placeholder="License Number *"
            value={formData.licenseNumber}
            onChange={handleChange}
            required
          />

          <div className="flex gap-2 pt-4">
            <Button type="submit" className="flex-1">
              Add Doctor
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
