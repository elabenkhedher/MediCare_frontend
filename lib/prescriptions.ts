import { authFetch } from "./api";

export interface PrescriptionItem {
  id: number;
  medication: number;
  medication_name?: string;
  dosage: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: number;
  patient: number;
  patient_name?: string;
  doctor: number;
  consultation: number;
  created_at: string;
  doctor_signature: boolean;
  doctor_stamp: boolean;
  is_finalized: boolean;
  items: PrescriptionItem[];
}

export interface Medication {
  id: number;
  name: string;
  form: string;
  standard_dosage: string;
  description: string;
  is_active: boolean;
}

// Legacy interface for patient ordonnances page
export interface Ordonnance {
  id: number;
  date_prescription: string;
  medicaments: string;
  instructions?: string;
  patient: number;
  doctor: number;
  consultation: number;
}

// Legacy API object for backward compatibility
export const prescriptionsApi = {
  getByPatient: async (patientId: number) => {
    const response = await getPrescriptionsByPatient(patientId);
    return { data: response };
  },
  getById: async (id: number) => getPrescriptionById(id),
  create: async (data: any) => createPrescription(data),
  update: async (id: number, data: any) => updatePrescription(id, data),
  delete: async (id: number) => deletePrescription(id),
};

// Use relative URLs with proxy
export async function getPrescriptions() {
  const res = await authFetch(`/api/ordonnances/`);
  
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur chargement ordonnances: ${res.status} - ${text}`);
  }
  
  return res.json();
}

export async function getPrescriptionById(id: number) {
  const res = await authFetch(`/api/ordonnances/${id}/`);
  
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur chargement ordonnance: ${res.status} - ${text}`);
  }
  
  return res.json();
}

export async function getPrescriptionsByPatient(patientId: number) {
  const res = await authFetch(`/api/ordonnances/patient/${patientId}/`);
  
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur chargement ordonnances: ${res.status} - ${text}`);
  }
  
  return res.json();
}

export async function createPrescription(payload: any) {
  const res = await authFetch(`/api/ordonnances/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function updatePrescription(id: number, payload: any) {
  const res = await authFetch(`/api/ordonnances/${id}/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deletePrescription(id: number) {
  const res = await authFetch(`/api/ordonnances/${id}/`, {
    method: "DELETE",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur suppression ordonnance: ${res.status} - ${text}`);
  }
  return true;
}

export async function getMedications() {
  const res = await authFetch(`/api/medications/`);
  
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur chargement médicaments: ${res.status} - ${text}`);
  }
  
  return res.json();
}

export async function createMedication(data: { name: string; form: string; standard_dosage: string; description?: string }) {
  const res = await authFetch(`/api/medications/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur création médicament: ${res.status} - ${text}`);
  }
  
  return res.json();
}
