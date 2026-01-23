"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Bell, ArrowLeft, Save, Loader2, Sparkles, Send } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { notificationService, ReminderConfig } from "@/services/notification.service"

export default function ReminderSettingsPage() {
    const { toast } = useToast()
    const [config, setConfig] = useState<ReminderConfig | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        fetchConfig()
    }, [])

    const fetchConfig = async () => {
        try {
            setLoading(true)
            const data = await notificationService.getReminderConfig()
            setConfig(data)
        } catch (error) {
            console.error('Failed to fetch reminder config:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!config) return
        try {
            setSaving(true)
            await notificationService.updateReminderConfig(config)
            toast({
                title: "Configuration enregistrée",
                description: "Les paramètres des rappels ont été mis à jour."
            })
        } catch (error) {
            console.error('Failed to save reminder config:', error)
            toast({
                variant: "destructive",
                title: "Erreur",
                description: "Impossible d'enregistrer la configuration."
            })
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (!config) return <div>Erreur de chargement</div>

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
                <Button variant="ghost" onClick={() => window.history.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour
                </Button>
            </div>

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Bell className="h-8 w-8 text-primary" />
                        Rappels Automatiques
                    </h1>
                    <p className="text-muted-foreground mt-2">
                        Configurez les messages envoyés automatiquement aux patients avant leurs rendez-vous.
                    </p>
                </div>
                <Button onClick={handleSave} disabled={saving}>
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Enregistrer
                </Button>
            </div>

            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>État du Système</CardTitle>
                        <CardDescription>Activez ou désactivez l'envoi global des rappels.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label>Activer les rappels</Label>
                            <p className="text-sm text-muted-foreground">
                                Si activé, le système enverra des notifications selon les critères définis.
                            </p>
                        </div>
                        <Switch
                            checked={config.is_enabled}
                            onCheckedChange={(v) => setConfig({ ...config, is_enabled: v })}
                        />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Délai et Canaux</CardTitle>
                        <CardDescription>Quand et comment envoyer les notifications.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label>Délai avant le rendez-vous (en heures)</Label>
                            <div className="flex items-center gap-4">
                                <Input
                                    type="number"
                                    value={config.lead_time_hours}
                                    onChange={(e) => setConfig({ ...config, lead_time_hours: parseInt(e.target.value) || 0 })}
                                    className="w-32"
                                />
                                <span className="text-sm text-muted-foreground">heures</span>
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t">
                            <Label>Canaux de notification</Label>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="flex items-center justify-between p-3 border rounded-lg">
                                    <span className="text-sm font-medium">Email</span>
                                    <Switch
                                        checked={config.send_email}
                                        onCheckedChange={(v) => setConfig({ ...config, send_email: v })}
                                    />
                                </div>
                                <div className="flex items-center justify-between p-3 border rounded-lg">
                                    <span className="text-sm font-medium">SMS</span>
                                    <Switch
                                        checked={config.send_sms}
                                        onCheckedChange={(v) => setConfig({ ...config, send_sms: v })}
                                    />
                                </div>
                                <div className="flex items-center justify-between p-3 border rounded-lg">
                                    <span className="text-sm font-medium">Push App (FCM)</span>
                                    <Switch
                                        checked={config.send_fcm}
                                        onCheckedChange={(v) => setConfig({ ...config, send_fcm: v })}
                                    />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-amber-500" />
                            Modèle de Message
                        </CardTitle>
                        <CardDescription>Personnalisez le contenu du rappel.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Textarea
                            value={config.message_template}
                            onChange={(e) => setConfig({ ...config, message_template: e.target.value })}
                            className="min-h-[120px] font-medium"
                        />
                        <div className="bg-muted p-3 rounded-lg flex flex-wrap gap-2 items-center">
                            <span className="text-xs font-bold uppercase text-muted-foreground mr-2">Variables:</span>
                            <code className="text-[10px] bg-background px-1 py-0.5 rounded cursor-help" title="Nom complet du patient">{"{patient_name}"}</code>
                            <code className="text-[10px] bg-background px-1 py-0.5 rounded cursor-help" title="Date du rendez-vous">{"{date}"}</code>
                            <code className="text-[10px] bg-background px-1 py-0.5 rounded cursor-help" title="Heure du rendez-vous">{"{time}"}</code>
                            <code className="text-[10px] bg-background px-1 py-0.5 rounded cursor-help" title="Nom complet du médecin">{"{doctor_name}"}</code>
                        </div>

                        <div className="pt-4 border-t">
                            <Label className="text-sm">Aperçu du message</Label>
                            <div className="mt-2 p-4 bg-primary/5 border border-primary/10 rounded-xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                    <Send className="h-12 w-12 -rotate-12" />
                                </div>
                                <p className="text-sm leading-relaxed italic text-primary/80">
                                    {config.message_template
                                        .replace("{patient_name}", "Jean Dupont")
                                        .replace("{date}", "25/01/2026")
                                        .replace("{time}", "14:30")
                                        .replace("{doctor_name}", "Mamadou Traoré")}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
