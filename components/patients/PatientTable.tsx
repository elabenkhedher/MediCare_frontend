"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { patientService } from "@/services/patient.service"
import type { Patient } from "@/types"
import Link from "next/link"
import { Eye, User } from "lucide-react"

export function PatientTable() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        setLoading(true)
        const data = await patientService.getPatients()
        setPatients(data)
      } catch {
        setError("Erreur lors du chargement des patients")
      } finally {
        setLoading(false)
      }
    }

    fetchPatients()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <p className="font-bold text-primary animate-pulse">Chargement des patients...</p>
      </div>
    </div>
  )
  if (error) return (
    <Card className="border-rose-200 bg-rose-50/50 backdrop-blur-sm">
      <CardContent className="py-6 text-center text-rose-700 font-bold">{error}</CardContent>
    </Card>
  )

  return (
    <Card className="glass border-none shadow-2xl animate-in stagger-2">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-3 text-xl font-bold">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <User className="h-5 w-5" />
          </div>
          Base de Données Patients
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border/50">
                <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground w-[250px]">Patient</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Contact</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Date de Naissance</TableHead>
                <TableHead className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground text-right w-[100px]">Détails</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patients.map((patient, index) => (
                <TableRow key={patient.id} className="group border-border/50 hover:bg-primary/5 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary font-black border border-primary/10 group-hover:scale-110 transition-transform">
                        {patient.first_name[0]}{patient.last_name[0]}
                      </div>
                      <div className="font-bold text-foreground">
                        {patient.first_name} {patient.last_name}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-0.5">
                      <div className="text-sm font-medium">{patient.email}</div>
                      <div className="text-[10px] font-bold text-muted-foreground">{patient.phone}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-semibold text-muted-foreground italic">
                    {new Date(patient.date_of_birth).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/dashboard/patients/${patient.id}`}>
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-primary hover:text-white transition-all shadow-lg hover:shadow-primary/20">
                        <Eye className="h-5 w-5" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {patients.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <User className="h-12 w-12 mx-auto mb-4 opacity-10" />
              <p className="font-bold italic">Aucun patient trouvé dans la base.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
