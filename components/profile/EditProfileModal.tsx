"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Patient } from "@/types"
import { authService } from "@/services/auth.service"
import { patientService } from "@/services/patient.service"
import { useToast } from "@/components/ui/use-toast"

interface EditProfileModalProps {
    user: User
    patient?: Patient | null
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
}

export function EditProfileModal({ user, patient, isOpen, onClose, onSuccess }: EditProfileModalProps) {
    const [loading, setLoading] = useState(false)
    const { toast } = useToast()
    const [formData, setFormData] = useState({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: patient?.phone || user.phone || "",
        address: patient?.address || "",
        blood_type: patient?.blood_type || "",
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target
        setFormData((prev) => ({ ...prev, [id]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            // 1. Update User info (always)
            await authService.updateProfile({
                first_name: formData.first_name,
                last_name: formData.last_name,
                email: formData.email,
                phone: formData.phone,
            })

            // 2. Update Patient info if user is a patient
            if (user.role === "patient" && patient) {
                await patientService.updatePatient(patient.id, {
                    phone: formData.phone,
                    address: formData.address,
                    blood_type: formData.blood_type,
                })
            }

            toast({
                title: "Succès",
                description: "Profil mis à jour avec succès",
            })
            onSuccess()
            onClose()
        } catch (error) {
            console.error("Failed to update profile:", error)
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Échec de la mise à jour du profil",
            })
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Modifier le profil</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="first_name">Prénom</Label>
                            <Input
                                id="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="last_name">Nom</Label>
                            <Input
                                id="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">E-mail</Label>
                        <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Téléphone</Label>
                        <Input
                            id="phone"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>

                    {user.role === "patient" && (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="address">Adresse</Label>
                                <Input
                                    id="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="blood_type">Groupe Sanguin</Label>
                                <Input
                                    id="blood_type"
                                    value={formData.blood_type}
                                    onChange={handleChange}
                                />
                            </div>
                        </>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                            Annuler
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Enregistrement..." : "Enregistrer"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
