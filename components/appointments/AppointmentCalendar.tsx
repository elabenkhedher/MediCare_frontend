"use client"

import React, { useState } from "react"
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    isToday,
    parseISO
} from "date-fns"
import { fr } from "date-fns/locale"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User, Clock, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Appointment } from "@/types"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface AppointmentCalendarProps {
    appointments: Appointment[]
    onSelectAppointment?: (id: string) => void
}

export function AppointmentCalendar({ appointments, onSelectAppointment }: AppointmentCalendarProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date())

    // Filter only confirmed appointments (as per user request)
    const confirmedAppointments = appointments.filter(apt => apt.status === 'confirmed')

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, -1)) // subMonths(d, 1) or addMonths(d, -1)
    const prevMonthAction = () => setCurrentMonth(subMonths(currentMonth, 1))

    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }) // Monday start
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 })

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate,
    })

    const getAppointmentsForDay = (day: Date) => {
        return confirmedAppointments.filter(apt => isSameDay(parseISO(apt.date), day))
    }

    const dayNames = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

    return (
        <TooltipProvider>
            <div className="flex flex-col space-y-6">
                {/* Calendar Header */}
                <div className="flex items-center justify-between bg-card p-6 rounded-[2rem] shadow-xl shadow-primary/5 border border-border/10">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                            <CalendarIcon className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black capitalize text-foreground">
                                {format(currentMonth, "MMMM yyyy", { locale: fr })}
                            </h2>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest opacity-60">
                                {confirmedAppointments.length} RDV confirmés au total
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 bg-muted/30 p-1.5 rounded-2xl border border-border/50">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 rounded-xl hover:bg-background transition-all"
                            onClick={prevMonthAction}
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="px-4 h-10 rounded-xl font-bold bg-background border-border/50 transition-all hover:scale-105 active:scale-95"
                            onClick={() => setCurrentMonth(new Date())}
                        >
                            Aujourd'hui
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 rounded-xl hover:bg-background transition-all"
                            onClick={nextMonth}
                        >
                            <ChevronRight className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                {/* Calendar Grid */}
                <div className="glass border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
                    <div className="grid grid-cols-7 bg-muted/50 border-b border-border/10">
                        {dayNames.map((day) => (
                            <div key={day} className="py-4 text-center">
                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/70">
                                    {day}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 grid-rows-5 auto-rows-fr min-h-[600px]">
                        {calendarDays.map((day, idx) => {
                            const dayAppointments = getAppointmentsForDay(day)
                            const isSelectedMonth = isSameMonth(day, monthStart)
                            const isTodayDay = isToday(day)

                            return (
                                <div
                                    key={day.toString()}
                                    className={cn(
                                        "relative p-4 border-r border-b border-border/5 transition-all group min-h-[120px]",
                                        !isSelectedMonth && "bg-muted/20 opacity-30",
                                        idx % 7 === 6 && "border-r-0"
                                    )}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span
                                            className={cn(
                                                "flex h-8 w-8 items-center justify-center rounded-xl text-sm font-black transition-all",
                                                isTodayDay
                                                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                                                    : "text-muted-foreground group-hover:text-foreground"
                                            )}
                                        >
                                            {format(day, "d")}
                                        </span>
                                        {dayAppointments.length > 0 && (
                                            <Badge className="bg-emerald-500/10 text-emerald-600 border-none font-black text-[9px] h-5 px-1.5 rounded-lg">
                                                {dayAppointments.length} RDV
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        {dayAppointments.slice(0, 3).map((apt) => (
                                            <Tooltip key={apt.id}>
                                                <TooltipTrigger asChild>
                                                    <div
                                                        onClick={() => onSelectAppointment?.(apt.id)}
                                                        className="p-2 rounded-xl bg-background border border-border/50 shadow-sm hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group/item"
                                                    >
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                            <p className="text-[10px] font-black truncate max-w-[80px] group-hover/item:text-primary transition-colors">
                                                                {apt.patient_name}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-1 opacity-60">
                                                            <Clock className="h-2.5 w-2.5" />
                                                            <span className="text-[9px] font-bold tabular-nums">
                                                                {apt.start_time.substring(0, 5)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </TooltipTrigger>
                                                <TooltipContent className="p-4 rounded-2xl border-none shadow-2xl bg-card">
                                                    <div className="space-y-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                                                <User className="h-4 w-4" />
                                                            </div>
                                                            <p className="font-black text-sm">{apt.patient_name}</p>
                                                        </div>
                                                        <div className="space-y-1 ml-11">
                                                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Détails de la session</p>
                                                            <div className="flex items-center gap-2 text-xs font-bold text-foreground/80">
                                                                <Clock className="h-3 w-3 text-primary" />
                                                                {apt.start_time} - {apt.end_time || '10:30'}
                                                            </div>
                                                            {apt.doctor_name && (
                                                                <p className="text-xs font-bold text-foreground/80 flex items-center gap-2">
                                                                    <Info className="h-3 w-3 text-primary" />
                                                                    Dr. {apt.doctor_name}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TooltipContent>
                                            </Tooltip>
                                        ))}
                                        {dayAppointments.length > 3 && (
                                            <p className="text-[9px] font-black text-center text-muted-foreground/60 py-1 uppercase tracking-widest">
                                                + {dayAppointments.length - 3} autres
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </TooltipProvider>
    )
}
