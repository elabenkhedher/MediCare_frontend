"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { appointmentService } from "@/services/appointment.service"
import type { Appointment } from "@/types"

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true)
        const data = await appointmentService.getAppointments()
        setAppointments(data)
      } catch {
        setError("Erreur lors du chargement des rendez-vous")
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [])

  if (loading) return <div>Chargement...</div>
  if (error) return <div className="text-destructive">{error}</div>

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Rendez-vous</h1>
      <Card>
        <CardHeader>
          <CardTitle>Liste des Rendez-vous</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Médecin</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length > 0 ? appointments.map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell>{new Date(apt.date).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>{apt.start_time}</TableCell>
                    <TableCell>{apt.patient_name || "N/A"}</TableCell>
                    <TableCell>{apt.doctor_name || "N/A"}</TableCell>
                    <TableCell>{apt.reason}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          apt.status === "completed" || apt.status === "confirmed"
                            ? "default"
                            : apt.status === "cancelled"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {apt.status === 'confirmed' ? 'Confirmé' :
                          apt.status === 'pending' ? 'En attente' :
                            apt.status === 'completed' ? 'Terminé' :
                              apt.status === 'cancelled' ? 'Annulé' : apt.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                      Aucun rendez-vous trouvé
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
