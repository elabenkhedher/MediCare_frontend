"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { medicationService } from "@/services/medication.service"
import { Medication } from "@/types"
import { Plus, Trash2, Edit2 } from "lucide-react"

export function MedicationManager() {
    const [medications, setMedications] = useState<Medication[]>([])
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [currentMed, setCurrentMed] = useState<Partial<Medication>>({
        name: "",
        strength: "",
        form: "",
        default_frequency: "",
        default_duration: "",
        instructions: ""
    })

    useEffect(() => {
        loadMedications()
    }, [])

    const loadMedications = async () => {
        try {
            setLoading(true)
            const data = await medicationService.getAll()
            // Handle both array and paginated response
            const meds = Array.isArray(data) ? data : (data as any).results || []
            setMedications(meds)
        } catch (error) {
            console.error("Failed to load medications", error)
            setMedications([])
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (isEditing && currentMed.id) {
                await medicationService.update(currentMed.id, currentMed)
            } else {
                await medicationService.create(currentMed as Medication)
            }
            loadMedications()
            resetForm()
        } catch (error) {
            console.error("Failed to save medication", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer ce médicament ?")) return
        try {
            await medicationService.delete(id)
            loadMedications()
        } catch (error) {
            console.error("Failed to delete medication", error)
        }
    }

    const handleEdit = (med: Medication) => {
        setCurrentMed(med)
        setIsEditing(true)
    }

    const resetForm = () => {
        setCurrentMed({
            name: "",
            strength: "",
            form: "",
            default_frequency: "",
            default_duration: "",
            instructions: ""
        })
        setIsEditing(false)
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1">
                <CardHeader>
                    <CardTitle>{isEditing ? "Modifier Médicament" : "Ajouter Médicament"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label>Nom</Label>
                            <Input
                                value={currentMed.name}
                                onChange={e => setCurrentMed({ ...currentMed, name: e.target.value })}
                                placeholder="ex: Paracétamol"
                                required
                            />
                        </div>
                        <div>
                            <Label>Dosage / Force</Label>
                            <Input
                                value={currentMed.strength}
                                onChange={e => setCurrentMed({ ...currentMed, strength: e.target.value })}
                                placeholder="ex: 1g"
                            />
                        </div>
                        <div>
                            <Label>Forme</Label>
                            <Input
                                value={currentMed.form}
                                onChange={e => setCurrentMed({ ...currentMed, form: e.target.value })}
                                placeholder="ex: Comprimé"
                            />
                        </div>
                        <div>
                            <Label>Fréquence par défaut</Label>
                            <Input
                                value={currentMed.default_frequency}
                                onChange={e => setCurrentMed({ ...currentMed, default_frequency: e.target.value })}
                                placeholder="ex: 3 fois par jour"
                            />
                        </div>
                        <div>
                            <Label>Durée par défaut</Label>
                            <Input
                                value={currentMed.default_duration}
                                onChange={e => setCurrentMed({ ...currentMed, default_duration: e.target.value })}
                                placeholder="ex: 5 jours"
                            />
                        </div>
                        <div>
                            <Label>Instructions par défaut</Label>
                            <Textarea
                                value={currentMed.instructions}
                                onChange={e => setCurrentMed({ ...currentMed, instructions: e.target.value })}
                                placeholder="ex: Après les repas"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit" className="w-full">Enregistrer</Button>
                            {isEditing && (
                                <Button type="button" variant="outline" onClick={resetForm}>Annuler</Button>
                            )}
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle>Mes Médicaments Fréquents</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nom</TableHead>
                                <TableHead>Dosage</TableHead>
                                <TableHead>Fréquence</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {medications.map((med) => (
                                <TableRow key={med.id}>
                                    <TableCell className="font-medium">{med.name}</TableCell>
                                    <TableCell>{med.strength} {med.form}</TableCell>
                                    <TableCell>{med.default_frequency}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(med)}>
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(med.id!)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {medications.length === 0 && !loading && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                                        Aucun médicament enregistré.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
