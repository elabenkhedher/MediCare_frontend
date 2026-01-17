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

export default function ConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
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

    fetchConsultations()
  }, [])

  const handleArchive = async (id: string) => {
    if (!confirm("Voulez-vous vraiment archiver cette consultation ?")) return
    try {
      await consultationService.deleteConsultation(id)
      setConsultations(consultations.filter(c => c.id !== id))
    } catch (err) {
      console.error(err)
      alert("Erreur lors de l'archivage")
    }
  }

  if (loading) return <div>Chargement...</div>
  if (error) return <div className="text-destructive">{error}</div>

  return (
    <ProtectedRoute requiredRoles={["doctor"]}>
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Consultations</h1>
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
      </div>
    </ProtectedRoute>
  )
}
