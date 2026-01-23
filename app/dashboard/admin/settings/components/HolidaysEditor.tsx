"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar as CalendarIcon, Plus, Trash2, ShieldAlert } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface Holiday {
    date: string
    name: string
}

interface HolidaysEditorProps {
    value: Holiday[]
    onChange: (newValue: Holiday[]) => void
    disabled?: boolean
}

export default function HolidaysEditor({ value, onChange, disabled }: HolidaysEditorProps) {
    const [newDate, setNewDate] = useState<Date | undefined>(new Date())
    const [newName, setNewName] = useState("")

    const handleAdd = () => {
        if (!newDate || !newName.trim()) return

        const formattedDate = format(newDate, "yyyy-MM-dd")

        // Check for duplicates
        if (value.some(h => h.date === formattedDate)) {
            return
        }

        const newValue = [...value, { date: formattedDate, name: newName.trim() }]
        // Sort by date
        newValue.sort((a, b) => a.date.localeCompare(b.date))

        onChange(newValue)
        setNewName("")
    }

    const handleRemove = (date: string) => {
        onChange(value.filter(h => h.date !== date))
    }

    return (
        <div className="space-y-6 w-full max-w-2xl">
            <div className="flex flex-col sm:flex-row items-end gap-3 p-4 rounded-xl border bg-muted/20">
                <div className="flex-1 space-y-2 w-full">
                    <Label className="text-xs font-semibold">Nom du jour férié</Label>
                    <Input
                        placeholder="Ex: Fête nationale"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        disabled={disabled}
                        className="h-9"
                    />
                </div>
                <div className="space-y-2 w-full sm:w-auto">
                    <Label className="text-xs font-semibold">Date</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                disabled={disabled}
                                className={cn(
                                    "w-full sm:w-[200px] justify-start text-left font-normal h-9",
                                    !newDate && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {newDate ? format(newDate, "PP", { locale: fr }) : <span>Choisir une date</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={newDate}
                                onSelect={setNewDate}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>
                <Button
                    onClick={handleAdd}
                    disabled={disabled || !newName.trim() || !newDate}
                    className="h-9 w-full sm:w-auto mt-2 sm:mt-0"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter
                </Button>
            </div>

            <div className="grid gap-2">
                {value.length === 0 ? (
                    <div className="text-center py-8 border rounded-lg border-dashed text-muted-foreground text-sm">
                        Aucun jour férié configuré
                    </div>
                ) : (
                    value.map((holiday) => (
                        <div
                            key={holiday.date}
                            className="flex items-center justify-between p-3 rounded-lg border bg-card group hover:border-primary/50 transition-colors"
                        >
                            <div className="flex flex-col">
                                <span className="font-semibold text-sm">{holiday.name}</span>
                                <span className="text-xs text-muted-foreground">
                                    {format(new Date(holiday.date), "EEEE d MMMM yyyy", { locale: fr })}
                                </span>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemove(holiday.date)}
                                disabled={disabled}
                                className="opacity-0 group-hover:opacity-100 text-destructive hover:text-white hover:bg-destructive transition-all"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))
                )}
            </div>

            <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-700 dark:text-yellow-400 flex gap-3 items-start">
                <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">
                    <strong>Information :</strong> Le cabinet sera automatiquement considéré comme fermé lors de la prise de rendez-vous pour ces dates.
                </p>
            </div>
        </div>
    )
}
