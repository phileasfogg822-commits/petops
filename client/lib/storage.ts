import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './api';
import {
  normalizeBillMoney,
  toCents,
  toCentsInt,
  toWireBill,
  toWireDeworming,
  toWireInsurancePolicy,
  toWireInventoryItem,
  toWireVaccination,
} from './money';
import type {
  Doctor,
  Pet,
  Appointment,
  ChatMessage,
  Reminder,
  Broadcast,
  Checkup,
  Prescription,
  Diagnosis,
  InsurancePolicy,
  InsuranceClaim,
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
const BILL_ITEMS_CACHE_KEY = '@petclinic/bill_items_cache';
const ESTIMATE_ITEMS_CACHE_KEY = '@petclinic/estimate_items_cache';
const BILL_RESP_CACHE_KEY = '@petclinic/bill_responsible_cache';
const ESTIMATE_RESP_CACHE_KEY = '@petclinic/estimate_responsible_cache';
const PRESCRIPTIONS_CLEARED_KEY = '@petclinic/prescriptions_cleared';

const billItemsCache: Record<string, any[]> = {};
const estimateItemsCache: Record<string, any[]> = {};
const responsibleCaches: Record<string, Record<string, string>> = {
  [BILL_RESP_CACHE_KEY]: {},
  [ESTIMATE_RESP_CACHE_KEY]: {},
};
const missingClinicQueue: PendingClinicWrite[] = [];

async function readBillItemsCache(): Promise<Record<string, any[]>> {
  return { ...billItemsCache };
}

async function writeBillItemsCache(cache: Record<string, any[]>): Promise<void> {
  Object.keys(billItemsCache).forEach((key) => {
    delete billItemsCache[key];
  });
  Object.assign(billItemsCache, cache);
}

async function upsertBillItemsCache(billId: string | undefined, items: any[] | undefined): Promise<void> {
  if (!billId || !Array.isArray(items)) return;
  const cache = await readBillItemsCache();
  cache[billId] = items;
  await writeBillItemsCache(cache);
}

async function readResponsibleCache(cacheKey: string): Promise<Record<string, string>> {
  return { ...(responsibleCaches[cacheKey] || {}) };
}

async function writeResponsibleCache(cacheKey: string, cache: Record<string, string>): Promise<void> {
  responsibleCaches[cacheKey] = { ...cache };
}

async function upsertResponsibleCache(cacheKey: string, entryId: string | undefined, responsible: string | undefined): Promise<void> {
  if (!entryId || !responsible) return;
  const cache = await readResponsibleCache(cacheKey);
  cache[entryId] = responsible;
  await writeResponsibleCache(cacheKey, cache);
}

async function readEstimateItemsCache(): Promise<Record<string, any[]>> {
  return { ...estimateItemsCache };
}

async function writeEstimateItemsCache(cache: Record<string, any[]>): Promise<void> {
  Object.keys(estimateItemsCache).forEach((key) => {
    delete estimateItemsCache[key];
  });
  Object.assign(estimateItemsCache, cache);
}

async function upsertEstimateItemsCache(estimateId: string | undefined, items: any[] | undefined): Promise<void> {
  if (!estimateId || !Array.isArray(items)) return;
  const cache = await readEstimateItemsCache();
  cache[estimateId] = items;
  await writeEstimateItemsCache(cache);
}

async function readMissingClinicQueue(): Promise<PendingClinicWrite[]> {
  return [...missingClinicQueue];
}

async function writeMissingClinicQueue(items: PendingClinicWrite[]): Promise<void> {
  missingClinicQueue.length = 0;
  missingClinicQueue.push(...items);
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
  console.log("[STORAGE] setCurrentClinicId called with:", clinicId);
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


function normalizeJson<T>(value: any, fallback?: T): T | undefined {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback ?? (value as unknown as T);
    }
  }
  return value as T;
}

function normalizeStringArray(value: any): string[] {
  const parsed = normalizeJson<any>(value, []);
  return Array.isArray(parsed) ? parsed : [];
}

function normalizeArray<T>(value: any): T[] {
  const parsed = normalizeJson<any>(value, []);
  return Array.isArray(parsed) ? parsed : [];
}

function normalizeProcedureFromApi(raw: any) {
  const scheduledAt = raw?.scheduledAt || raw?.scheduled_at;
  const dateFromScheduledAt = scheduledAt
    ? new Date(scheduledAt).toISOString().split('T')[0]
    : undefined;

  const durationRaw = raw?.durationMinutes ?? raw?.duration_minutes;

  const normalizedProcedureItems = normalizeArray(raw?.procedureItems || raw?.procedure_items).map((item: any) => ({
    ...item,
    id: item?.id || item?.inventoryId || item?.inventory_id,
    inventoryId: item?.inventoryId || item?.inventory_id || item?.id,
    name: item?.name || item?.description || 'Procedure',
    category: item?.category || undefined,
    // Procedure items are stored verbatim by the server (no money
    // conversion), so the stored price is already integer cents.
    price: item?.price !== undefined ? toCentsInt(item.price) : (item?.unitPrice !== undefined ? toCentsInt(item.unitPrice) : undefined),
  }));

  return {
    ...raw,
    id: raw?.id || raw?._id || '',
    petId: raw?.patientId || raw?.petId || '',
    name: raw?.name || raw?.procedureName || raw?.procedure || 'Procedure',
    date: raw?.date || dateFromScheduledAt || (raw?.createdAt ? new Date(raw.createdAt).toISOString().split('T')[0] : undefined),
    performedBy: raw?.performedBy || raw?.performed_by || raw?.staffId || undefined,
    category: raw?.category || undefined,
    description: raw?.description || raw?.notes || '',
    followUpNotes: raw?.followUpNotes || raw?.follow_up_notes || '',
    clinicalNotes: raw?.clinicalNotes || raw?.clinical_notes || '',
    procedureItems: normalizedProcedureItems,
    usedInventoryIds: normalizeArray(raw?.usedInventoryIds || raw?.used_inventory_ids),
    durationMinutes: typeof durationRaw === 'string' ? Number(durationRaw) || undefined : durationRaw,
    outcome: raw?.outcome || undefined,
  };
}

function normalizeVaccinationFromApi(raw: any) {
  // Phase B money: top-level cost/adminFee/total come back from the server
  // as INTEGER cents (raw DB values). items[].cost is different — the
  // server stores the items JSON verbatim as submitted, and the client
  // submits decimals on the wire, so stored item costs are decimals and
  // must be converted back to cents here.
  const items = normalizeArray(raw?.items).map((item: any) => ({
    ...item,
    cost: item?.cost !== undefined ? toCents(item.cost) : undefined,
  }));
  const firstItem: any = Array.isArray(items) ? items[0] : undefined;
  const adminDate = raw?.adminDate || raw?.admin_date || raw?.administeredDate || raw?.date;

  return {
    ...raw,
    id: raw?.id || raw?._id || '',
    petId: raw?.patientId || raw?.petId || '',
    vaccineId: raw?.vaccineId || raw?.vaccine_id || firstItem?.vaccineId,
    vaccineName: raw?.vaccineName || raw?.vaccine_name || firstItem?.vaccineName,
    administeredDate: adminDate,
    batchNumber: raw?.batchNumber || raw?.batch,
    expiryDate: raw?.expiryDate,
    injectionSite: raw?.injectionSite,
    notes: raw?.notes || '',
    nextDueDate: raw?.nextDueDate,
    reminderEnabled: raw?.reminderEnabled,
    reminderInterval: raw?.reminderInterval || raw?.reminder_interval,
    customInterval: raw?.customInterval || raw?.custom_interval,
    billable: raw?.billable,
    cost: raw?.cost !== undefined ? toCentsInt(raw.cost) : undefined,
    adminFee: raw?.adminFee !== undefined ? toCentsInt(raw.adminFee) : undefined,
    total: raw?.total !== undefined ? toCentsInt(raw.total) : undefined,
    quantity: raw?.quantity !== undefined ? Number(raw.quantity) : undefined,
    billRef: raw?.billRef || raw?.bill_ref,
    status: raw?.status,
    items,
  };
}

function normalizeDewormingFromApi(raw: any) {
  // Same split as vaccinations: top-level money is INTEGER cents from the
  // DB; items[].cost is stored verbatim as the submitted decimal.
  const items = normalizeArray(raw?.items).map((item: any) => ({
    ...item,
    cost: item?.cost !== undefined ? toCents(item.cost) : undefined,
  }));
  return {
    ...raw,
    id: raw?.id || raw?._id || '',
    petId: raw?.patientId || raw?.petId || '',
    productId: raw?.productId || raw?.product_id || raw?.dewormingId,
    productName: raw?.productName || raw?.product_name || raw?.dewormingName,
    cost: raw?.cost !== undefined ? toCentsInt(raw.cost) : undefined,
    adminFee: raw?.adminFee !== undefined ? toCentsInt(raw.adminFee) : undefined,
    quantity: raw?.quantity !== undefined ? Number(raw.quantity) : undefined,
    items,
  };
}

/**
 * Normalize a POST/PUT bill-ish response to client (cents) units.
 * The bill-level fields come back as DB integers (already cents), but the
 * `items` array on a POST/PUT response is the ECHO of what was submitted
 * (wire decimals) — never trust it; keep the caller's cents items instead.
 */
function normalizeBillResponse(result: any, inputItems?: any[]): any {
  if (!result || typeof result !== 'object') return result;
  const normalized = normalizeBillMoney(result);
  if (Array.isArray(inputItems)) normalized.items = inputItems;
  return normalized;
}

function normalizePetFromApi(raw: any): Pet {
  const speciesRaw = (raw?.species || raw?.petSpecies || 'other') as string;
  const species = (typeof speciesRaw === 'string' ? speciesRaw.toLowerCase() : 'other') as Pet['species'];

  const assignedVet = raw?.assignedVet || (raw?.assignedStaffId ? { id: raw.assignedStaffId } : undefined);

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
    ownerAddressStructured: normalizeJson(raw?.ownerAddressStructured),
    emergencyContact: normalizeJson(raw?.emergencyContact),
    color: raw?.color,
    microchipId: raw?.microchipId,
    neutered: raw?.neutered,
    weight: raw?.weight,
    weightUnit: raw?.weightUnit,
    lastVisit: raw?.lastVisit || raw?.last_visit || undefined,
    nextDueVisit: raw?.nextDueVisit,
    medicalAlerts: normalizeStringArray(raw?.medicalAlerts),
    allergies: normalizeStringArray(raw?.allergies),
    chronicConditions: normalizeStringArray(raw?.chronicConditions),
    behavioralWarnings: normalizeStringArray(raw?.behavioralWarnings),
    vaccinated: raw?.vaccinated,
    dewormingLastDate: raw?.dewormingLastDate,
    dewormingNotes: raw?.dewormingNotes,
    insurance: normalizeJson(raw?.insurance),
    photoUrl: raw?.photoUrl,
    registrationDate: raw?.registrationDate,
    clinic: raw?.clinic,
    assignedVet,
    status: raw?.status || 'active',
    isWalkIn: raw?.isWalkIn || raw?.is_walk_in || false,
  };
}

function serializePetForApi(pet: Partial<Pet>) {
  const { assignedVet, ...rest } = pet as any;
  const assignedStaffId = (pet as any).assignedStaffId || assignedVet?.id;
  const result = {
    ...rest,
    petName: pet.name,
    ownerName: pet.owner,
    ownerPhone: pet.ownerPhone,
    ownerEmail: pet.ownerEmail,
    petNumber: pet.number,
    assignedStaffId,
    isWalkIn: pet.isWalkIn !== undefined ? pet.isWalkIn : false, // Explicitly include isWalkIn
  };
  console.log('[serializePetForApi] Input pet.isWalkIn:', pet.isWalkIn);
  console.log('[serializePetForApi] Output result.isWalkIn:', result.isWalkIn);
  console.log('[serializePetForApi] Full result:', JSON.stringify(result, null, 2));
  return result;
}

async function withClinicIdOrQueue<T>(
  queued: Omit<PendingClinicWrite, 'id' | 'createdAt' | 'attempts'>,
  action: (clinicId: string) => Promise<T>,
  fallback: T
): Promise<T> {
  const clinicId = await resolveClinicId();
  console.log("[STORAGE] withClinicIdOrQueue - resolved clinicId:", clinicId, "for endpoint:", queued.endpoint);
  if (!clinicId) {
    console.log("[STORAGE] No clinicId, queueing request to:", queued.endpoint);
    await enqueueMissingClinicWrite(queued);
    return fallback;
  }
  console.log("[STORAGE] clinicId found, executing action for:", queued.endpoint);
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
    const clinicId = await resolveClinicId();
    const data = await api.getPet(token || '', id, clinicId).catch(() => null);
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
    console.log('[getBills] Called with petId:', petId, 'clinicId:', clinicId);
    if (!clinicId) return [];
    const bills = await api.getBills(token || '', clinicId).catch(() => []);
    console.log('[getBills] Regular bills count:', bills.length);
    const billItemsCache = await readBillItemsCache();
    const billResponsibleCache = await readResponsibleCache(BILL_RESP_CACHE_KEY);
    const normalized = Array.isArray(bills)
      ? bills.map((b: any) => normalizeBillMoney({
          ...b,
          petId: b.petId || b.patientId || b.pet?.id || b.patient?.id,
          items: Array.isArray(b.items) && b.items.length ? b.items : (billItemsCache[b.id] || []),
          responsible: b.responsible || b.staff || b.staffId || b.responsibleStaffId || billResponsibleCache[b.id],
          status: b.status || b.paymentStatus,
          paymentStatus: b.paymentStatus || b.status,
        }))
      : [];
    
    // Include walk-in invoices
    let allBills = normalized;
    try {
      const walkinInvoices = await this.getWalkinInvoices();
      console.log('[getBills] Walk-in invoices count:', walkinInvoices.length);
      if (Array.isArray(walkinInvoices) && walkinInvoices.length > 0) {
        const normalizedWalkin = walkinInvoices.map((w: any) => normalizeBillMoney({
          ...w,
          petId: w.registeredPatientId,
          patientId: w.registeredPatientId,
          items: Array.isArray(w.items) ? w.items : [],
          responsible: w.staffId || w.staff,
          staffId: w.staffId,
          status: w.status,
          paymentStatus: w.status,
          paymentMode: w.paymentMode,
          paidAmount: w.paidAmount,
          balanceAmount: w.balanceAmount,
          discountPercent: w.discountPercent,
          taxPercent: w.taxPercent,
          discount: w.discount,
          tax: w.tax,
          type: 'walkin',
        }));
        console.log('[getBills] Normalized walk-in invoices:', normalizedWalkin.map(w => ({ id: w.id, petId: w.petId })));
        allBills = [...normalized, ...normalizedWalkin];
      }
    } catch (error) {
      console.error('Error including walk-in invoices:', error);
    }
    
    console.log('[getBills] All bills before filter:', allBills.length);
    const result = petId
      ? allBills.filter((b: any) => b.petId === petId || b.patientId === petId)
      : allBills;
    console.log('[getBills] Returning bills count:', result.length, 'for petId:', petId);
    return result;
  },

  async setBills(_: string | any[], __?: any[]): Promise<void> {
    return;
  },

  async addBill(bill: any): Promise<any> {
    const token = await getToken();
    const patientId = bill.patientId || bill.petId || bill.patient?.id || bill.pet?.id;
    // Convert to wire decimals BEFORE queueing/sending: the queued payload
    // is replayed verbatim, so it must already be in wire units.
    const wireBill = toWireBill({ ...bill, patientId });
    const result = await withClinicIdOrQueue(
      { endpoint: '/bills', method: 'POST', payload: wireBill },
      async (clinicId) => {
        const saved = await api.addBill(token || '', { ...wireBill, clinicId });
        return normalizeBillResponse(saved, bill.items);
      },
      { ...bill, patientId }
    );
    const billId = result?.id || bill?.id;
    await upsertBillItemsCache(billId, bill.items);
    await upsertResponsibleCache(BILL_RESP_CACHE_KEY, billId, bill.responsible || bill.staff || bill.staffId);
    return result;
  },

  async updateBill(_id: string, _updates: any): Promise<any> {
    const token = await getToken();
    const wireUpdates = toWireBill(_updates);
    const result = await withClinicIdOrQueue(
      { endpoint: `/bills/${_id}`, method: 'PUT', payload: wireUpdates },
      async (clinicId) => {
        const saved = await api.updateBill(token || '', _id, { ...wireUpdates, clinicId });
        return normalizeBillResponse(saved, _updates?.items);
      },
      _updates
    );
    await upsertBillItemsCache(_id, _updates?.items);
    await upsertResponsibleCache(BILL_RESP_CACHE_KEY, _id, _updates?.responsible || _updates?.staff || _updates?.staffId);
    return result;
  },

  async deleteBill(_id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/bills/${_id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        try {
          await api.deleteBill(token || '', _id, clinicId);
        } catch (error) {
          await api.rawRequest(`/bills/${_id}/archive?clinicId=${encodeURIComponent(clinicId)}`, {
            method: 'POST',
            token: token || '',
          });
        }
      },
      undefined
    );
  },

  // Estimates
  async getEstimates(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const estimates = await api.getEstimates(token || '', clinicId).catch(() => []);
    const estimateItemsCache = await readEstimateItemsCache();
    const estimateResponsibleCache = await readResponsibleCache(ESTIMATE_RESP_CACHE_KEY);
    const normalized = Array.isArray(estimates)
      ? estimates.map((e: any) => normalizeBillMoney({
          ...e,
          items: Array.isArray(e.items) && e.items.length ? e.items : (estimateItemsCache[e.id] || []),
          responsible: e.responsible || e.staff || e.staffId || e.responsibleStaffId || estimateResponsibleCache[e.id],
        }))
      : [];
    
    // Include walk-in estimates
    let allEstimates = normalized;
    try {
      const walkinEstimates = await this.getWalkinEstimates();
      if (Array.isArray(walkinEstimates) && walkinEstimates.length > 0) {
        const normalizedWalkin = walkinEstimates.map((w: any) => normalizeBillMoney({
          ...w,
          petId: w.registeredPatientId,
          patientId: w.registeredPatientId,
          items: Array.isArray(w.items) ? w.items : [],
          responsible: w.staffId || w.staff,
          status: w.status || 'draft',
          type: 'walkin',
        }));
        allEstimates = [...normalized, ...normalizedWalkin];
      }
    } catch (error) {
      console.error('Error including walk-in estimates:', error);
    }
    
    return petId
      ? allEstimates.filter((e: any) => e.patientId === petId || e.petId === petId)
      : allEstimates;
  },

  async addEstimate(estimate: any): Promise<void> {
    const token = await getToken();
    const patientId = estimate.patientId || estimate.petId || estimate.patient?.id || estimate.pet?.id;
    const wireEstimate = toWireBill({ ...estimate, patientId });
    await withClinicIdOrQueue(
      { endpoint: '/estimates', method: 'POST', payload: wireEstimate },
      async (clinicId) => {
        await api.addEstimate(token || '', { ...wireEstimate, clinicId });
      },
      undefined
    );
    const estimateId = estimate?.id;
    await upsertEstimateItemsCache(estimateId, estimate?.items);
    await upsertResponsibleCache(ESTIMATE_RESP_CACHE_KEY, estimateId, estimate?.responsible || estimate?.staff || estimate?.staffId);
  },

  async updateEstimate(id: string, updates: any): Promise<void> {
    const token = await getToken();
    const patientId = updates.patientId || updates.petId || updates.patient?.id || updates.pet?.id;
    const wireUpdates = toWireBill({ ...updates, patientId });
    await withClinicIdOrQueue(
      { endpoint: `/estimates/${id}`, method: 'PUT', payload: wireUpdates },
      async (clinicId) => {
        await api.updateEstimate(token || '', id, { ...wireUpdates, clinicId });
      },
      undefined
    );
    await upsertEstimateItemsCache(id, updates?.items);
    await upsertResponsibleCache(ESTIMATE_RESP_CACHE_KEY, id, updates?.responsible || updates?.staff || updates?.staffId);
  },

  async deleteEstimate(id: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/estimates/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteEstimate(token || '', id, clinicId);
      },
      undefined
    );
  },

  // Walk-in Invoices
  async getWalkinInvoices(): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    try {
      const invoices = await api.rawRequest(`/walkin-invoices?clinicId=${encodeURIComponent(clinicId)}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      return Array.isArray(invoices) ? invoices.map((inv: any) => normalizeBillMoney(inv)) : [];
    } catch (error) {
      console.error('Error fetching walk-in invoices:', error);
      return [];
    }
  },

  async addWalkinInvoice(invoice: any): Promise<any> {
    const token = await getToken();
    const wireInvoice = toWireBill(invoice);
    const result = await withClinicIdOrQueue(
      { endpoint: '/walkin-invoices', method: 'POST', payload: wireInvoice },
      async (clinicId) => {
        const saved = await api.rawRequest('/walkin-invoices', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...wireInvoice, clinicId }),
        });
        return normalizeBillResponse(saved, invoice.items);
      },
      invoice
    );
    return result;
  },

  async updateWalkinInvoice(id: string, updates: any): Promise<any> {
    const token = await getToken();
    const wireUpdates = toWireBill(updates);
    const result = await withClinicIdOrQueue(
      { endpoint: `/walkin-invoices/${id}`, method: 'PUT', payload: wireUpdates },
      async (clinicId) => {
        const saved = await api.rawRequest(`/walkin-invoices/${id}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...wireUpdates, clinicId }),
        });
        return normalizeBillResponse(saved, updates?.items);
      },
      updates
    );
    return result;
  },

  async deleteWalkinInvoice(id: string): Promise<void> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    await withClinicIdOrQueue(
      { endpoint: `/walkin-invoices/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async () => {
        await api.rawRequest(`/walkin-invoices/${id}?clinicId=${encodeURIComponent(clinicId || '')}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      },
      undefined
    );
  },

  // Walk-in Estimates
  async getWalkinEstimates(): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    try {
      const estimates = await api.rawRequest(`/walkin-estimates?clinicId=${encodeURIComponent(clinicId)}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      return Array.isArray(estimates) ? estimates.map((est: any) => normalizeBillMoney(est)) : [];
    } catch (error) {
      console.error('Error fetching walk-in estimates:', error);
      return [];
    }
  },

  async addWalkinEstimate(estimate: any): Promise<any> {
    const token = await getToken();
    const wireEstimate = toWireBill(estimate);
    const result = await withClinicIdOrQueue(
      { endpoint: '/walkin-estimates', method: 'POST', payload: wireEstimate },
      async (clinicId) => {
        const saved = await api.rawRequest('/walkin-estimates', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...wireEstimate, clinicId }),
        });
        return normalizeBillResponse(saved, estimate.items);
      },
      estimate
    );
    return result;
  },

  async updateWalkinEstimate(id: string, updates: any): Promise<any> {
    const token = await getToken();
    const wireUpdates = toWireBill(updates);
    const result = await withClinicIdOrQueue(
      { endpoint: `/walkin-estimates/${id}`, method: 'PUT', payload: wireUpdates },
      async (clinicId) => {
        const saved = await api.rawRequest(`/walkin-estimates/${id}`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...wireUpdates, clinicId }),
        });
        return normalizeBillResponse(saved, updates?.items);
      },
      updates
    );
    return result;
  },

  async deleteWalkinEstimate(id: string): Promise<void> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    await withClinicIdOrQueue(
      { endpoint: `/walkin-estimates/${id}`, method: 'DELETE', appendClinicIdToQuery: true },
      async () => {
        await api.rawRequest(`/walkin-estimates/${id}?clinicId=${encodeURIComponent(clinicId || '')}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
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
      // Server returns INTEGER cents for price; coerce defensively.
      const priceValue = toCentsInt(item.price ?? 0);
      const stockValue = Number(item.stock ?? item.stockQty ?? 0);
      const stockQtyValue = Number(item.stockQty ?? item.stock ?? 0);
      const minStockValue = Number(item.minStock ?? item.min_stock ?? 0);
      return {
        ...item,
        barcode: item.barcode ?? item.bar_code ?? undefined,
        price: Number.isFinite(priceValue) ? priceValue : 0,
        stock: Number.isFinite(stockValue) ? stockValue : 0,
        stockQty: Number.isFinite(stockQtyValue) ? stockQtyValue : 0,
        minStock: Number.isFinite(minStockValue) ? minStockValue : 0,
      };
    });
  },

  async setInventory(_: any[]): Promise<void> {
    return;
  },

  async addInventoryItem(item: any): Promise<any> {
    const token = await getToken();
    const wireItem = toWireInventoryItem(item);
    return withClinicIdOrQueue(
      { endpoint: '/inventory', method: 'POST', payload: wireItem },
      async (clinicId) => {
        const saved = await api.addInventoryItem(token || '', { ...wireItem, clinicId });
        return saved && typeof saved === 'object' && saved.price !== undefined
          ? { ...saved, price: toCentsInt(saved.price) }
          : saved;
      },
      undefined
    );
  },

  async updateInventoryItem(itemId: string, updates: any): Promise<any> {
    const token = await getToken();
    const wireUpdates = toWireInventoryItem(updates);
    return withClinicIdOrQueue(
      { endpoint: `/inventory/${itemId}`, method: 'PUT', payload: wireUpdates },
      async (clinicId) => {
        const saved = await api.updateInventoryItem(token || '', itemId, { ...wireUpdates, clinicId });
        return saved && typeof saved === 'object' && saved.price !== undefined
          ? { ...saved, price: toCentsInt(saved.price) }
          : saved;
      },
      updates
    );
  },

  async deleteInventoryItem(itemId: string): Promise<void> {
    const token = await getToken();
    await withClinicIdOrQueue(
      { endpoint: `/inventory/${itemId}`, method: 'DELETE', appendClinicIdToQuery: true },
      async (clinicId) => {
        await api.deleteInventoryItem(token || '', itemId, clinicId);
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
    const normalized = (Array.isArray(all) ? all : []).map((v: any) => normalizeVaccinationFromApi(v));
    return petId ? normalized.filter((v: any) => v.petId === petId) : normalized;
  },

  async setVaccinations(_: string, __: any[]): Promise<void> {
    return;
  },

  async addVaccination(v: any): Promise<any> {
    const token = await getToken();
    const wireVaccination = toWireVaccination(v);
    return withClinicIdOrQueue(
      { endpoint: '/vaccinations', method: 'POST', payload: wireVaccination },
      async (clinicId) => {
        const saved = await api.addVaccination(token || '', { ...wireVaccination, clinicId });
        return normalizeVaccinationFromApi(saved);
      },
      undefined as any
    );
  },

  async updateVaccination(id: string, updates: any): Promise<any> {
    const token = await getToken();
    const wireUpdates = toWireVaccination(updates);
    return withClinicIdOrQueue(
      { endpoint: `/vaccinations/${id}`, method: 'PUT', payload: wireUpdates },
      async (clinicId) => {
        const saved = await api.updateVaccination(token || '', id, { ...wireUpdates, clinicId });
        return normalizeVaccinationFromApi(saved);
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
    const normalized = (Array.isArray(all) ? all : []).map((d: any) => normalizeDewormingFromApi(d));
    return petId ? normalized.filter((d: any) => d.patientId === petId || d.petId === petId) : normalized;
  },

  async addDeworming(d: any): Promise<any> {
    const token = await getToken();
    const wireDeworming = toWireDeworming(d);
    return withClinicIdOrQueue(
      { endpoint: '/dewormings', method: 'POST', payload: wireDeworming },
      async (clinicId) => {
        const saved = await api.addDeworming(token || '', { ...wireDeworming, clinicId }) as any;
        return normalizeDewormingFromApi(saved);
      },
      undefined as any
    );
  },

  async updateDeworming(id: string, updates: any): Promise<void> {
    const token = await getToken();
    const wireUpdates = toWireDeworming(updates);
    await withClinicIdOrQueue(
      { endpoint: `/dewormings/${id}`, method: 'PUT', payload: wireUpdates },
      async (clinicId) => {
        await api.updateDeworming(token || '', id, { ...wireUpdates, clinicId });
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
      const tomorrowFlag = r.tomorrow === true || r.tomorrow === 'true' || r.tomorrow === 1;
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
        tomorrow: tomorrowFlag,
        responsibleStaff,
        time,
        details,
        tasks,
      } as Reminder;
    });
    return petId ? mapped.filter((r: any) => r.petId === petId) : mapped;
  },

  // Broadcasts / Notifications
  async getBroadcasts(): Promise<Broadcast[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getBroadcasts(token || '', clinicId).catch(() => []);
    if (!Array.isArray(all)) return [];
    
    const now = new Date();
    return all
      .filter((b: any) => {
        if (!b.active) return false;
        if (b.startDate && new Date(b.startDate) > now) return false;
        if (b.endDate && new Date(b.endDate) < now) return false;
        return true;
      })
      .map((b: any) => ({
        id: b.id,
        clinicId: b.clinicId,
        title: b.title,
        description: b.description,
        imageUrl: b.imageUrl || b.image_url,
        type: b.type || 'announcement',
        startDate: b.startDate || b.start_date,
        endDate: b.endDate || b.end_date,
        active: b.active !== false,
        createdAt: b.createdAt || b.created_at,
        updatedAt: b.updatedAt || b.updated_at,
      })) as Broadcast[];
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
      const tomorrowFlag = r.tomorrow === true || r.tomorrow === 'true' || r.tomorrow === 1;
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
        tomorrow: tomorrowFlag,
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
      tomorrow: r.tomorrow ?? false,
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
    const payload: Record<string, any> = {
      reminderType: r.type,
      reminderDate: r.dueDate,
      message,
      status: r.completed === undefined ? undefined : (r.completed ? 'completed' : 'pending'),
      tomorrow: r.tomorrow,
    };
    Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);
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
    return Array.isArray(list) ? list.map((b: any) => normalizeBillMoney(b)) : [];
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

  async isPrescriptionsCleared(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(PRESCRIPTIONS_CLEARED_KEY);
      return value === 'true';
    } catch {
      return false;
    }
  },

  async setPrescriptionsClearedFlag(): Promise<void> {
    try {
      await AsyncStorage.setItem(PRESCRIPTIONS_CLEARED_KEY, 'true');
    } catch (error) {
      console.warn('Failed to set prescriptions cleared flag:', error);
    }
  },

  async clearPrescriptions(): Promise<void> {
    return;
  },

  // Prescriptions
  async getPrescriptions(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return [];
    const all = await api.getPrescriptions(token || '', clinicId).catch(() => []);
    const normalized = (Array.isArray(all) ? all : []).map((p: any) => ({
      ...p,
      date: p.date || p.prescriptionDate || (p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : undefined),
      prescribedBy: p.prescribedBy || p.staffId || undefined,
      linkedDiagnosisId: p.linkedDiagnosisId || p.diagnosis || undefined,
      instructions: p.instructions || p.notes || '',
      medications: normalizeArray(p.medications),
    }));
    return petId ? normalized.filter((p: any) => p.patientId === petId || p.petId === petId) : normalized;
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
    const normalized = (Array.isArray(all) ? all : []).map((d: any) => ({
      ...d,
      subjective: normalizeJson(d.subjective),
      objective: normalizeJson(d.objective),
      differentials: normalizeStringArray(d.differentials),
      attachments: normalizeArray(d.attachments),
    }));
    return petId ? normalized.filter((d: any) => d.patientId === petId || d.petId === petId) : normalized;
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
    const normalized = (Array.isArray(all) ? all : []).map((p: any) => normalizeProcedureFromApi(p));
    return petId ? normalized.filter((p: any) => p.petId === petId) : normalized;
  },

  async addProcedure(procedure: any): Promise<any> {
    const token = await getToken();
    return withClinicIdOrQueue(
      { endpoint: '/procedures', method: 'POST', payload: procedure },
      async (clinicId) => {
        const saved = await api.addProcedure(token || '', { ...procedure, clinicId });
        return normalizeProcedureFromApi(saved);
      },
      undefined
    );
  },

  async updateProcedure(id: string, updates: any): Promise<any> {
    const token = await getToken();
    return withClinicIdOrQueue(
      { endpoint: `/procedures/${id}`, method: 'PUT', payload: updates },
      async (clinicId) => {
        const saved = await api.updateProcedure(token || '', id, { ...updates, clinicId });
        return normalizeProcedureFromApi(saved);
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

  async getInsurancePolicies(petId: string): Promise<InsurancePolicy[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId || !petId) return [];
    const rows = await api.getInsurancePolicies(token || '', clinicId, petId).catch(() => []);
    return (Array.isArray(rows) ? rows : []).map((row: any) => ({
      id: row.id,
      petId: row.pet_id || row.petId,
      providerName: row.provider_name || row.providerName,
      policyNumber: row.policy_number || row.policyNumber,
      coverageType: row.coverage_type || row.coverageType,
      startDate: row.start_date || row.startDate,
      endDate: row.end_date || row.endDate,
      claimContactEmail: row.claim_contact_email || row.claimContactEmail,
      policyDocumentUrl: row.policy_document_url || row.policyDocumentUrl,
      attachments: normalizeArray(row.attachments),
      notes: row.notes,
      // Server returns INTEGER cents (deductible/limit) and INTEGER
      // hundredths (co-pay percent).
      deductibleAmount: row.deductible_amount !== undefined && row.deductible_amount !== null ? toCentsInt(row.deductible_amount) : undefined,
      annualLimit: row.annual_limit !== undefined && row.annual_limit !== null ? toCentsInt(row.annual_limit) : undefined,
      coPayPercentage: row.co_pay_percentage !== undefined && row.co_pay_percentage !== null ? toCentsInt(row.co_pay_percentage) : undefined,
      activeStatus: row.active_status ?? row.activeStatus,
      createdAt: row.created_at || row.createdAt,
      updatedAt: row.updated_at || row.updatedAt,
    }));
  },

  async getActiveInsurancePolicy(petId: string): Promise<InsurancePolicy | null> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId || !petId) return null;
    const row = await api.getActiveInsurancePolicy(token || '', clinicId, petId).catch(() => null);
    if (!row) return null;
    return {
      id: row.id,
      petId: row.pet_id || row.petId,
      providerName: row.provider_name || row.providerName,
      policyNumber: row.policy_number || row.policyNumber,
      coverageType: row.coverage_type || row.coverageType,
      startDate: row.start_date || row.startDate,
      endDate: row.end_date || row.endDate,
      claimContactEmail: row.claim_contact_email || row.claimContactEmail,
      policyDocumentUrl: row.policy_document_url || row.policyDocumentUrl,
      attachments: normalizeArray(row.attachments),
      notes: row.notes,
      deductibleAmount: row.deductible_amount !== undefined && row.deductible_amount !== null ? toCentsInt(row.deductible_amount) : undefined,
      annualLimit: row.annual_limit !== undefined && row.annual_limit !== null ? toCentsInt(row.annual_limit) : undefined,
      coPayPercentage: row.co_pay_percentage !== undefined && row.co_pay_percentage !== null ? toCentsInt(row.co_pay_percentage) : undefined,
      activeStatus: row.active_status ?? row.activeStatus,
      createdAt: row.created_at || row.createdAt,
      updatedAt: row.updated_at || row.updatedAt,
    };
  },

  async saveInsurancePolicy(policy: Partial<InsurancePolicy> & { petId: string; providerName: string; policyNumber: string }): Promise<InsurancePolicy | null> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) return null;
    // Convert cents/hundredths to wire decimals before sending.
    const payload = toWireInsurancePolicy({
      clinicId,
      petId: policy.petId,
      providerName: policy.providerName,
      policyNumber: policy.policyNumber,
      coverageType: policy.coverageType,
      startDate: policy.startDate,
      endDate: policy.endDate,
      claimContactEmail: policy.claimContactEmail,
      policyDocumentUrl: policy.policyDocumentUrl,
      attachments: policy.attachments,
      notes: policy.notes,
      deductibleAmount: policy.deductibleAmount,
      annualLimit: policy.annualLimit,
      coPayPercentage: policy.coPayPercentage,
      activeStatus: policy.activeStatus !== false,
    });

    const saved = policy.id
      ? await api.updateInsurancePolicy(token || '', policy.id, payload)
      : await api.addInsurancePolicy(token || '', payload);

    return {
      id: saved.id,
      petId: saved.pet_id || saved.petId,
      providerName: saved.provider_name || saved.providerName,
      policyNumber: saved.policy_number || saved.policyNumber,
      coverageType: saved.coverage_type || saved.coverageType,
      startDate: saved.start_date || saved.startDate,
      endDate: saved.end_date || saved.endDate,
      claimContactEmail: saved.claim_contact_email || saved.claimContactEmail,
      policyDocumentUrl: saved.policy_document_url || saved.policyDocumentUrl,
      attachments: normalizeArray(saved.attachments),
      notes: saved.notes,
      deductibleAmount: saved.deductible_amount !== undefined && saved.deductible_amount !== null ? toCentsInt(saved.deductible_amount) : undefined,
      annualLimit: saved.annual_limit !== undefined && saved.annual_limit !== null ? toCentsInt(saved.annual_limit) : undefined,
      coPayPercentage: saved.co_pay_percentage !== undefined && saved.co_pay_percentage !== null ? toCentsInt(saved.co_pay_percentage) : undefined,
      activeStatus: saved.active_status ?? saved.activeStatus,
      createdAt: saved.created_at || saved.createdAt,
      updatedAt: saved.updated_at || saved.updatedAt,
    };
  },

  async uploadInsurancePolicyDocument(
    insuranceId: string,
    fileName: string,
    fileData: string,
    mimeType: string,
  ): Promise<{ id?: string; documentUrl: string; mimeType?: string; fileName?: string; createdAt?: string } | null> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId || !insuranceId) return null;
    const response = await api.uploadInsurancePolicyDocument(token || '', insuranceId, {
      clinicId,
      fileName,
      fileData,
      mimeType,
    });
    return response || null;
  },

  async getInsurancePolicyDocuments(
    insuranceId: string,
  ): Promise<Array<{ id: string; fileName: string; mimeType?: string; documentUrl: string; createdAt?: string }>> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId || !insuranceId) return [];
    const rows = await api.getInsurancePolicyDocuments(token || '', insuranceId, clinicId).catch(() => []);
    return (Array.isArray(rows) ? rows : []).map((row: any) => ({
      id: row.id,
      fileName: row.file_name || row.fileName || 'Attachment',
      mimeType: row.mime_type || row.mimeType,
      documentUrl: row.document_url || row.documentUrl,
      createdAt: row.created_at || row.createdAt,
    }));
  },

  async deleteInsurancePolicyDocument(insuranceId: string, documentId: string): Promise<boolean> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId || !insuranceId || !documentId) return false;
    await api.deleteInsurancePolicyDocument(token || '', insuranceId, documentId, clinicId);
    return true;
  },

  async getInsuranceClaims(petId: string): Promise<InsuranceClaim[]> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId || !petId) return [];
    const rows = await api.getInsuranceClaims(token || '', clinicId, petId).catch(() => []);
    return (Array.isArray(rows) ? rows : []).map((row: any) => ({
      id: row.id,
      petId: row.pet_id || row.petId,
      visitId: row.visit_id || row.visitId,
      insuranceId: row.insurance_id || row.insuranceId,
      billId: row.bill_id || row.billId,
      claimDate: row.claim_date || row.claimDate,
      // Server returns INTEGER cents.
      claimAmount: row.claim_amount !== undefined && row.claim_amount !== null ? toCentsInt(row.claim_amount) : 0,
      claimStatus: row.claim_status || row.claimStatus,
      claimDocumentUrl: row.claim_document_url || row.claimDocumentUrl,
      createdAt: row.created_at || row.createdAt,
    }));
  },

  async generateInsuranceClaimFromBill(petId: string, billId: string): Promise<any> {
    const token = await getToken();
    const clinicId = await resolveClinicId();
    if (!clinicId) throw new Error('Missing clinicId');
    return api.generateInsuranceClaimFromBill(token || '', { clinicId, petId, billId });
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
