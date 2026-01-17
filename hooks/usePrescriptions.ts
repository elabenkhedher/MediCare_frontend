"use client"

import { useData } from "@/context/DataContext"

export const usePrescriptions = () => {
  const { prescriptions, loading, refreshPrescriptions } = useData()

  return { prescriptions, loading, refreshPrescriptions }
}