import { RendezVous } from "@/types/rendezVous";
import { authFetch } from "./api";

// Use relative URLs with proxy
export async function createRendezVous(data: RendezVous) {
  const res = await authFetch(`/api/rendez-vous/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function deleteRendezVous(id: number) {
  const res = await authFetch(`/api/rendez-vous/${id}/`, {
    method: "DELETE",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Erreur suppression: ${res.status} - ${text}`);
  }

  return true;
}

export async function updateRendezVous(id: number, data: Partial<RendezVous>) {
  const res = await authFetch(`/api/rendez-vous/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const json = await res.json();
  if (!res.ok) throw json;
  return json;
}

export async function getRendezVous() {
  const res = await authFetch(`/api/rendez-vous/`);

  if (!res.ok) {
    const errorText = await res.text();
    console.error("API Error:", res.status, errorText);
    throw new Error(`Erreur chargement des rendez-vous: ${res.status} - ${errorText}`);
  }

  return res.json();
}

export async function getRendezVousByCreator() {
  const res = await authFetch(`/api/rendez-vous/by_creator/`);

  if (!res.ok) {
    const errorText = await res.text();
    console.error("API Error:", res.status, errorText);
    throw new Error(`Erreur chargement des rendez-vous créés: ${res.status} - ${errorText}`);
  }

  return res.json();
}

export async function getRendezVousByDate(date: string) {
  const res = await authFetch(`/api/rendez-vous/?date=${date}`);

  if (!res.ok) {
    const errorText = await res.text();
    console.error("API Error:", res.status, errorText);
    throw new Error(`Erreur chargement des rendez-vous: ${res.status} - ${errorText}`);
  }

  return res.json();
}
