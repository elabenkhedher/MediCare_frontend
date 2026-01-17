"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { prescriptionService } from "@/services/prescription.service"
import type { Prescription } from "@/types"

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        setLoading(true)
        const data = await prescriptionService.getPrescriptions()
        setPrescriptions(data)
      } catch {
        setError("Failed to load prescriptions")
      } finally {
        setLoading(false)
      }
    }

    fetchPrescriptions()
  }, [])

  if (loading) return <div>Chargement...</div>
  if (error) return <div className="text-destructive">{error}</div>

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Ordonnances</h1>
      <Card>
        <CardHeader>
          <CardTitle>Toutes les ordonnances</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Médicaments</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prescriptions.length > 0 ? prescriptions.map((rx) => (
                  <TableRow key={rx.id}>
                    <TableCell>{new Date(rx.created_at).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>{rx.patient_name || rx.patient}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {rx.items?.map((m) => `${m.name} (${m.dosage})`).join(", ") || "Aucun médicament"}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{rx.notes}</TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                      Aucune ordonnance trouvée
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
