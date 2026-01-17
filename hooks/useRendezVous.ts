"use client"

import { useData } from "@/context/DataContext"

export const useRendezVous = () => {
  const { appointments, loading, refreshAppointments } = useData()

  return { appointments, loading, refreshAppointments }
}