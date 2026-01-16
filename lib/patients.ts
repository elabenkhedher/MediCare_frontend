import Cookies from "js-cookie";
import axios from "axios";

// Use proxy URL through Next.js (relative to /api base)

export async function getPatients() {
  const token = Cookies.get("access_token");
  const res = await axios.get(`/api/patients/`, {
    headers: {
      "Authorization": token ? `Bearer ${token}` : "",
    },
    withCredentials: true,
  });
  return res.data;
}

export async function getPatient(id: number) {
  const token = Cookies.get("access_token");
  if (!token) {
    throw new Error("No access token found");
  }
  
  try {
    const res = await axios.get(`/api/patients/${id}/`, {
      headers: {
        "Authorization": `Bearer ${token}`,
      },
      withCredentials: true,
    });
    return res.data;
  } catch (error: any) {
    console.error("Error fetching patient:", error.response?.data || error.message);
    if (error.response?.status === 404) {
      throw new Error("Patient not found");
    } else if (error.response?.status === 401) {
      throw new Error("Unauthorized. Please login again.");
    }
    throw new Error("Failed to fetch patient data");
  }
}

export async function createPatient(payload: any) {
  const token = Cookies.get("access_token");
  console.log("[createPatient] Token present:", !!token);
  console.log("[createPatient] Payload:", JSON.stringify(payload, null, 2));
  
  try {
    const res = await axios.post(`/api/patients/`, payload, {
      headers: {
        "Authorization": token ? `Bearer ${token}` : "",
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });
    
    console.log("[createPatient] Success! Status:", res.status);
    return res.data;
  } catch (error: any) {
    console.error("[createPatient] Full error:", error);
    console.error("[createPatient] Error message:", error.message);
    console.error("[createPatient] Error config:", error.config);
    console.error("[createPatient] Error response:", error.response);
    
    // Handle network errors
    if (!error.response) {
      if (error.message === 'Network Error') {
        throw new Error(`Erreur de connexion au serveur. Vérifiez que Django est en cours d'exécution.`);
      }
      throw new Error(`Erreur: ${error.message}`);
    }
    
    const msg = error.response?.data?.detail || error.response?.data?.message || error.response?.data?.non_field_errors || JSON.stringify(error.response?.data) || `Erreur création patient: ${error.response?.status}`;
    throw new Error(msg);
  }
}

export async function deletePatient(id: number) {
  const token = Cookies.get("access_token");
  try {
    const res = await axios.delete(`/api/patients/${id}/`, {
      headers: {
        "Authorization": token ? `Bearer ${token}` : "",
      },
      withCredentials: true,
    });
    return true;
  } catch (error: any) {
    if (error.response?.status !== 204) {
      const t = error.response?.data || JSON.stringify(error.response?.data) || `Erreur: ${error.response?.status}`;
      throw new Error(`Erreur suppression patient: ${error.response?.status} - ${t}`);
    }
    return true;
  }
}
