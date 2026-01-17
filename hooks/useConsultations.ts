"use client"

import { useData } from "@/context/DataContext"

export const useConsultations = () => {
  const { consultations, loading, refreshConsultations } = useData()

  return { consultations, loading, refreshConsultations }
}