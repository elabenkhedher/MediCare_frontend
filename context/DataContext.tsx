import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Patient, Appointment, Consultation, Prescription } from '@/types'
import { patientService } from '@/services/patient.service'
import { appointmentService } from '@/services/appointment.service'
import { consultationService } from '@/services/consultation.service'
import { prescriptionService } from '@/services/prescription.service'

interface DataContextType {
  patients: Patient[]
  appointments: Appointment[]
  consultations: Consultation[]
  prescriptions: Prescription[]
  loading: boolean
  refreshPatients: () => Promise<void>
  refreshAppointments: () => Promise<void>
  refreshConsultations: () => Promise<void>
  refreshPrescriptions: () => Promise<void>
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  const refreshPatients = async () => {
    try {
      const data = await patientService.getPatients()
      setPatients(data)
    } catch (error) {
      console.error('Failed to fetch patients:', error)
    }
  }

  const refreshAppointments = async () => {
    try {
      const data = await appointmentService.getAppointments()
      setAppointments(data)
    } catch (error) {
      console.error('Failed to fetch appointments:', error)
    }
  }

  const refreshConsultations = async () => {
    try {
      const data = await consultationService.getConsultations()
      setConsultations(data)
    } catch (error) {
      console.error('Failed to fetch consultations:', error)
    }
  }

  const refreshPrescriptions = async () => {
    try {
      const data = await prescriptionService.getPrescriptions()
      setPrescriptions(data)
    } catch (error) {
      console.error('Failed to fetch prescriptions:', error)
    }
  }

  useEffect(() => {
    const initializeData = async () => {
      try {
        await Promise.all([
          refreshPatients(),
          refreshAppointments(),
          refreshConsultations(),
          refreshPrescriptions()
        ])
      } catch (error) {
        console.error('Failed to initialize data:', error)
      } finally {
        setLoading(false)
      }
    }

    initializeData()
  }, [])

  return (
    <DataContext.Provider value={{ 
      patients, 
      appointments, 
      consultations, 
      prescriptions, 
      loading, 
      refreshPatients, 
      refreshAppointments, 
      refreshConsultations, 
      refreshPrescriptions 
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}