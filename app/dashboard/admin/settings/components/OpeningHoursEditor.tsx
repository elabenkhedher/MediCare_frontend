"use client"

import { useState } from "react"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Clock, Moon, Sun } from "lucide-react"

interface DayHours {
    open: string
    close: string
    closed: boolean
}

interface OpeningHours {
    [key: string]: DayHours
}

interface OpeningHoursEditorProps {
    value: OpeningHours
    onChange: (newValue: OpeningHours) => void
    disabled?: boolean
}

const DAYS_FR: Record<string, string> = {
    monday: "Lundi",
    tuesday: "Mardi",
    wednesday: "Mercredi",
    thursday: "Jeudi",
    friday: "Vendredi",
    saturday: "Samedi",
    sunday: "Dimanche",
}

export default function OpeningHoursEditor({ value, onChange, disabled }: OpeningHoursEditorProps) {
    const handleDayChange = (day: string, updates: Partial<DayHours>) => {
        const newValue = {
            ...value,
            [day]: { ...value[day], ...updates },
        }
        onChange(newValue)
    }

    return (
        <div className="space-y-4 w-full max-w-2xl">
            <div className="grid gap-4">
                {Object.entries(DAYS_FR).map(([day, label]) => {
                    const config = value[day] || { open: "08:00", close: "18:00", closed: false }

                    return (
                        <div
                            key={day}
                            className={`flex items-center justify-between p-3 rounded-lg border ${config.closed ? "bg-muted/30 opacity-70" : "bg-card shadow-sm"
                                }`}
                        >
                            <div className="flex items-center gap-4 min-w-[120px]">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                    <span className="text-xs font-bold text-primary">{label.slice(0, 2)}</span>
                                </div>
                                <Label className="font-semibold">{label}</Label>
                            </div>

                            <div className="flex items-center gap-6 flex-1 justify-end">
                                {!config.closed && (
                                    <div className="flex items-center gap-4">
                                        <div className="flex items-center gap-2">
                                            <Sun className="h-3 w-3 text-orange-500" />
                                            <Input
                                                type="time"
                                                value={config.open}
                                                onChange={(e) => handleDayChange(day, { open: e.target.value })}
                                                disabled={disabled}
                                                className="w-28 h-8 px-2"
                                            />
                                        </div>
                                        <span className="text-muted-foreground text-xs">à</span>
                                        <div className="flex items-center gap-2">
                                            <Moon className="h-3 w-3 text-blue-500" />
                                            <Input
                                                type="time"
                                                value={config.close}
                                                onChange={(e) => handleDayChange(day, { close: e.target.value })}
                                                disabled={disabled}
                                                className="w-28 h-8 px-2"
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-2 border-l pl-4">
                                    <Label htmlFor={`${day}-closed`} className="text-xs cursor-pointer">
                                        {config.closed ? "Fermé" : "Ouvert"}
                                    </Label>
                                    <Switch
                                        id={`${day}-closed`}
                                        checked={!config.closed}
                                        onCheckedChange={(checked) => handleDayChange(day, { closed: !checked })}
                                        disabled={disabled}
                                    />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
            <p className="text-[10px] text-muted-foreground italic flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Note: Les horaires s'appliquent sur le fuseau horaire local du cabinet.
            </p>
        </div>
    )
}
