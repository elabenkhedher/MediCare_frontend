export interface User {
  is_online: any
  id: string
  email: string
  first_name: string
  last_name: string
  role: "doctor" | "secretary" | "patient" | "admin"
  phone?: string
  is_in_consultation: boolean
  specialty?: number
  specialty_name?: string
  patient_id?: number
}

export interface Guardian {
  id: number
  user?: number
  first_name: string
  last_name: string
  relationship: string
  phone: string
  email?: string
  address?: string
  created_at?: string
  updated_at?: string
}

export interface EmergencyContact {
  id?: number
  first_name: string
  last_name: string
  full_name?: string
  relationship: "SPOUSE" | "PARENT" | "CHILD" | "SIBLING" | "GRANDPARENT" | "FRIEND" | "NEIGHBOR" | "COLLEAGUE" | "CAREGIVER" | "OTHER"
  relationship_display?: string
  phone: string
  phone_secondary?: string
  email?: string
  address?: string
  priority: number
  is_active: boolean
  is_currently_valid?: boolean
  can_give_consent: boolean
  can_receive_results: boolean
  notify_emergencies: boolean
  notify_appointments: boolean
  notify_billing: boolean
  valid_from?: string
  valid_until?: string
  notes?: string
  created_at?: string
  updated_at?: string
}

export interface Patient {
  id: string
  user_id: string
  first_name: string
  last_name: string
  email: string
  phone: string
  date_of_birth: string
  gender: string
  sex: "M" | "F" | "A"
  blood_type?: string
  address: string
  city: string
  language: string
  origin: string
  insurance_provider: string
  insurance_number: string
  copay_percentage: number
  consent_given: boolean
  consent_date: string | null
  consent_type: 'GENERAL' | 'DATA_SHARING'
  guardian?: number | Partial<Guardian> | null
  guardian_details?: Guardian | null
  emergency_contacts?: any[]
  emergency_contacts_list?: EmergencyContact[]
  postal_code: string
  country: string
  created_at: string
}

export interface DocumentMedical {
  id: number
  document_type: string
  title: string
  file: string
  created_at: string
  description: string
}

export interface MedicalDossier {
  id: number
  antecedents_personnels: string
  antecedents_familiaux: string
  allergies: string
  maladies_chroniques: string
  historique_medical: string
  hospitalisations: string
  chirurgies: string
  intolerances: string
  risques_particuliers: string
  reaction_allergique_grave: boolean
  maladies_actuelles: string
  statut_chronique: boolean
  date_diagnostic: string
  vaccinations: string
  rappels_vaccinaux: string
  taille: number
  poids: number
  imc: number
  tension_arterielle: string
  frequence_cardiaque: number
  temperature: number
  examens_biologiques: string
  examens_radiologiques: string
  resultats_laboratoire: string
  date_dernier_examen: string
  traitements_en_cours: string
  traitements_anterieurs: string
  observance_traitement: string
  notes_medecin: string
  commentaires_specialistes: string
  plan_suivi: string
  date_mise_a_jour: string
  documents: DocumentMedical[]
}

export interface Appointment {
  original_date: any
  reschedule_count: number
  id: string
  patient: number
  doctor: number
  patient_name: string
  patient_phone?: string
  doctor_name?: string
  date: string
  start_time: string
  end_time: string
  status: "pending" | "confirmed" | "completed" | "cancelled" | "missed"
  appointment_type: "normal" | "urgent" | "follow_up" | "emergency"
  reason: string
  notes?: string
  created_at: string
}

export interface Consultation {
  id: string
  appointment: string
  patient: string
  patient_name?: string
  doctor: string
  diagnosis: string
  treatment_plan: string
  notes: string
  created_at: string
}

export interface Medication {
  id?: number
  name: string
  strength?: string
  form?: string
  default_frequency?: string
  default_duration?: string
  instructions?: string
  description?: string
  is_official?: boolean
}

export interface PrescriptionItem {
  id?: number
  medication?: number
  medication_name?: string
  medication_strength?: string
  name: string
  dosage: string
  duration: string
  instructions: string
}

export interface Prescription {
  id: string
  consultation: string
  patient: string
  patient_name?: string
  doctor: string
  doctor_name?: string
  doctor_specialty?: string
  items: PrescriptionItem[]
  notes: string
  is_finalized: boolean
  digital_signature?: string
  pdf_file?: string
  created_at: string
}

export interface AuthResponse {
  access: string
  refresh: string
  role: string
  username: string
  user_id: number
  otp_required: boolean
}

export interface TokenPayload {
  user_id: string
  email: string
  role: string
  exp: number
}

export interface MedicalConsent {
  id: number
  patient: number
  consent_given: boolean
  consent_date: string
  version: string
  ip_address?: string
  user_agent?: string
  created_at: string
  updated_at: string
}
