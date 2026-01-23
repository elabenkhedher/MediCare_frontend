"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { consultationService } from "@/services/consultation.service"
import type { Consultation } from "@/types"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { Button } from "@/components/ui/button"
import { Archive, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/ui/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { ConsultationDialog } from "@/components/consultations/ConsultationDialog"
import { Plus } from "lucide-react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Kbd } from "@/components/ui/kbd"

export default function ConsultationsPage() {
  const { user } = useCurrentUser()
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showNewDialog, setShowNewDialog] = useState(false)
  const [consultationToArchive, setConsultationToArchive] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    fetchConsultations()
  }, [])

  const fetchConsultations = async () => {
    try {
      setLoading(true)
      const data = await consultationService.getConsultations()
      setConsultations(data)
    } catch {
      setError("Failed to load consultations")
    } finally {
      setLoading(false)
    }
  }

  const handleArchive = async (id: string) => {
    setConsultationToArchive(id)
  }

  const confirmArchive = async () => {
    if (!consultationToArchive) return
    try {
      await consultationService.deleteConsultation(consultationToArchive)
      setConsultations(consultations.filter(c => c.id !== consultationToArchive))
      toast({
        title: "Succès",
        description: "Consultation archivée avec succès",
      })
    } catch (err) {
      console.error(err)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Erreur lors de l'archivage",
      })
    } finally {
      setConsultationToArchive(null)
    }
  }

  if (loading) return <div>Chargement...</div>
  // if (error) return <div className="text-destructive">{error}</div>

  return (
    <ProtectedRoute requiredRoles={["doctor"]}>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Consultations</h1>
          <Button onClick={() => setShowNewDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nouvelle Consultation
            <Kbd className="ml-2">C</Kbd>
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Consultations Récentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Diagnostic</TableHead>
                    <TableHead>Traitement</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {consultations.length > 0 ? consultations.map((consultation) => (
                    <TableRow key={consultation.id}>
                      <TableCell>{new Date(consultation.created_at).toLocaleDateString("fr-FR")}</TableCell>
                      <TableCell>{consultation.patient_name || consultation.patient}</TableCell>
                      <TableCell>{consultation.diagnosis}</TableCell>
                      <TableCell>{consultation.treatment_plan}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => handleArchive(consultation.id)}
                        >
                          <Archive className="h-4 w-4 mr-1" />
                          Archiver
                        </Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                        Aucune consultation trouvée
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {user && (
          <ConsultationDialog
            open={showNewDialog}
            onOpenChange={setShowNewDialog}
            doctorId={user.id}
            onSuccess={fetchConsultations}
          />
        )}

        <AlertDialog open={!!consultationToArchive} onOpenChange={(open) => !open && setConsultationToArchive(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
              <AlertDialogDescription>
                Voulez-vous vraiment archiver cette consultation ?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction onClick={confirmArchive} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Archiver
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </ProtectedRoute>
  )
}
