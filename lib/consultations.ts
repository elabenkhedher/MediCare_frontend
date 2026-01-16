import { authFetch } from "./api";

// Use relative URLs with proxy
export async function getConsultations() {
  const res = await authFetch(`/api/consultations/`);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur chargement consultations: ${res.status} - ${text}`);
  }

  return res.json();
}

export async function createConsultation(payload: any) {
  const res = await authFetch(`/api/consultations/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteConsultation(id: number) {
  const res = await authFetch(`/api/consultations/${id}/`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const text = await res.text();
    throw new Error(`Erreur suppression consultation: ${res.status} - ${text}`);
  }
  return true;
}

export async function getConsultationsByDate(date: string) {
  const res = await authFetch(`/api/consultations/?date=${date}`);

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur chargement consultations: ${res.status} - ${text}`);
  }

  return res.json();
}
