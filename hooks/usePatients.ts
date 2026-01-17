"use client"

import { useData } from "@/context/DataContext"

export const usePatients = () => {
  const { patients, loading, refreshPatients } = useData()

  return { patients, loading, refreshPatients }
}