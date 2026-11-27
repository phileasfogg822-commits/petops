/**
 * API Client - All data operations go through the backend
 * No local AsyncStorage fallback - backend is required
 */

import { getApiUrl } from './query-client';

function getAPIBaseUrl(): string {
  const baseUrl = getApiUrl();
  console.log('[API] getAPIBaseUrl - baseUrl:', baseUrl);
  // Append /api only if not already present
  const finalUrl = baseUrl && !baseUrl.endsWith('/api') ? `${baseUrl}/api` : baseUrl || 'http://localhost:5002/api';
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
      'Cache-Control': 'no-cache',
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
  async rawRequest<T>(endpoint: string, options: RequestInit & { token?: string } = {}): Promise<T> {
    return request<T>(endpoint, options);
  },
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

  async changePassword(token: string, oldPassword: string, newPassword: string): Promise<void> {
    return request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
      token,
    });
  },

  /**
   * Users & Roles (Phase B §5) — admin-only server-side.
   */
  async listUsers(token: string): Promise<any[]> {
    return request<any[]>('/users', { token });
  },

  async createUser(
    token: string,
    user: { username: string; password: string; displayName: string; role: string; staffId?: string | null },
  ): Promise<any> {
    return request('/users', {
      method: 'POST',
      body: JSON.stringify(user),
      token,
    });
  },

  async updateUserRole(token: string, userId: string, role: string): Promise<any> {
    return request(`/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
      token,
    });
  },

  async setUserActive(token: string, userId: string, isActive: boolean): Promise<any> {
    return request(`/users/${userId}/active`, {
      method: 'PUT',
      body: JSON.stringify({ isActive }),
      token,
    });
  },

  async resetUserPassword(token: string, userId: string, newPassword: string): Promise<void> {
    return request(`/users/${userId}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
      token,
    });
  },

  async deleteUser(token: string, userId: string): Promise<void> {
    return request(`/users/${userId}`, {
      method: 'DELETE',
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

  async getPet(token: string, petId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/pets/by-id/${petId}?clinicId=${encodeURIComponent(clinicId)}` : `/pets/by-id/${petId}`;
    return request(endpoint, { token });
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

  async decrementInventoryStock(token: string, itemId: string, quantity: number, clinicId?: string): Promise<any> {
    return request(`/inventory/${itemId}/decrement`, {
      method: 'POST',
      body: JSON.stringify({ quantity, clinicId }),
      token,
    });
  },

  /**
   * Vaccinations
   */
  async getVaccinations(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/vaccinations/${clinicId}` : '/vaccinations';
    return request<any[]>(endpoint, { token });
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

  async deleteVaccination(token: string, vaccinationId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/vaccinations/${vaccinationId}?clinicId=${encodeURIComponent(clinicId)}` : `/vaccinations/${vaccinationId}`;
    return request(endpoint, {
      method: 'DELETE',
      token,
    });
  },

  // Generic add methods expected by dataSync
  async addInventoryItem(token: string, item: any): Promise<any> {
    return request('/inventory', { method: 'POST', body: JSON.stringify(item), token });
  },

  async updateInventoryItem(token: string, itemId: string, updates: any): Promise<any> {
    return request(`/inventory/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteInventoryItem(token: string, itemId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId
      ? `/inventory/${itemId}?clinicId=${encodeURIComponent(clinicId)}`
      : `/inventory/${itemId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  async addPrescription(token: string, prescription: any): Promise<any> {
    return request('/prescriptions', { method: 'POST', body: JSON.stringify(prescription), token });
  },

  async getPrescriptions(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/prescriptions/${clinicId}` : '/prescriptions';
    return request<any[]>(endpoint, { token });
  },

  async updatePrescription(token: string, prescriptionId: string, updates: any): Promise<any> {
    return request(`/prescriptions/${prescriptionId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deletePrescription(token: string, prescriptionId: string, clinicId?: string): Promise<void> {
    const endpoint = clinicId ? `/prescriptions/${prescriptionId}?clinicId=${clinicId}` : `/prescriptions/${prescriptionId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  async addBill(token: string, bill: any): Promise<any> {
    return request('/bills', { method: 'POST', body: JSON.stringify(bill), token });
  },

  async getBills(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/bills/${clinicId}` : '/bills';
    return request<any[]>(endpoint, { token });
  },

  async updateBill(token: string, billId: string, updates: any): Promise<any> {
    return request(`/bills/${billId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteBill(token: string, billId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/bills/${billId}?clinicId=${clinicId}` : `/bills/${billId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  /**
   * Dewormings
   */
  async getDewormings(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/dewormings/${clinicId}` : '/dewormings';
    return request<any[]>(endpoint, { token });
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

  async deleteDeworming(token: string, dewormingId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/dewormings/${dewormingId}?clinicId=${clinicId}` : `/dewormings/${dewormingId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  /**
   * Reminders
   */
  async getReminders(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/reminders/${clinicId}` : '/reminders';
    return request<any[]>(endpoint, { token });
  },

  async getArchivedReminders(token: string, clinicId: string): Promise<any[]> {
    return request<any[]>(`/archived-reminders/${clinicId}`, { token });
  },

  async addReminder(token: string, reminder: any): Promise<any> {
    return request('/reminders', {
      method: 'POST',
      body: JSON.stringify(reminder),
      token,
    });
  },

  async deleteReminder(token: string, reminderId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/reminders/${reminderId}?clinicId=${clinicId}` : `/reminders/${reminderId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  async getArchivedPets(token: string, clinicId: string): Promise<any[]> {
    return request<any[]>(`/archived-pets/${clinicId}`, { token });
  },

  async getArchivedBills(token: string, clinicId: string): Promise<any[]> {
    return request<any[]>(`/archived-bills/${clinicId}`, { token });
  },

  async archivePet(token: string, petId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/pets/${petId}/archive?clinicId=${clinicId}` : `/pets/${petId}/archive`;
    return request(endpoint, { method: 'POST', token });
  },

  async restoreArchivedPet(token: string, petId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/archived-pets/${petId}/restore?clinicId=${clinicId}` : `/archived-pets/${petId}/restore`;
    return request(endpoint, { method: 'POST', token });
  },

  async restoreArchivedBill(token: string, billId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/archived-bills/${billId}/restore?clinicId=${clinicId}` : `/archived-bills/${billId}/restore`;
    return request(endpoint, { method: 'POST', token });
  },

  async updateReminder(token: string, reminderId: string, updates: any): Promise<any> {
    return request(`/reminders/${reminderId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async restoreArchivedReminder(token: string, reminderId: string, clinicId?: string): Promise<any> {
    const endpoint = clinicId ? `/archived-reminders/${reminderId}/restore?clinicId=${clinicId}` : `/archived-reminders/${reminderId}/restore`;
    return request(endpoint, { method: 'POST', token });
  },

  /**
   * Staff
   */
  async getStaff(token?: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/staff/clinic/${clinicId}` : '/staff';
    return request<any[]>(endpoint, { token });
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

  async deleteStaff(token: string, staffId: string, clinicId?: string): Promise<void> {
    const endpoint = clinicId ? `/staff/${staffId}?clinicId=${clinicId}` : `/staff/${staffId}`;
    return request(endpoint, {
      method: 'DELETE',
      token,
    });
  },

  /**
   * Appointments
   */
  async getAppointments(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/appointments/${clinicId}` : '/appointments';
    return request<any[]>(endpoint, { token });
  },

  async addAppointment(token: string, appointment: any): Promise<any> {
    const payload = { ...appointment };
    if (!payload.patientId && payload.petId) {
      payload.patientId = payload.petId;
    }
    if (!payload.scheduledAt && payload.date && payload.time) {
      payload.scheduledAt = `${payload.date}T${payload.time}:00`;
    }
    return request('/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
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

  async deleteAppointment(token: string, appointmentId: string, clinicId?: string): Promise<void> {
    const endpoint = clinicId ? `/appointments/${appointmentId}?clinicId=${clinicId}` : `/appointments/${appointmentId}`;
    return request(endpoint, {
      method: 'DELETE',
      token,
    });
  },

  /**
   * Broadcasts / Notifications
   */
  async getBroadcasts(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/broadcasts/${clinicId}` : '/broadcasts';
    return request<any[]>(endpoint, { token });
  },

  /**
   * Diagnoses
   */
  async getDiagnoses(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/diagnoses/${clinicId}` : '/diagnoses';
    return request<any[]>(endpoint, { token });
  },

  async addDiagnosis(token: string, diagnosis: any): Promise<any> {
    return request('/diagnoses', {
      method: 'POST',
      body: JSON.stringify(diagnosis),
      token,
    });
  },

  async updateDiagnosis(token: string, diagnosisId: string, updates: any): Promise<any> {
    return request(`/diagnoses/${diagnosisId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteDiagnosis(token: string, diagnosisId: string, clinicId?: string): Promise<void> {
    const endpoint = clinicId ? `/diagnoses/${diagnosisId}?clinicId=${clinicId}` : `/diagnoses/${diagnosisId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  /**
   * Procedures
   */
  async getProcedures(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/procedures/${clinicId}` : '/procedures';
    return request<any[]>(endpoint, { token });
  },

  async addProcedure(token: string, procedure: any): Promise<any> {
    return request('/procedures', {
      method: 'POST',
      body: JSON.stringify(procedure),
      token,
    });
  },

  async updateProcedure(token: string, procedureId: string, updates: any): Promise<any> {
    return request(`/procedures/${procedureId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteProcedure(token: string, procedureId: string, clinicId?: string): Promise<void> {
    const endpoint = clinicId ? `/procedures/${procedureId}?clinicId=${clinicId}` : `/procedures/${procedureId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  /**
   * Pet Insurance
   */
  async getInsurancePolicies(token: string, clinicId: string, petId: string): Promise<any[]> {
    return request<any[]>(`/insurance/${clinicId}/${petId}`, { token });
  },

  async getActiveInsurancePolicy(token: string, clinicId: string, petId: string): Promise<any | null> {
    return request<any>(`/insurance/active/${clinicId}/${petId}`, { token });
  },

  async addInsurancePolicy(token: string, payload: any): Promise<any> {
    return request('/insurance', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    });
  },

  async updateInsurancePolicy(token: string, insuranceId: string, payload: any): Promise<any> {
    return request(`/insurance/${insuranceId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
      token,
    });
  },

  async uploadInsurancePolicyDocument(token: string, insuranceId: string, payload: any): Promise<any> {
    return request(`/insurance/${insuranceId}/upload-document`, {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    });
  },

  async getInsurancePolicyDocuments(token: string, insuranceId: string, clinicId: string): Promise<any[]> {
    return request<any[]>(`/insurance/${insuranceId}/documents?clinicId=${encodeURIComponent(clinicId)}`, { token });
  },

  async deleteInsurancePolicyDocument(token: string, insuranceId: string, documentId: string, clinicId: string): Promise<any> {
    return request(`/insurance/${insuranceId}/documents/${documentId}?clinicId=${encodeURIComponent(clinicId)}`, {
      method: 'DELETE',
      token,
    });
  },

  async getInsuranceClaims(token: string, clinicId: string, petId: string): Promise<any[]> {
    return request<any[]>(`/insurance-claims/${clinicId}/${petId}`, { token });
  },

  async generateInsuranceClaimFromBill(token: string, payload: any): Promise<any> {
    return request('/insurance-claims/generate-from-bill', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
    });
  },

  /**
   * Estimates
   */
  async getEstimates(token: string, clinicId?: string): Promise<any[]> {
    const endpoint = clinicId ? `/estimates/${clinicId}` : '/estimates';
    return request<any[]>(endpoint, { token });
  },

  async addEstimate(token: string, estimate: any): Promise<any> {
    return request('/estimates', {
      method: 'POST',
      body: JSON.stringify(estimate),
      token,
    });
  },

  async updateEstimate(token: string, estimateId: string, updates: any): Promise<any> {
    return request(`/estimates/${estimateId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
      token,
    });
  },

  async deleteEstimate(token: string, estimateId: string, clinicId?: string): Promise<void> {
    const endpoint = clinicId ? `/estimates/${estimateId}?clinicId=${clinicId}` : `/estimates/${estimateId}`;
    return request(endpoint, { method: 'DELETE', token });
  },

  // (duplicate inventory/prescriptions/bills/vaccination/deworming methods removed)

  /**
   * Sync all clinic data from API after login
   * Fetches pets, staff, inventory, appointments, etc.
   * and caches them locally for instant access
   */
  async syncClinicDataAfterLogin(_: string): Promise<void> {
    // Server-only app: no client-side data caching
    return;
  },

};

export { APIError };
