"use client"

import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { consultationService } from "@/services/consultation.service"
import type { Consultation } from "@/types"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { Button } from "@/components/ui/button"
import { Archive, Search, Plus } from "lucide-react"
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

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <p className="font-bold text-primary animate-pulse">Chargement des dossiers médicaux...</p>
      </div>
    </div>
  )

  return (
    <ProtectedRoute requiredRoles={["doctor"]}>
      <div className="space-y-10 pb-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
              Historique des <span className="text-primary">Consultations</span>
            </h1>
            <p className="text-muted-foreground font-medium italic mt-1">Suivi clinique détaillé et archives médicales du cabinet.</p>
          </div>
          <Button
            onClick={() => setShowNewDialog(true)}
            className="h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-3 font-black text-sm uppercase tracking-widest"
          >
            <Plus className="h-5 w-5" />
            Nouvelle Consultation
            <Kbd className="bg-white/20 border-none text-[10px]">C</Kbd>
          </Button>
        </div>

        <Card className="glass border-none shadow-2xl animate-in delay-200 overflow-hidden rounded-[2.5rem]">
          <CardHeader className="pb-6 border-b border-border/10 bg-gradient-to-br from-primary/5 to-transparent p-10">
            <CardTitle className="flex items-center gap-4 text-2xl font-black text-foreground">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                <Search className="h-6 w-6" />
              </div>
              Consultations Récentes
              <Badge className="bg-primary/10 text-primary border-none font-bold ml-2 h-6 rounded-lg px-2 text-[10px] uppercase tracking-widest">
                {consultations.length} Dossiers
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent border-border/50">
                    <TableHead className="pl-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Date d'Examen</TableHead>
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Identité Patient</TableHead>
                    <TableHead className="text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Diagnostic & Protocole</TableHead>
                    <TableHead className="text-right pr-10 text-[10px] uppercase font-black tracking-widest text-muted-foreground/70">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {consultations.length > 0 ? consultations.map((consultation, index) => (
                    <TableRow key={consultation.id} className="group border-border/40 hover:bg-primary/5 transition-all">
                      <TableCell className="pl-10 py-6">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">
                            {new Date(consultation.created_at).toLocaleDateString("fr-FR", { day: '2-digit', month: 'short' })}
                          </span>
                          <span className="font-black text-foreground text-sm tracking-tight italic">
                            {new Date(consultation.created_at).getFullYear()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs shadow-inner">
                            {consultation.patient_name ? consultation.patient_name[0] : 'P'}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-black text-foreground text-sm group-hover:text-primary transition-colors">
                              {consultation.patient_name || consultation.patient}
                            </span>
                            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest italic opacity-70">Dossier #{String(consultation.id).slice(-4)}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1 max-w-sm">
                          <div className="text-sm font-black text-foreground leading-tight">{consultation.diagnosis}</div>
                          <div className="text-[10px] font-bold text-muted-foreground/60 truncate italic">Plan: {consultation.treatment_plan}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-10">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-10 px-4 rounded-xl text-muted-foreground hover:bg-rose-50 hover:text-rose-600 transition-all font-black text-[10px] uppercase tracking-widest"
                          onClick={() => handleArchive(consultation.id)}
                        >
                          <Archive className="h-4 w-4 mr-2" />
                          Archiver
                        </Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-32 text-muted-foreground italic font-medium border-2 border-dashed border-border/20 rounded-b-[2.5rem]">
                        <Archive className="h-16 w-16 mx-auto mb-4 opacity-5" />
                        Aucune consultation répertoriée dans le registre.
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
