/**
 * API Client - All data operations go through the backend
 * No local AsyncStorage fallback - backend is required
 */

import { getApiUrl } from './query-client';

function getAPIBaseUrl(): string {
  const baseUrl = getApiUrl();
  // Append /api only if not already present
  return baseUrl && !baseUrl.endsWith('/api') ? `${baseUrl}/api` : baseUrl || 'http://localhost:5000/api';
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
  // Call getAPIBaseUrl() fresh every time - don't cache!
  // This ensures we always use the current domain at runtime
  const baseUrl = getAPIBaseUrl();
  const url = `${baseUrl}${endpoint}`;

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(response.status, errorData.message || response.statusText);
    }

    return response.json() as Promise<T>;
  } catch (error) {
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
  async getPets(token: string): Promise<any[]> {
    return request('/pets', { token });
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
  async getInventory(token: string): Promise<any[]> {
    return request('/inventory', { token });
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
  async getStaff(token: string): Promise<any[]> {
    return request('/staff', { token });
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

  /**
   * Inventory Items
   */
  async getInventory(token: string, clinicId: string): Promise<any[]> {
    return request(`/inventory/${clinicId}`, { token });
  },

  async addInventoryItem(token: string, item: any): Promise<any> {
    return request('/inventory', {
      method: 'POST',
      body: JSON.stringify(item),
      token,
    });
  },

  async updateInventoryItem(token: string, itemId: string, updates: any): Promise<any> {
    return request(`/inventory/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteInventoryItem(token: string, itemId: string): Promise<any> {
    return request(`/inventory/${itemId}`, {
      method: 'DELETE',
      token,
    });
  },

  /**
   * Prescriptions
   */
  async getPrescriptions(token: string, clinicId: string): Promise<any[]> {
    return request(`/prescriptions/${clinicId}`, { token });
  },

  async addPrescription(token: string, prescription: any): Promise<any> {
    return request('/prescriptions', {
      method: 'POST',
      body: JSON.stringify(prescription),
      token,
    });
  },

  /**
   * Bills
   */
  async getBills(token: string, clinicId: string): Promise<any[]> {
    return request(`/bills/${clinicId}`, { token });
  },

  async addBill(token: string, bill: any): Promise<any> {
    return request('/bills', {
      method: 'POST',
      body: JSON.stringify(bill),
      token,
    });
  },

  async updateBill(token: string, billId: string, updates: any): Promise<any> {
    return request(`/bills/${billId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteBill(token: string, billId: string): Promise<any> {
    return request(`/bills/${billId}`, {
      method: 'DELETE',
      token,
    });
  },

  /**
   * Vaccinations
   */
  async getVaccinations(token: string, clinicId: string): Promise<any[]> {
    return request(`/vaccinations/${clinicId}`, { token });
  },

  async addVaccination(token: string, vaccination: any): Promise<any> {
    return request('/vaccinations', {
      method: 'POST',
      body: JSON.stringify(vaccination),
      token,
    });
  },

  async updateVaccination(token: string, vaccinationId: string, updates: any): Promise<any> {
    return request(`/vaccinations/${vaccinationId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteVaccination(token: string, vaccinationId: string): Promise<any> {
    return request(`/vaccinations/${vaccinationId}`, {
      method: 'DELETE',
      token,
    });
  },

  /**
   * Dewormings
   */
  async getDewormings(token: string, clinicId: string): Promise<any[]> {
    return request(`/dewormings/${clinicId}`, { token });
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

  async deleteDeworming(token: string, dewormingId: string): Promise<any> {
    return request(`/dewormings/${dewormingId}`, {
      method: 'DELETE',
      token,
    });
  },
};

export { APIError };
