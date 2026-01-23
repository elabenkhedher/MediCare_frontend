"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { prescriptionService } from "@/services/prescription.service"
import type { Prescription } from "@/types"

import { PrescriptionDialog } from "@/components/prescriptions/PrescriptionDialog"
import { Plus, Eye, FileDown, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Kbd } from "@/components/ui/kbd"

export default function PrescriptionsPage() {
  const { user } = useCurrentUser()
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showNewDialog, setShowNewDialog] = useState(false)
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null)
  const [showEditDialog, setShowEditDialog] = useState(false)

  useEffect(() => {
    fetchPrescriptions()
  }, [])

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

  if (loading) return <div className="p-8 text-center">Chargement...</div>

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Ordonnances</h1>
        <Button onClick={() => setShowNewDialog(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouvelle Ordonnance
          <Kbd className="ml-2">O</Kbd>
        </Button>
      </div>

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
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prescriptions.length > 0 ? prescriptions.map((rx) => (
                  <TableRow key={rx.id}>
                    <TableCell>{new Date(rx.created_at).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>{rx.patient_name || rx.patient}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {rx.items?.map((m) => `${m.name || m.medication_name || ""} (${m.dosage})`).join(", ") || "Aucun médicament"}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{rx.notes}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedRx(rx)
                          setShowEditDialog(true)
                        }}
                        className="gap-2 border-primary text-primary hover:bg-primary/5 shadow-sm"
                      >
                        <Pencil className="h-4 w-4" />
                        Modifier
                      </Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Aucune ordonnance trouvée
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {user && (
        <PrescriptionDialog
          open={showNewDialog}
          onOpenChange={setShowNewDialog}
          doctorId={user.id}
          onSuccess={fetchPrescriptions}
        />
      )}

      {user && selectedRx && (
        <PrescriptionDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          doctorId={user.id}
          patientId={selectedRx.patient.toString()}
          consultationId={selectedRx.consultation}
          initialData={selectedRx}
          onSuccess={() => {
            fetchPrescriptions()
            setSelectedRx(null)
          }}
        />
      )}
    </div>
  )
}
