"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  Settings,
  Shield,
  Calendar,
  DollarSign,
  Eye,
  Bell,
  Palette,
  FileText,
  Save,
  RotateCcw,
  Loader2,
  AlertTriangle,
  Package,
  ArrowLeft
} from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"
import settingsService, { AppSetting } from "@/services/settings.service"
import OpeningHoursEditor from "./components/OpeningHoursEditor"
import HolidaysEditor from "./components/HolidaysEditor"

// Category metadata for UI
const CATEGORY_META: Record<string, { label: string; icon: any; description: string }> = {
  cabinet: {
    label: "Cabinet",
    icon: Settings,
    description: "Informations et horaires du cabinet"
  },
  scheduling: {
    label: "Planification",
    icon: Calendar,
    description: "Paramètres de gestion des rendez-vous"
  },
  security: {
    label: "Sécurité",
    icon: Shield,
    description: "Paramètres de sécurité et authentification"
  },
  modules: {
    label: "Modules",
    icon: Package,
    description: "Activer ou désactiver les fonctionnalités"
  },
  finance: {
    label: "Finance",
    icon: DollarSign,
    description: "Paramètres financiers et tarification"
  },
  privacy: {
    label: "Confidentialité",
    icon: Eye,
    description: "Gestion de la confidentialité médicale"
  },
  audit: {
    label: "Audit",
    icon: FileText,
    description: "Traçabilité et journalisation"
  },
  notifications: {
    label: "Notifications",
    icon: Bell,
    description: "Paramètres des rappels et alertes"
  },
}

// Access level badges
const ACCESS_LEVEL_BADGE: Record<string, { label: string; variant: "default" | "destructive" | "outline" | "secondary" }> = {
  admin: { label: "Administrateur", variant: "destructive" },
  admin_doctor: { label: "Admin & Médecin", variant: "default" },
  all: { label: "Tous les rôles", variant: "secondary" },
}

export default function SettingsPage() {
  const { user } = useCurrentUser()
  const { toast } = useToast()
  const [settings, setSettings] = useState<AppSetting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<Record<number, boolean>>({})
  const [pendingChanges, setPendingChanges] = useState<Record<number, any>>({})
  const [activeTab, setActiveTab] = useState("cabinet")

  const userRole = user?.role || 'patient'

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setLoading(true)
      const data = await settingsService.getAll()
      setSettings(data)
    } catch (error) {
      console.error('Failed to fetch settings:', error)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger les paramètres"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleValueChange = (setting: AppSetting, newValue: any) => {
    setPendingChanges(prev => ({
      ...prev,
      [setting.id]: newValue
    }))
  }

  const saveSetting = async (setting: AppSetting) => {
    const newValue = pendingChanges[setting.id]
    if (newValue === undefined) return

    try {
      setSaving(prev => ({ ...prev, [setting.id]: true }))
      await settingsService.update(setting.id, newValue)

      setSettings(prev => prev.map(s =>
        s.id === setting.id ? { ...s, value: newValue } : s
      ))

      setPendingChanges(prev => {
        const copy = { ...prev }
        delete copy[setting.id]
        return copy
      })

      toast({
        title: "Paramètre mis à jour",
        description: `${setting.description_fr || setting.key} a été modifié.`
      })
    } catch (error: any) {
      console.error('Failed to save setting:', error)
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.response?.data?.value?.[0] || "Échec de la sauvegarde"
      })
    } finally {
      setSaving(prev => ({ ...prev, [setting.id]: false }))
    }
  }

  const resetSetting = (setting: AppSetting) => {
    setPendingChanges(prev => {
      const copy = { ...prev }
      delete copy[setting.id]
      return copy
    })
  }

  const groupedSettings = settingsService.groupByCategory(settings)

  const getVisibleCategories = () => {
    const categories = Object.keys(groupedSettings)

    if (userRole === 'admin') {
      return categories
    } else if (userRole === 'doctor') {
      return categories.filter(cat =>
        ['cabinet', 'scheduling', 'finance', 'notifications'].includes(cat)
      )
    } else {
      return categories.filter(cat => ['display', 'notifications'].includes(cat))
    }
  }

  const visibleCategories = getVisibleCategories()

  const renderSettingField = (setting: AppSetting) => {
    const currentValue = pendingChanges[setting.id] ?? setting.value
    const hasChange = pendingChanges[setting.id] !== undefined
    const isSaving = saving[setting.id]

    return (
      <div key={setting.id} className="group relative flex flex-col md:flex-row md:items-center justify-between gap-6 py-8 border-b border-border/10 last:border-0 hover:bg-primary/5 transition-colors px-6 -mx-6 rounded-2xl overflow-hidden">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center gap-3">
            <Label className="text-sm font-black text-foreground">
              {setting.description_fr || setting.description || setting.key}
            </Label>
            <Badge className={cn(
              "px-2 h-5 text-[8px] uppercase font-black tracking-widest rounded-lg border-none shadow-sm",
              setting.access_level === 'admin' ? "bg-rose-100 text-rose-700" :
                setting.access_level === 'admin_doctor' ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
            )}>
              {ACCESS_LEVEL_BADGE[setting.access_level]?.label || setting.access_level}
            </Badge>
          </div>
          <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest font-mono italic">{setting.key}</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            {setting.value_type === 'boolean' && (
              <Switch
                checked={currentValue}
                onCheckedChange={(checked) => handleValueChange(setting, checked)}
                disabled={isSaving}
                className="data-[state=checked]:bg-primary shadow-inner"
              />
            )}

            {setting.value_type === 'integer' && (
              <div className="flex items-center gap-4">
                {setting.min_value !== null && setting.max_value !== null ? (
                  <div className="flex items-center gap-4 w-56">
                    <Slider
                      value={[currentValue]}
                      min={setting.min_value}
                      max={setting.max_value}
                      step={1}
                      onValueChange={([val]) => handleValueChange(setting, val)}
                      disabled={isSaving}
                      className="flex-1"
                    />
                    <span className="text-sm font-black tabular-nums text-primary w-12 text-center bg-primary/5 py-1 rounded-lg border border-primary/10">
                      {currentValue}
                    </span>
                  </div>
                ) : (
                  <Input
                    type="number"
                    value={currentValue}
                    onChange={(e) => handleValueChange(setting, parseInt(e.target.value) || 0)}
                    disabled={isSaving}
                    className="w-24 h-11 rounded-xl bg-white/50 border-border/50 font-black tabular-nums text-center"
                  />
                )}
              </div>
            )}

            {setting.value_type === 'enum' && setting.enum_options && (
              <Select
                value={currentValue}
                onValueChange={(val) => handleValueChange(setting, val)}
                disabled={isSaving}
              >
                <SelectTrigger className="w-40 h-11 rounded-xl bg-white/50 border-border/50 font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {setting.enum_options.map((option) => (
                    <SelectItem key={option} value={option} className="rounded-lg">
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {setting.value_type === 'string' && (
              <Input
                value={currentValue}
                onChange={(e) => handleValueChange(setting, e.target.value)}
                disabled={isSaving}
                className="w-56 h-11 rounded-xl bg-white/50 border-border/50 font-medium"
              />
            )}

            {setting.value_type === 'json' && (
              <div className="w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl">
                {setting.key === 'CABINET_OPENING_HOURS' ? (
                  <OpeningHoursEditor
                    value={currentValue}
                    onChange={(val) => handleValueChange(setting, val)}
                    disabled={isSaving}
                  />
                ) : setting.key === 'CABINET_HOLIDAYS' ? (
                  <HolidaysEditor
                    value={currentValue}
                    onChange={(val) => handleValueChange(setting, val)}
                    disabled={isSaving}
                  />
                ) : (
                  <div className="space-y-2">
                    <Textarea
                      value={typeof currentValue === 'object' ? JSON.stringify(currentValue, null, 2) : currentValue}
                      onChange={(e) => {
                        try {
                          const val = JSON.parse(e.target.value);
                          handleValueChange(setting, val);
                        } catch (err) {
                          handleValueChange(setting, e.target.value)
                        }
                      }}
                      className="font-mono text-[10px] min-h-[120px] rounded-2xl bg-white/50 border-border/50 p-4 focus:bg-white transition-all shadow-inner"
                      disabled={isSaving}
                    />
                    <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 ml-2 italic">Format JSON attendu</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {hasChange && (
            <div className="flex items-center gap-2 animate-in slide-in-from-right-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => resetSetting(setting)}
                disabled={isSaving}
                className="h-11 w-11 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all"
              >
                <RotateCcw className="h-5 w-5" />
              </Button>
              <Button
                size="icon"
                onClick={() => saveSetting(setting)}
                disabled={isSaving}
                className="h-11 w-11 rounded-xl shadow-lg transition-all active:scale-90"
              >
                {isSaving ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Save className="h-5 w-5" />
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-10 pb-16">
      {/* Header section with back button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 animate-in">
        <div className="flex items-center gap-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.history.back()}
            className="h-12 w-12 rounded-2xl hover:bg-primary/10 transition-all active:scale-90"
          >
            <ArrowLeft className="h-7 w-7" />
          </Button>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
              Configuration <span className="text-primary">Système</span>
            </h1>
            <p className="text-muted-foreground font-medium italic mt-1">Personnalisez MediCareHub selon vos besoins opérationnels.</p>
          </div>
        </div>

        {Object.keys(pendingChanges).length > 0 && (
          <Badge className="bg-amber-100 text-amber-700 border-none font-bold h-10 px-4 rounded-xl gap-2 shadow-lg shadow-amber-100 animate-pulse">
            <AlertTriangle className="h-4 w-4" />
            {Object.keys(pendingChanges).length} Changements en attente
          </Badge>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-10 animate-in delay-200">
        <TabsList className="flex flex-wrap h-auto p-2 bg-white/30 backdrop-blur-xl border border-white/50 rounded-3xl gap-2 shadow-xl shadow-black/5">
          {visibleCategories.map(category => {
            const meta = CATEGORY_META[category] || { label: category, icon: Settings }
            const Icon = meta.icon
            return (
              <TabsTrigger
                key={category}
                value={category}
                className="flex-1 min-w-[120px] py-3.5 px-6 rounded-2xl font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all"
              >
                <Icon className="mr-2 h-4 w-4" />
                {meta.label}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {visibleCategories.map(category => {
          const meta = CATEGORY_META[category] || { label: category, icon: Settings, description: '' }
          const Icon = meta.icon
          const categorySettings = groupedSettings[category] || []

          return (
            <TabsContent key={category} value={category} className="animate-in slide-in-from-bottom-5">
              <Card className="glass border-none shadow-2xl overflow-hidden rounded-[2.5rem]">
                <CardHeader className="pb-8 border-b border-border/10 bg-gradient-to-br from-primary/5 to-transparent p-10">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                      <div className="h-16 w-16 rounded-2xl bg-white shadow-xl shadow-primary/5 flex items-center justify-center text-primary">
                        <Icon className="h-8 w-8" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl font-black text-foreground">{meta.label}</CardTitle>
                        <CardDescription className="font-medium italic text-muted-foreground/80">{meta.description}</CardDescription>
                      </div>
                    </div>
                    {category === 'notifications' && (
                      <Link href="/dashboard/admin/settings/reminders">
                        <Button className="h-12 px-6 rounded-xl font-bold gap-3 shadow-xl transition-all hover:scale-105 active:scale-95">
                          <Bell className="h-5 w-5" />
                          Rappels Automatiques
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-10">
                  {categorySettings.length === 0 ? (
                    <div className="py-20 text-center text-muted-foreground italic border-2 border-dashed border-border/50 rounded-3xl">
                      <Settings className="h-12 w-12 mx-auto mb-4 opacity-5" />
                      <p>Aucun réglage spécifique pour cette section.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {categorySettings.map(renderSettingField)}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )
        })}
      </Tabs>

      {userRole === 'admin' && <div className="animate-in delay-500"><SettingsAuditLog /></div>}
    </div>
  )
}

function SettingsAuditLog() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLogs()
  }, [])

  const fetchLogs = async () => {
    try {
      const data = await settingsService.getAuditLog()
      setLogs(data.slice(0, 10))
    } catch (error) {
      console.error('Failed to fetch audit log:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return null

  
  return (
    <Card className="glass border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
      <CardHeader className="p-10 pb-6">
        <div className="flex items-center gap-5">
          <div className="h-14 w-14 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600">
            <FileText className="h-7 w-7" />
          </div>
          <div>
            <CardTitle className="text-xl font-black">Historique des modifications</CardTitle>
            <CardDescription className="font-medium italic">Traces récentes des changements de configuration.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-10 pt-0">
        {logs.length === 0 ? (
          <div className="py-10 text-center text-muted-foreground italic border border-dashed rounded-2xl">
            Aucun historique détecté.
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start justify-between p-5 rounded-2xl bg-white/40 border border-border/50 hover:bg-white transition-all shadow-sm group">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-black text-primary text-xs tracking-widest uppercase">{log.setting_key}</p>
                    <div className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                    <p className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">{log.changed_by}</p>
                  </div>
                  <div className="text-[11px] font-medium flex flex-col gap-1">
                    <span className="text-rose-500/70 border-l-2 border-rose-100 pl-2">Ancien: {JSON.stringify(log.old_value)}</span>
                    <span className="text-emerald-600 border-l-2 border-emerald-100 pl-2">Nouveau: {JSON.stringify(log.new_value)}</span>
                  </div>
                </div>
                <div className="text-right text-[10px] font-black uppercase tracking-tighter text-muted-foreground/40 mt-1">
                  {new Date(log.changed_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
