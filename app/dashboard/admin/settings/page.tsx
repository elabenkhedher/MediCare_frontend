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
      <div key={setting.id} className="flex items-start justify-between py-4 border-b last:border-0">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">
              {setting.description_fr || setting.description || setting.key}
            </Label>
            <Badge variant={ACCESS_LEVEL_BADGE[setting.access_level]?.variant || "outline"} className="text-xs">
              {ACCESS_LEVEL_BADGE[setting.access_level]?.label || setting.access_level}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{setting.key}</p>
        </div>

        <div className="flex items-center gap-2">
          {setting.value_type === 'boolean' && (
            <Switch
              checked={currentValue}
              onCheckedChange={(checked) => handleValueChange(setting, checked)}
              disabled={isSaving}
            />
          )}

          {setting.value_type === 'integer' && (
            <div className="flex items-center gap-2">
              {setting.min_value !== null && setting.max_value !== null ? (
                <div className="flex items-center gap-3 w-48">
                  <Slider
                    value={[currentValue]}
                    min={setting.min_value}
                    max={setting.max_value}
                    step={1}
                    onValueChange={([val]) => handleValueChange(setting, val)}
                    disabled={isSaving}
                    className="flex-1"
                  />
                  <span className="text-sm font-medium w-10 text-right">{currentValue}</span>
                </div>
              ) : (
                <Input
                  type="number"
                  value={currentValue}
                  onChange={(e) => handleValueChange(setting, parseInt(e.target.value) || 0)}
                  disabled={isSaving}
                  className="w-24"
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
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {setting.enum_options.map((option) => (
                  <SelectItem key={option} value={option}>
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
              className="w-48"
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
                <>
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
                    className="font-mono text-xs min-h-[100px]"
                    disabled={isSaving}
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Éditer le JSON brut</p>
                </>
              )}
            </div>
          )}

          {hasChange && (
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => resetSetting(setting)}
                disabled={isSaving}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                onClick={() => saveSetting(setting)}
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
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
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => window.history.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Settings className="h-8 w-8" />
            Paramètres
          </h1>
          <p className="text-muted-foreground mt-2">
            Configurez le fonctionnement de l'application
          </p>
        </div>

        {Object.keys(pendingChanges).length > 0 && (
          <Badge variant="outline" className="flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" />
            {Object.keys(pendingChanges).length} modification(s) non sauvegardée(s)
          </Badge>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="flex flex-wrap gap-1">
          {visibleCategories.map(category => {
            const meta = CATEGORY_META[category] || { label: category, icon: Settings }
            const Icon = meta.icon
            return (
              <TabsTrigger key={category} value={category} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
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
            <TabsContent key={category} value={category}>
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle>{meta.label}</CardTitle>
                      <CardDescription>{meta.description}</CardDescription>
                    </div>
                  </div>
                  {category === 'notifications' && (
                    <Link href="/dashboard/admin/settings/reminders">
                      <Button variant="outline" size="sm">
                        <Bell className="h-4 w-4 mr-2" />
                        Configurer les rappels automatiques
                      </Button>
                    </Link>
                  )}
                </CardHeader>
                <CardContent>
                  {categorySettings.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      Aucun paramètre disponible dans cette catégorie
                    </p>
                  ) : (
                    <div className="divide-y">
                      {categorySettings.map(renderSettingField)}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )
        })}
      </Tabs>

      {userRole === 'admin' && <SettingsAuditLog />}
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
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-500/10">
            <FileText className="h-5 w-5 text-orange-600" />
          </div>
          <div>
            <CardTitle>Historique des modifications</CardTitle>
            <CardDescription>Dernières modifications des paramètres</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            Aucune modification enregistrée
          </p>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start justify-between p-3 rounded-lg bg-muted/50">
                <div className="space-y-1">
                  <p className="font-medium text-sm">{log.setting_key}</p>
                  <p className="text-xs text-muted-foreground">
                    <span className="line-through text-red-500/70">{JSON.stringify(log.old_value)}</span>
                    {' → '}
                    <span className="text-green-600">{JSON.stringify(log.new_value)}</span>
                  </p>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  <p>{log.changed_by}</p>
                  <p>{new Date(log.changed_at).toLocaleString('fr-FR')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}