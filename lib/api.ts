import axios from "axios";
import Cookies from "js-cookie";
import logger from "./logger";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// Create axios instance - direct to backend to avoid proxy issues
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Helper to refresh the access token
export async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = Cookies.get("refresh_token");
  if (!refreshToken) {
    logger.warn('No refresh token available');
    return false;
  }
  
  try {
    logger.info('Refreshing access token');
    const res = await api.post<{ access: string; refresh: string }>(
      `/api/accounts/refresh/`,
      { refresh: refreshToken }
    );

    // Update cookies with new tokens
    Cookies.set("access_token", res.data.access, { sameSite: 'lax' });
    Cookies.set("refresh_token", res.data.refresh, { sameSite: 'lax' });
    logger.info('Access token refreshed successfully');
    return true;
  } catch (error) {
    logger.error('Failed to refresh access token', error as Error);
    // Refresh failed, clear tokens
    Cookies.remove("access_token");
    Cookies.remove("refresh_token");
    return false;
  }
}

// Fetch wrapper that handles token refresh
export async function authFetch(url: string, options: RequestInit = {}): Promise<Response> {
  // Ensure URL starts with / for absolute path
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
   
  logger.info(`Fetching: ${normalizedUrl}, method: ${options.method || 'GET'}`);

  const token = Cookies.get("access_token");
  logger.debug(`Token present: ${!!token}`);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  
  try {
    // Use the api instance which has baseURL set
    const axiosRes = await api({
      url: normalizedUrl,
      method: options.method || 'GET',
      headers,
      data: options.body ? JSON.parse(options.body as string) : undefined,
    });
    
    res = {
      ok: true,
      status: axiosRes.status,
      statusText: axiosRes.statusText,
      json: () => Promise.resolve(axiosRes.data),
      text: () => Promise.resolve(JSON.stringify(axiosRes.data)),
    } as Response;
  } catch (error: any) {
    console.error(`[authFetch] Error for ${normalizedUrl}:`, error.message);
    
    // Handle network errors (server not running)
    if (!error.response) {
      console.error('[authFetch] Network error - Django server may not be running on port 8000');
      console.error('[authFetch] Error details:', error);
      res = {
        ok: false,
        status: 503,
        statusText: 'Service Unavailable',
        json: () => Promise.resolve({ detail: "Le serveur backend n'est pas accessible. Veuillez vérifier qu'il est en cours d'exécution sur http://127.0.0.1:8000" }),
        text: () => Promise.resolve(JSON.stringify({ detail: "Le serveur backend n'est pas accessible. Veuillez vérifier qu'il est en cours d'exécution sur http://127.0.0.1:8000" })),
      } as Response;
      return res;
    }
    
    // Handle 401 error - token expired
    if (error.response?.status === 401) {
      console.log('[authFetch] Token expired or invalid, attempting refresh...');
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        // Retry with new token
        const newToken = Cookies.get("access_token");
        headers.Authorization = `Bearer ${newToken}`;
        
        try {
          const retryRes = await api({
            url: normalizedUrl,
            method: options.method || 'GET',
            headers,
            data: options.body ? JSON.parse(options.body as string) : undefined,
          });
          
          return {
            ok: true,
            status: retryRes.status,
            statusText: retryRes.statusText,
            json: () => Promise.resolve(retryRes.data),
            text: () => Promise.resolve(JSON.stringify(retryRes.data)),
          } as Response;
        } catch (retryError: any) {
          console.error('[authFetch] Retry after refresh failed:', retryError.message);
        }
      }
    }
    
    // Return a Response-like object for error handling
    res = {
      ok: false,
      status: error.response?.status || 500,
      statusText: error.response?.statusText || 'Error',
      json: () => Promise.resolve(error.response?.data || {}),
      text: () => Promise.resolve(JSON.stringify(error.response?.data || {})),
    } as Response;
  }

  console.log(`[authFetch] Response status: ${res.status} for ${normalizedUrl}`);
  return res;
}

