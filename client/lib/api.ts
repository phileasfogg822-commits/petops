/**
 * API Client - All data operations go through the backend
 * No local AsyncStorage fallback - backend is required
 */

import { getApiUrl } from './query-client';

function getAPIBaseUrl(): string {
  const baseUrl = getApiUrl();
  console.log('[API] getAPIBaseUrl - baseUrl:', baseUrl);
  // Append /api only if not already present
  const finalUrl = baseUrl && !baseUrl.endsWith('/api') ? `${baseUrl}/api` : baseUrl || 'http://localhost:5000/api';
  console.log('[API] getAPIBaseUrl - final URL:', finalUrl);
  return finalUrl;
}

class APIError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'APIError';
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;
  const baseUrl = getAPIBaseUrl();
  const url = `${baseUrl}${endpoint}`;

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    };

    if (token) {
      (headers as any)['Authorization'] = `Bearer ${token}`;
    }

    const method = fetchOptions.method || 'GET';
    const timestamp = new Date().toISOString();
    // Log outgoing request with timestamp
    console.log(`[API ${timestamp}] ${method} ${url}`, {
      method,
      url,
      hasToken: !!token,
      tokenLength: token?.length,
    });

    const startTime = Date.now();
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    });
    const duration = Date.now() - startTime;

    // Log response with timing
    console.log(`[API] ${method} ${url} → ${response.status} (${duration}ms)`, {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(`[API] ${response.status} error from ${url}:`, errorData);
      throw new APIError(response.status, errorData.message || response.statusText);
    }

    const data = await response.json();
    console.log(`[API] Success response from ${url}:`, data);
    return data as T;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`[API ERROR] ${url}: ${errorMsg}`, error);
    if (error instanceof APIError) {
      throw error;
    }
    throw new APIError(0, `Network error: ${error instanceof Error ? error.message : 'Unknown'}`);
  }
}

export const api = {
  /**
   * Health check - validates backend is available
   */
  async healthCheck(): Promise<{ status: string; database: string }> {
    return request('/health');
  },

  /**
   * Authentication
   */
  async login(username: string, password: string): Promise<{ token: string; doctor: any }> {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async logout(token: string): Promise<void> {
    return request('/auth/logout', {
      method: 'POST',
      token,
    });
  },

  /**
   * Doctor/Staff
   */
  async getDoctor(token: string, doctorId: string): Promise<any> {
    return request(`/doctors/${doctorId}`, { token });
  },

  /**
   * Pets
   */
  async getPets(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/pets/${clinicId}` : '/pets';
    return request<any[]>(endpoint, { token });
  },

  async getPet(token: string, petId: string): Promise<any> {
    return request(`/pets/${petId}`, { token });
  },

  async addPet(token: string, pet: any): Promise<any> {
    return request('/pets', {
      method: 'POST',
      body: JSON.stringify(pet),
      token,
    });
  },

  async updatePet(token: string, petId: string, updates: any): Promise<any> {
    return request(`/pets/${petId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  /**
   * Inventory
   */
  async getInventory(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/inventory/${clinicId}` : '/inventory';
    return request<any[]>(endpoint, { token });
  },

  async decrementInventoryStock(token: string, itemId: string, quantity: number): Promise<any> {
    return request(`/inventory/${itemId}/decrement`, {
      method: 'POST',
      body: JSON.stringify({ quantity }),
      token,
    });
  },

  /**
   * Vaccinations
   */
  async getVaccinations(token: string, petId?: string): Promise<any[]> {
    const endpoint = petId ? `/vaccinations?petId=${petId}` : '/vaccinations';
    return request(endpoint, { token });
  },

  async addVaccination(token: string, vaccination: any): Promise<any> {
    return request('/vaccinations', {
      method: 'POST',
      body: JSON.stringify(vaccination),
      token,
    });
  },

  // Generic add methods expected by dataSync
  async addInventoryItem(token: string, item: any): Promise<any> {
    return request('/inventory', { method: 'POST', body: JSON.stringify(item), token });
  },

  async addPrescription(token: string, prescription: any): Promise<any> {
    return request('/prescriptions', { method: 'POST', body: JSON.stringify(prescription), token });
  },

  async getPrescriptions(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/prescriptions/${clinicId}` : '/prescriptions';
    return request<any[]>(endpoint, { token });
  },

  async addBill(token: string, bill: any): Promise<any> {
    return request('/bills', { method: 'POST', body: JSON.stringify(bill), token });
  },

  async getBills(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/bills/${clinicId}` : '/bills';
    return request<any[]>(endpoint, { token });
  },

  async updateVaccination(token: string, vaccinationId: string, updates: any): Promise<any> {
    return request(`/vaccinations/${vaccinationId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  /**
   * Dewormings
   */
  async getDewormings(token: string, petId?: string): Promise<any[]> {
    const endpoint = petId ? `/dewormings?petId=${petId}` : '/dewormings';
    return request(endpoint, { token });
  },

  async addDeworming(token: string, deworming: any): Promise<any> {
    return request('/dewormings', {
      method: 'POST',
      body: JSON.stringify(deworming),
      token,
    });
  },

  async updateDeworming(token: string, dewormingId: string, updates: any): Promise<any> {
    return request(`/dewormings/${dewormingId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  /**
   * Reminders
   */
  async getReminders(token: string, petId?: string): Promise<any[]> {
    const endpoint = petId ? `/reminders?petId=${petId}` : '/reminders';
    return request(endpoint, { token });
  },

  async addReminder(token: string, reminder: any): Promise<any> {
    return request('/reminders', {
      method: 'POST',
      body: JSON.stringify(reminder),
      token,
    });
  },

  /**
   * Staff
   */
  async getStaff(token?: string): Promise<any[]> {
    return request<any[]>('/staff', { token });
  },

  async addStaff(token: string, staff: any): Promise<any> {
    return request('/staff', {
      method: 'POST',
      body: JSON.stringify(staff),
      token,
    });
  },

  async updateStaff(token: string, staffId: string, updates: any): Promise<any> {
    return request(`/staff/${staffId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteStaff(token: string, staffId: string): Promise<void> {
    return request(`/staff/${staffId}`, {
      method: 'DELETE',
      token,
    });
  },

  /**
   * Appointments
   */
  async getAppointments(token: string, petId?: string): Promise<any[]> {
    const endpoint = petId ? `/appointments?petId=${petId}` : '/appointments';
    return request(endpoint, { token });
  },

  async addAppointment(token: string, appointment: any): Promise<any> {
    return request('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointment),
      token,
    });
  },

  async updateAppointment(token: string, appointmentId: string, updates: any): Promise<any> {
    return request(`/appointments/${appointmentId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  // (duplicate inventory/prescriptions/bills/vaccination/deworming methods removed)

  /**
   * Sync all clinic data from API after login
   * Fetches pets, staff, inventory, appointments, etc.
   * and caches them locally for instant access
   */
  async syncClinicDataAfterLogin(token: string): Promise<void> {
    try {
      console.log('🔄 Syncing clinic data after login...');

      // Import storage here to avoid circular dependency
      const { storage, getCurrentClinicId } = await import('./storage');

      // Determine clinicId from storage (set during login) or doctor object
      const storedDoctor = await storage.getDoctor();
      const clinicId = storedDoctor?.clinicId || storedDoctor?.id || getCurrentClinicId();

      if (!clinicId) {
        console.warn('⚠️  No clinicId available for sync; skipping sync');
        return;
      }

      // Fetch all clinic data in parallel using clinic-scoped endpoints
      const [pets, staff, inventory, appointments, bills, vaccinations, dewormings] = await Promise.all([
        request<any[]>(`/pets/${clinicId}`, { token }).catch(() => []),
        request<any[]>(`/staff/${clinicId}`, { token }).catch(() => []),
        request<any[]>(`/inventory/${clinicId}`, { token }).catch(() => []),
        request<any[]>(`/appointments/${clinicId}`, { token }).catch(() => []),
        request<any[]>(`/bills/${clinicId}`, { token }).catch(() => []),
        request<any[]>(`/vaccinations/${clinicId}`, { token }).catch(() => []),
        request<any[]>(`/dewormings/${clinicId}`, { token }).catch(() => []),
      ]);

      // Cache all data locally
      await Promise.all([
        storage.setPets(pets),
        storage.setStaff(staff),
        storage.setInventory(inventory),
        storage.setAppointments(appointments),
        storage.setBills(clinicId, bills || []),
        storage.setVaccinations('all', vaccinations || []),
        storage.setDewormings('all', dewormings || []),
      ]);

      console.log('✅ Clinic data synced successfully');
    } catch (error) {
      console.error('⚠️  Error syncing clinic data:', error);
      // Don't fail login, just log the error
    }
  },

};

export { APIError };
