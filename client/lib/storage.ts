import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import type {
  Doctor,
  Pet,
  Appointment,
  ChatMessage,
  Reminder,
  Checkup,
  Prescription,
  Diagnosis,
} from '@/types';

// Current clinic context - used to determine clinic-scoped API calls
let currentClinicId: string | null = null;
let currentAuthToken: string | null = null;
let currentDoctor: Doctor | null = null;

type PendingClinicWrite = {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'DELETE';
  payload?: any;
  appendClinicIdToQuery?: boolean;
  createdAt: number;
  attempts: number;
};

const MISSING_CLINIC_QUEUE_KEY = '@petclinic/missing_clinic_queue';

async function readMissingClinicQueue(): Promise<PendingClinicWrite[]> {
  try {
    const raw = await AsyncStorage.getItem(MISSING_CLINIC_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as PendingClinicWrite[]) : [];
  } catch {
    return [];
  }
}

async function writeMissingClinicQueue(items: PendingClinicWrite[]): Promise<void> {
  try {
    await AsyncStorage.setItem(MISSING_CLINIC_QUEUE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

async function enqueueMissingClinicWrite(item: Omit<PendingClinicWrite, 'id' | 'createdAt' | 'attempts'>) {
  const queued: PendingClinicWrite = {
    ...item,
    id: `missing_clinic_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    createdAt: Date.now(),
    attempts: 0,
  };
  const queue = await readMissingClinicQueue();
  queue.push(queued);
  await writeMissingClinicQueue(queue);
  console.warn('[clinicId] Missing clinicId; queued request for retry.', queued);
}

export async function flushMissingClinicQueue(): Promise<void> {
  const clinicId = currentClinicId || undefined;
  const token = currentAuthToken || undefined;
  if (!clinicId || !token) return;

  const queue = await readMissingClinicQueue();
  if (!queue.length) return;

  const remaining: PendingClinicWrite[] = [];

  for (const item of queue) {
    try {
      const payload = item.payload ? { ...item.payload, clinicId } : undefined;
      const endpoint = item.appendClinicIdToQuery
        ? `${item.endpoint}${item.endpoint.includes('?') ? '&' : '?'}clinicId=${clinicId}`
        : item.endpoint;
      await api.rawRequest(endpoint, {
        method: item.method,
        body: payload ? JSON.stringify(payload) : undefined,
        token,
      });
      console.info('[clinicId] Queued request sent after clinicId resolved.', item);
    } catch (error) {
      const attempts = (item.attempts || 0) + 1;
      remaining.push({ ...item, attempts });
      console.warn('[clinicId] Retry failed for queued request.', { item, attempts, error });
    }
  }

  await writeMissingClinicQueue(remaining);
}

export function setCurrentClinicId(clinicId: string | null) {
  currentClinicId = clinicId;
  if (clinicId && currentAuthToken) {
    void flushMissingClinicQueue();
  }
}

export function getCurrentClinicId(): string | null {
  return currentClinicId;
}

async function resolveClinicId(): Promise<string | undefined> {
  return currentClinicId || undefined;
}

export function setAuthToken(token: string | null) {
  currentAuthToken = token;
  if (token && currentClinicId) {
    void flushMissingClinicQueue();
  }
}

export function setDoctorContext(doctor: Doctor | null) {
  currentDoctor = doctor;
}

async function getToken(): Promise<string | null> {
  return currentAuthToken;
}


function normalizePetFromApi(raw: any): Pet {
  const speciesRaw = (raw?.species || raw?.petSpecies || 'other') as string;
  const species = (typeof speciesRaw === 'string' ? speciesRaw.toLowerCase() : 'other') as Pet['species'];

  return {
    id: raw?.id || raw?._id || '',
    number: raw?.number || raw?.petNumber || raw?.pet_id || raw?.petId || '',
    name: raw?.name || raw?.petName || raw?.pet_name || '',
    species,
    breed: raw?.breed || raw?.petBreed || '',
    dob: raw?.dob || raw?.petDob || undefined,
    age: raw?.age || raw?.petAge || '',
    gender: (raw?.gender || raw?.petGender || 'unknown') as Pet['gender'],
    owner: raw?.owner || raw?.ownerName || '',
    ownerPhone: raw?.ownerPhone || raw?.owner_phone || '',
    ownerEmail: raw?.ownerEmail || raw?.owner_email || '',
    ownerAddress: raw?.ownerAddress,
    ownerAddressStructured: raw?.ownerAddressStructured,
    emergencyContact: raw?.emergencyContact,
    color: raw?.color,
    microchipId: raw?.microchipId,
    neutered: raw?.neutered,
    weight: raw?.weight,
    weightUnit: raw?.weightUnit,
    lastVisit: raw?.lastVisit || raw?.last_visit || undefined,
    nextDueVisit: raw?.nextDueVisit,
    medicalAlerts: raw?.medicalAlerts || [],
    allergies: raw?.allergies || [],
    chronicConditions: raw?.chronicConditions || [],
    behavioralWarnings: raw?.behavioralWarnings || [],
    vaccinated: raw?.vaccinated,
    dewormingLastDate: raw?.dewormingLastDate,
    dewormingNotes: raw?.dewormingNotes,
    insurance: raw?.insurance,
    photoUrl: raw?.photoUrl,
    registrationDate: raw?.registrationDate,
    clinic: raw?.clinic,
    assignedVet: raw?.assignedVet,
    status: raw?.status || 'active',
  };
}

function serializePetForApi(pet: Partial<Pet>) {
  const assignedStaffId = (pet as any).assignedStaffId || pet.assignedVet?.id;
  return {
    ...pet,
    petName: pet.name,
    ownerName: pet.owner,
    ownerPhone: pet.ownerPhone,
    ownerEmail: pet.ownerEmail,
    petNumber: pet.number,
    assignedStaffId,
  };
}

async function withClinicIdOrQueue<T>(
  queued: Omit<PendingClinicWrite, 'id' | 'createdAt' | 'attempts'>,
  action: (clinicId: string) => Promise<T>,
  fallback: T
): Promise<T> {
  const clinicId = await resolveClinicId();
  if (!clinicId) {
    await enqueueMissingClinicWrite(queued);
    return fallback;
  }
  return action(clinicId);
}

/**
 * Online-only storage proxy
 * - All clinic operational data is fetched from and written to the backend via `api`.
 * - No local clinic cache; requests are always server-backed.
 * - A minimal retry queue is used only when clinicId is missing.
 */
export const storage = {
  // Auth/doctor helpers (compatibility only)
  async getDoctor(): Promise<Doctor | null> {
    return currentDoctor;
  },

  async setDoctor(doctor: Doctor): Promise<void> {
    currentDoctor = doctor;
  },

  // Clear clinic-local data - no-op now (no local clinic cache)
  async clearClinicData(_: string): Promise<void> {
    return;
  },

  // Pets
  async getPets(): Promise<Pet[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const data = await api.getPets(token || '', clinicId).catch(() => []);
    return Array.isArray(data) ? data.map(normalizePetFromApi) : [];
  },

  async getPet(id?: string): Promise<Pet | null> {
    if (!id) return null;
    const token = await getToken();
    const data = await api.getPet(token || '', id).catch(() => null);
    return data ? normalizePetFromApi(data) : null;
  },

  async setPets(_: Pet[]): Promise<void> {
    // Intentionally no-op: backend is authoritative
    return;
  },

  async addPet(pet: Pet): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: '/pets', method: 'POST', payload: serializePetForApi(pet) },
      async (clinicId) => {
        await api.addPet(token || '', { ...serializePetForApi(pet), clinicId });
      },
      undefined
    );
  },

  async updatePet(id: string, updates: Partial<Pet>): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/pets/${id}`, method: 'PUT', payload: serializePetForApi(updates) },
      async (clinicId) => {
        await api.updatePet(token || '', id, { ...serializePetForApi(updates), clinicId });
      },
      undefined
    );
  },

  // Appointments
  async getAppointments(): Promise<Appointment[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const raw = await api.getAppointments(token || '', clinicId).catch(() => []);
    const list = Array.isArray(raw) ? raw : [];
    const pets = await api.getPets(token || '', clinicId).catch(() => [] as Pet[]);
    const normalizedPets = (Array.isArray(pets) ? pets : []).map((p: any) => normalizePetFromApi(p));
    const petIndex = new Map(normalizedPets.map((p: any) => [p.id, p]));
    return list.map((a: any) => {
      const patientId = a.patientId || a.petId || '';
      const scheduled = a.scheduledAt ? new Date(a.scheduledAt) : null;
      const date = scheduled ? scheduled.toISOString().split('T')[0] : (a.date || '');
      const time = scheduled ? scheduled.toISOString().split('T')[1].slice(0, 5) : (a.time || '');
      const pet = patientId ? petIndex.get(patientId) : undefined;
      return {
        id: a.id,
        petId: patientId,
        petName: a.petName || pet?.name || '',
        petSpecies: a.petSpecies || pet?.species || 'other',
        ownerName: a.ownerName || pet?.owner || '',
        date,
        time,
        type: a.type || 'checkup',
        status: (a.status === 'pending' ? 'scheduled' : a.status) || 'scheduled',
        assignedStaff: a.assignedStaff,
        notes: a.notes,
      } as Appointment;
    });
  },

  async setAppointments(_: Appointment[]): Promise<void> {
    return;
  },

  async addAppointment(appointment: Appointment): Promise<Appointment> {
    const token = await getToken();
    const payload = {
      patientId: appointment.petId,
      scheduledAt: appointment.date && appointment.time ? `${appointment.date}T${appointment.time}:00` : undefined,
      status: appointment.status || 'scheduled',
      type: appointment.type,
      assignedStaff: appointment.assignedStaff,
      notes: appointment.notes,
    } as any;
    const normalized = {
      id: appointment.id,
      petId: appointment.petId,
      petName: appointment.petName,
      petSpecies: appointment.petSpecies,
      ownerName: appointment.ownerName,
      date: appointment.date,
      time: appointment.time,
      type: appointment.type,
      status: appointment.status,
      assignedStaff: appointment.assignedStaff,
      notes: appointment.notes,
    } as Appointment;
    return withClinicIdOrQueue(
      { endpoint: '/appointments', method: 'POST', payload },
      async (clinicId) => {
        const saved = await api.addAppointment(token || '', { ...payload, clinicId });
        return {
          ...normalized,
          id: saved?.id || normalized.id,
          status: (saved?.status === 'pending' ? 'scheduled' : saved?.status) || normalized.status,
        } as Appointment;
      },
      normalized
    );
  },

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/appointments/${id}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        await api.updateAppointment(token || '', id, { ...updates, clinicId });
      },
      undefined
    );
  },

  async deleteAppointment(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/appointments/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteAppointment(token || '', id, clinicId);
      },
      undefined
    );
  },

  // Bills
  async getBills(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const bills = await api.getBills(token || '', clinicId).catch(() => []);
    return petId ? bills.filter((b: any) => b.petId === petId) : bills;
  },

  async setBills(_: string | any[], __?: any[]): Promise<void> {
    return;
  },

  async addBill(bill: any): Promise<any> {
    const token = await getToken();
    const patientId = bill.patientId || bill.petId || bill.patient?.id || bill.pet?.id;
    return withClinicIdOrQueue(
      { endpoint: '/bills', method: 'POST', payload: { ...bill, patientId } },
      async (clinicId) => api.addBill(token || '', { ...bill, patientId, clinicId }),
      { ...bill, patientId }
    );
  },

  async updateBill(_id: string, _updates: any): Promise<any> {
    const token = await getToken();
    return withClinicIdOrQueue(
      { endpoint: `/bills/${_id}`, method: 'PUT', payload: _updates },
      async (clinicId) => api.updateBill(token || '', _id, { ..._updates, clinicId }),
      _updates
    );
  },

  async deleteBill(_id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/bills/${_id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => api.deleteBill(token || '', _id, clinicId),
      undefined
    );
  },

  // Estimates
  async getEstimates(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const estimates = await api.getEstimates(token || '', clinicId).catch(() => []);
    return petId ? estimates.filter((e: any) => e.patientId === petId || e.petId === petId) : estimates;
  },

  async addEstimate(estimate: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: '/estimates', method: 'POST', payload: estimate },
      async (clinicId) => {
        await api.addEstimate(token || '', { ...estimate, clinicId });
      },
      undefined
    );
  },

  // Inventory
  async getInventory(): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const items = await api.getInventory(token || '', clinicId).catch(() => []);
    if (!Array.isArray(items)) return [];
    return items.map((item: any) => {
      if (!item || typeof item !== 'object') return item;
      const priceValue = Number(item.price ?? 0);
      const stockValue = Number(item.stock ?? item.stockQty ?? 0);
      const stockQtyValue = Number(item.stockQty ?? item.stock ?? 0);
      return {
        ...item,
        price: Number.isFinite(priceValue) ? priceValue : 0,
        stock: Number.isFinite(stockValue) ? stockValue : 0,
        stockQty: Number.isFinite(stockQtyValue) ? stockQtyValue : 0,
      };
    });
  },

  async setInventory(_: any[]): Promise<void> {
    return;
  },

  async addInventoryItem(item: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: '/inventory', method: 'POST', payload: item },
      async (clinicId) => {
        await api.addInventoryItem(token || '', { ...item, clinicId });
      },
      undefined
    );
  },

  async decrementInventoryStock(itemId: string, quantity: number): Promise<any> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    return api.decrementInventoryStock(token || '', itemId, quantity, clinicId || undefined);
  },

  // Vaccinations
  async getVaccinations(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getVaccinations(token || '', clinicId).catch(() => []);
    return petId ? all.filter((v: any) => v.patientId === petId || v.petId === petId) : all;
  },

  async setVaccinations(_: string, __: any[]): Promise<void> {
    return;
  },

  async addVaccination(v: any): Promise<void> {
    const token = await getToken();
    return withClinicIdOrQueue(
      { endpoint: '/vaccinations', method: 'POST', payload: v },
      async (clinicId) => api.addVaccination(token || '', { ...v, clinicId }) as any,
      undefined as any
    );
  },

  async updateVaccination(id: string, updates: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/vaccinations/${id}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        await api.updateVaccination(token || '', id, { ...updates, clinicId });
      },
      undefined
    );
  },

  async deleteVaccination(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/vaccinations/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteVaccination(token || '', id, clinicId);
      },
      undefined
    );
  },

  // Dewormings
  async getDewormings(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getDewormings(token || '', clinicId).catch(() => []);
    return petId ? all.filter((d: any) => d.patientId === petId || d.petId === petId) : all;
  },

  async addDeworming(d: any): Promise<any> {
    const token = await getToken();
    return withClinicIdOrQueue(
      { endpoint: '/dewormings', method: 'POST', payload: d },
      async (clinicId) => api.addDeworming(token || '', { ...d, clinicId }) as any,
      undefined as any
    );
  },

  async updateDeworming(id: string, updates: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/dewormings/${id}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        await api.updateDeworming(token || '', id, { ...updates, clinicId });
      },
      undefined
    );
  },

  async deleteDeworming(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/dewormings/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteDeworming(token || '', id, clinicId);
      },
      undefined
    );
  },

  // Reminders
  async getReminders(petId?: string): Promise<Reminder[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getReminders(token || '', clinicId).catch(() => []);
    const list = Array.isArray(all) ? all : [];
    const mapped = list.map((r: any) => {
      let title = r.message || r.reminderType || 'Reminder';
      let details: string | undefined;
      let tasks: string[] | undefined;
      let responsibleStaff: string | undefined;
      let time: string | undefined;
      try {
        const parsed = typeof r.message === 'string' ? JSON.parse(r.message) : null;
        if (parsed && typeof parsed === 'object') {
          title = parsed.title || title;
          details = parsed.details;
          tasks = Array.isArray(parsed.tasks) ? parsed.tasks : undefined;
          responsibleStaff = parsed.responsibleStaff;
          time = parsed.time;
        }
      } catch {
        // ignore non-JSON messages
      }
      return {
        id: r.id,
        petId: r.patientId || r.petId || 'general',
        type: (r.reminderType || r.type || 'custom') as Reminder['type'],
        title,
        dueDate: r.reminderDate ? new Date(r.reminderDate).toISOString().split('T')[0] : (r.dueDate || ''),
        completed: r.status === 'completed',
        notificationsEnabled: true,
        responsibleStaff,
        time,
        details,
        tasks,
      } as Reminder;
    });
    return petId ? mapped.filter((r: any) => r.petId === petId) : mapped;
  },

  async getArchivedReminders(petId?: string): Promise<Reminder[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getArchivedReminders(token || '', clinicId).catch(() => []);
    const list = Array.isArray(all) ? all : [];
    const mapped = list.map((r: any) => {
      let title = r.message || r.reminderType || 'Reminder';
      let details: string | undefined;
      let tasks: string[] | undefined;
      let responsibleStaff: string | undefined;
      let time: string | undefined;
      try {
        const parsed = typeof r.message === 'string' ? JSON.parse(r.message) : null;
        if (parsed && typeof parsed === 'object') {
          title = parsed.title || title;
          details = parsed.details;
          tasks = Array.isArray(parsed.tasks) ? parsed.tasks : undefined;
          responsibleStaff = parsed.responsibleStaff;
          time = parsed.time;
        }
      } catch {
        // ignore non-JSON messages
      }
      return {
        id: r.id,
        petId: r.patientId || r.petId || 'general',
        type: (r.reminderType || r.type || 'custom') as Reminder['type'],
        title,
        dueDate: r.reminderDate ? new Date(r.reminderDate).toISOString().split('T')[0] : (r.dueDate || ''),
        completed: r.status === 'completed',
        notificationsEnabled: true,
        responsibleStaff,
        time,
        details,
        tasks,
      } as Reminder;
    });
    return petId ? mapped.filter((r: any) => r.petId === petId) : mapped;
  },

  async addReminder(r: Reminder): Promise<void> {
    const token = await getToken();
    const message = JSON.stringify({
      title: r.title,
      details: r.details,
      tasks: r.tasks || [],
      responsibleStaff: r.responsibleStaff,
      time: r.time,
    });
    const payload = {
      patientId: r.petId || 'general',
      reminderType: r.type || 'custom',
      reminderDate: r.dueDate,
      message,
      status: r.completed ? 'completed' : 'pending',
    };
    await withClinicIdOrQueue(
      { endpoint: '/reminders', method: 'POST', payload },
      async (clinicId) => {
        await api.addReminder(token || '', { ...payload, clinicId });
      },
      undefined
    );
  },

  async updateReminder(id: string, r: Partial<Reminder>): Promise<void> {
    const token = await getToken();
    const message = JSON.stringify({
      title: r.title,
      details: r.details,
      tasks: r.tasks || [],
      responsibleStaff: r.responsibleStaff,
      time: r.time,
    });
    const payload = {
      reminderType: r.type,
      reminderDate: r.dueDate,
      message,
      status: r.completed ? 'completed' : 'pending',
    };
    await withClinicIdOrQueue(
      { endpoint: `/reminders/${id}`, method: 'PUT', payload },
      async (clinicId) => {
        await api.updateReminder(token || '', id, { ...payload, clinicId });
      },
      undefined
    );
  },

  async deleteReminder(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/reminders/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteReminder(token || '', id, clinicId);
      },
      undefined
    );
  },

  async restoreArchivedReminder(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/archived-reminders/${id}/restore`, method: 'POST', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.restoreArchivedReminder(token || '', id, clinicId);
      },
      undefined
    );
  },

  // Staff
  async getStaff(): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    return api.getStaff(token || '', clinicId).catch(() => []);
  },

  async setStaff(_: any[]): Promise<void> {
    return;
  },

  async addStaff(staff: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: '/staff', method: 'POST', payload: staff },
      async (clinicId) => {
        await api.addStaff(token || '', { ...staff, clinicId });
      },
      undefined
    );
  },

  async updateStaff(staffId: string, updates: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/staff/${staffId}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        await api.updateStaff(token || '', staffId, { ...updates, clinicId });
      },
      undefined
    );
  },

  async deleteStaff(staffId: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/staff/${staffId}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteStaff(token || '', staffId, clinicId);
      },
      undefined
    );
  },

  async archivePet(petId: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/pets/${petId}/archive`, method: 'POST', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.archivePet(token || '', petId, clinicId);
      },
      undefined
    );
  },

  async getArchivedPets(): Promise<Pet[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const list = await api.getArchivedPets(token || '', clinicId).catch(() => []);
    return (Array.isArray(list) ? list : []).map((p: any) => normalizePetFromApi(p));
  },

  async getArchivedBills(): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const list = await api.getArchivedBills(token || '', clinicId).catch(() => []);
    return Array.isArray(list) ? list : [];
  },

  async restoreArchivedPet(petId: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/archived-pets/${petId}/restore`, method: 'POST', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.restoreArchivedPet(token || '', petId, clinicId);
      },
      undefined
    );
  },

  async restoreArchivedBill(billId: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/archived-bills/${billId}/restore`, method: 'POST', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.restoreArchivedBill(token || '', billId, clinicId);
      },
      undefined
    );
  },

  // Prescriptions
  async getPrescriptions(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getPrescriptions(token || '', clinicId).catch(() => []);
    return petId ? all.filter((p: any) => p.patientId === petId || p.petId === petId) : all;
  },

  async setPrescriptions(_: string, __: any[]): Promise<void> {
    return;
  },

  async addPrescription(p: Prescription): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: '/prescriptions', method: 'POST', payload: p },
      async (clinicId) => {
        await api.addPrescription(token || '', { ...p, clinicId });
      },
      undefined
    );
  },

  async updatePrescription(id: string, updates: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/prescriptions/${id}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        await api.updatePrescription(token || '', id, { ...updates, clinicId });
      },
      undefined
    );
  },

  async deletePrescription(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/prescriptions/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deletePrescription(token || '', id, clinicId);
      },
      undefined
    );
  },

  async getDiagnoses(petId?: string): Promise<Diagnosis[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getDiagnoses(token || '', clinicId).catch(() => []);
    return petId ? all.filter((d: any) => d.patientId === petId || d.petId === petId) : all;
  },

  async addDiagnosis(diagnosis: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: '/diagnoses', method: 'POST', payload: diagnosis },
      async (clinicId) => {
        await api.addDiagnosis(token || '', { ...diagnosis, clinicId });
      },
      undefined
    );
  },

  async updateDiagnosis(id: string, updates: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/diagnoses/${id}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        await api.updateDiagnosis(token || '', id, { ...updates, clinicId });
      },
      undefined
    );
  },

  async deleteDiagnosis(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/diagnoses/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteDiagnosis(token || '', id, clinicId);
      },
      undefined
    );
  },

  async getProcedures(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getProcedures(token || '', clinicId).catch(() => []);
    return petId ? all.filter((p: any) => p.patientId === petId || p.petId === petId) : all;
  },

  async addProcedure(procedure: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: '/procedures', method: 'POST', payload: procedure },
      async (clinicId) => {
        await api.addProcedure(token || '', { ...procedure, clinicId });
      },
      undefined
    );
  },

  async updateProcedure(id: string, updates: any): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/procedures/${id}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        await api.updateProcedure(token || '', id, { ...updates, clinicId });
      },
      undefined
    );
  },

  async deleteProcedure(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/procedures/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteProcedure(token || '', id, clinicId);
      },
      undefined
    );
  },

  // Chat messages — backend required for authoritative messages
  async getChatMessages(): Promise<ChatMessage[]> {
    return [];
  },

  async setChatMessages(_: ChatMessage[]): Promise<void> {
    return;
  },
};

export default storage;
