"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { prescriptionService } from "@/services/prescription.service"
import type { Prescription } from "@/types"

import { PrescriptionDialog } from "@/components/prescriptions/PrescriptionDialog"
import { Plus, Eye, FileDown, Pencil, Pill } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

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
    <div className="space-y-10 pb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
            Gestion des <span className="text-primary">Ordonnances</span>
          </h1>
          <p className="text-muted-foreground font-medium italic mt-2">Suivi et génération des prescriptions médicales sécurisées.</p>
        </div>
        <Button
          onClick={() => setShowNewDialog(true)}
          className="h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-black text-sm uppercase tracking-widest"
        >
          <Plus className="h-5 w-5" />
          Nouvelle Ordonnance
          <Kbd className="ml-2 bg-white/20 border-none text-[10px]">O</Kbd>
        </Button>
      </div>

      <Card className="glass border-none shadow-2xl animate-in delay-200 overflow-hidden rounded-[2.5rem]">
        <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-primary/5 to-transparent p-10">
          <CardTitle className="flex items-center gap-4 text-2xl font-black text-foreground">
            <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Pill className="h-6 w-6" />
            </div>
            Répertoire des Prescriptions
            <Badge className="bg-primary/10 text-primary border-none font-bold ml-2 h-6 rounded-lg px-2 text-[10px] uppercase tracking-widest">
              {prescriptions.length} Actives
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="hover:bg-transparent border-border/50">
                  <TableHead className="pl-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Date d'émission</TableHead>
                  <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Bénéficiaire</TableHead>
                  <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Traitement prescrit</TableHead>
                  <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Observations</TableHead>
                  <TableHead className="text-right pr-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prescriptions.length > 0 ? prescriptions.map((rx) => (
                  <TableRow key={rx.id} className="group border-border/40 hover:bg-primary/5 transition-all">
                    <TableCell className="pl-10 py-6">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-black text-foreground tabular-nums">{new Date(rx.created_at).toLocaleDateString("fr-FR", { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                        <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">Générée à {new Date(rx.created_at).toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-black text-xs">
                          {rx.patient_name ? rx.patient_name.split(' ').map(n => n[0]).join('') : 'P'}
                        </div>
                        <span className="font-bold text-foreground text-sm group-hover:text-primary transition-colors">{rx.patient_name || rx.patient}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {rx.items?.map((m, idx) => (
                          <Badge key={idx} variant="outline" className="bg-white/50 border-primary/10 text-[10px] font-medium py-0 h-5 px-1.5 rounded-md">
                            {m.name || m.medication_name || ""}
                          </Badge>
                        )) || <span className="text-xs italic opacity-50">Aucun médicament</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-[11px] font-medium text-muted-foreground italic truncate max-w-[150px]" title={rx.notes}>
                        {rx.notes || "Sans notes particulières"}
                      </p>
                    </TableCell>
                    <TableCell className="text-right pr-10">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedRx(rx)
                          setShowEditDialog(true)
                        }}
                        className="h-11 w-11 rounded-2xl hover:bg-primary hover:text-white transition-all shadow-xl shadow-transparent hover:shadow-primary/20 active:scale-90"
                      >
                        <Pencil className="h-5 w-5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-32 text-muted-foreground italic font-medium border-2 border-dashed border-border/20 rounded-b-[2.5rem]">
                      <Pill className="h-12 w-12 mx-auto mb-4 opacity-5" />
                      Aucune ordonnance émise pour le moment.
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
