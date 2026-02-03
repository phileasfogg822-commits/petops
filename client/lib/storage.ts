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

export function setCurrentClinicId(clinicId: string | null) {
  currentClinicId = clinicId;
}

export function getCurrentClinicId(): string | null {
  return currentClinicId;
}

async function getToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem('authToken');
  } catch {
    return null;
  }
}

/**
 * Online-only storage proxy
 * - All clinic operational data is fetched from and written to the backend via `api`.
 * - No AsyncStorage writes for clinic data are performed.
 * - Small compatibility helpers for `doctor` are retained but should not be used as SSoT.
 */
export const storage = {
  // Auth/doctor helpers (compatibility only)
  async getDoctor(): Promise<Doctor | null> {
    try {
      const data = await AsyncStorage.getItem('doctor');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async setDoctor(doctor: Doctor): Promise<void> {
    try {
      await AsyncStorage.setItem('doctor', JSON.stringify(doctor));
    } catch {
      // ignore
    }
  },

  // Clear clinic-local data - no-op now (no local clinic cache)
  async clearClinicData(_: string): Promise<void> {
    return;
  },

  // Pets
  async getPets(): Promise<Pet[]> {
    const token = await getToken();
    const clinicId = currentClinicId || undefined;
    return api.getPets(token || '', clinicId).catch(() => []);
  },

  async getPet(id?: string): Promise<Pet | null> {
    if (!id) return null;
    const token = await getToken();
    return api.getPet(token || '', id).catch(() => null);
  },

  async setPets(_: Pet[]): Promise<void> {
    // Intentionally no-op: backend is authoritative
    return;
  },

  async addPet(pet: Pet): Promise<void> {
    const token = await getToken();
    await api.addPet(token || '', pet);
  },

  async updatePet(id: string, updates: Partial<Pet>): Promise<void> {
    const token = await getToken();
    await api.updatePet(token || '', id, updates);
  },

  // Appointments
  async getAppointments(): Promise<Appointment[]> {
    const token = await getToken();
    return api.getAppointments(token || '').catch(() => []);
  },

  async setAppointments(_: Appointment[]): Promise<void> {
    return;
  },

  async addAppointment(appointment: Appointment): Promise<void> {
    const token = await getToken();
    await api.addAppointment(token || '', appointment);
  },

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<void> {
    const token = await getToken();
    await api.updateAppointment(token || '', id, updates);
  },

  // Bills
  async getBills(petId?: string): Promise<any[]> {
    const token = await getToken();
    const clinicId = currentClinicId || undefined;
    const bills = await api.getBills(token || '', clinicId).catch(() => []);
    return petId ? bills.filter((b: any) => b.petId === petId) : bills;
  },

  async setBills(_: string | any[], __?: any[]): Promise<void> {
    return;
  },

  async addBill(bill: any): Promise<void> {
    const token = await getToken();
    await api.addBill(token || '', bill);
  },

  async updateBill(_id: string, _updates: any): Promise<void> {
    throw new Error('updateBill is not implemented on backend.');
  },

  async deleteBill(_id: string): Promise<void> {
    throw new Error('deleteBill not implemented on backend.');
  },

  // Estimates
  async getEstimates(petId?: string): Promise<any[]> {
    const all = await this.getBills();
    return petId ? all.filter((b) => b.petId === petId && b.type === 'estimate') : all.filter((b) => b.type === 'estimate');
  },

  async addEstimate(estimate: any): Promise<void> {
    await this.addBill({ ...estimate, type: 'estimate' });
  },

  // Inventory
  async getInventory(): Promise<any[]> {
    const token = await getToken();
    const clinicId = currentClinicId || undefined;
    return api.getInventory(token || '', clinicId).catch(() => []);
  },

  async setInventory(_: any[]): Promise<void> {
    return;
  },

  async addInventoryItem(item: any): Promise<void> {
    const token = await getToken();
    await api.addInventoryItem(token || '', item);
  },

  async decrementInventoryStock(itemId: string, quantity: number): Promise<any> {
    const token = await getToken();
    return api.decrementInventoryStock(token || '', itemId, quantity);
  },

  // Vaccinations
  async getVaccinations(petId?: string): Promise<any[]> {
    const token = await getToken();
    return api.getVaccinations(token || '', petId).catch(() => []);
  },

  async setVaccinations(_: string, __: any[]): Promise<void> {
    return;
  },

  async addVaccination(v: any): Promise<void> {
    const token = await getToken();
    await api.addVaccination(token || '', v);
  },

  async updateVaccination(id: string, updates: any): Promise<void> {
    const token = await getToken();
    await api.updateVaccination(token || '', id, updates);
  },

  // Dewormings
  async getDewormings(petId?: string): Promise<any[]> {
    const token = await getToken();
    return api.getDewormings(token || '', petId).catch(() => []);
  },

  async addDeworming(d: any): Promise<void> {
    const token = await getToken();
    await api.addDeworming(token || '', d);
  },

  async updateDeworming(id: string, updates: any): Promise<void> {
    const token = await getToken();
    await api.updateDeworming(token || '', id, updates);
  },

  // Reminders
  async getReminders(petId?: string): Promise<Reminder[]> {
    const token = await getToken();
    return api.getReminders(token || '', petId).catch(() => []);
  },

  async addReminder(r: Reminder): Promise<void> {
    const token = await getToken();
    await api.addReminder(token || '', r);
  },

  // Staff
  async getStaff(): Promise<any[]> {
    const token = await getToken();
    return api.getStaff(token || '').catch(() => []);
  },

  async setStaff(_: any[]): Promise<void> {
    return;
  },

  async addStaff(staff: any): Promise<void> {
    const token = await getToken();
    await api.addStaff(token || '', staff);
  },

  async updateStaff(staffId: string, updates: any): Promise<void> {
    const token = await getToken();
    await api.updateStaff(token || '', staffId, updates);
  },

  async deleteStaff(staffId: string): Promise<void> {
    const token = await getToken();
    await api.deleteStaff(token || '', staffId);
  },

  // Prescriptions
  async getPrescriptions(petId?: string): Promise<any[]> {
    const token = await getToken();
    return api.getPrescriptions(token || '', currentClinicId || undefined).catch(() => []);
  },

  async addPrescription(p: Prescription): Promise<void> {
    const token = await getToken();
    await api.addPrescription(token || '', p);
  },

  async getDiagnoses(_petId?: string): Promise<Diagnosis[]> {
    return [];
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

// Current clinic context - used to namespace all storage keys
let currentClinicId: string | null = null;

/**
 * Set the current clinic ID for storage isolation
 * Must be called after login and before accessing clinic data
 */
export function setCurrentClinicId(clinicId: string | null) {
  currentClinicId = clinicId;
}

/**
 * Get the current clinic ID
 */
export function getCurrentClinicId(): string | null {
  return currentClinicId;
}

/**
 * Create clinic-namespaced storage key
 * Ensures data from different clinics is never mixed
 */
function makeClinicKey(baseKey: string, clinicId?: string): string {
  const id = clinicId || currentClinicId;
  if (!id) {
    console.warn(`⚠️  No clinic ID set for storage key: ${baseKey}`);
    return baseKey; // Fallback to non-namespaced key (only for auth/doctor which are per-login)
  }
  return `@petclinic/${id}/${baseKey}`;
}

const STORAGE_KEYS = {
  // Auth keys - NOT clinic-namespaced (used during login before clinic context)
  AUTH_TOKEN: '@petclinic/auth_token',
  IS_LOGGED_IN: '@petclinic/is_logged_in',
  DOCTOR: '@petclinic/doctor',
  
  // Clinic-namespaced keys (will be suffixed with clinic ID at runtime)
  PETS: 'pets',
  APPOINTMENTS: 'appointments',
  BILLS: 'bills',
  CHAT_MESSAGES: 'chat_messages',
  REMINDERS: 'reminders',
  CHECKUPS: 'checkups',
  PRESCRIPTIONS: 'prescriptions',
  PRESCRIPTIONS_CLEARED: 'prescriptions_cleared_once',
  DIAGNOSES: 'diagnoses',
  STAFF: 'staff',
  PROCEDURES: 'procedures',
  VACCINATIONS: 'vaccinations',
  DEWORMINGS: 'dewormings',
  INVENTORY: 'inventory',
};

export const storage = {
  // Detect web runtime — web app should use only online database
  // (window exists and has location)
  async getDoctor(): Promise<Doctor | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DOCTOR);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  async setDoctor(doctor: Doctor): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.DOCTOR, JSON.stringify(doctor));
  },

  async getPets(): Promise<Pet[]> {
    // Web: fetch from API directly
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const clinicId = currentClinicId || undefined;
        const res = await api.getPets(token || '', clinicId);
        return res || [];
      } catch (e) {
        console.error('storage.getPets (web) error:', e);
        return [];
      }
    }

    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.PETS));
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async getPet(id?: string): Promise<Pet | null> {
    if (!id) return null;
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const pet = await api.getPet(token || '', id);
        return pet || null;
      } catch (e) {
        console.error('storage.getPet (web) error:', e);
        return null;
      }
    }

    try {
      const pets = await this.getPets();
      return pets.find((p) => p.id === id) || null;
    } catch {
      return null;
    }
  },

  async setPets(pets: Pet[]): Promise<void> {
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      // No local caching in web: no-op
      return;
    }
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.PETS), JSON.stringify(pets));
  },

  async addPet(pet: Pet): Promise<void> {
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        await api.addPet(token || '', pet);
        return;
      } catch (e) {
        console.error('storage.addPet (web) error:', e);
        return;
      }
    }

    const pets = await this.getPets();
    pets.push(pet);
    await this.setPets(pets);
  },

  async updatePet(id: string, updates: Partial<Pet>): Promise<void> {
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        await api.updatePet(token || '', id, updates);
        return;
      } catch (e) {
        console.error('storage.updatePet (web) error:', e);
        return;
      }
    }

    const pets = await this.getPets();
    const index = pets.findIndex((p) => p.id === id);
    if (index !== -1) {
      pets[index] = { ...pets[index], ...updates };
      await this.setPets(pets);
    }
  },

  async getAppointments(): Promise<Appointment[]> {
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const clinicId = currentClinicId || undefined;
        const res = await api.getAppointments(token || '', undefined);
        return res || [];
      } catch (e) {
        console.error('storage.getAppointments (web) error:', e);
        return [];
      }
    }

    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.APPOINTMENTS));
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async getBills(petId?: string): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.BILLS));
      const bills: any[] = data ? JSON.parse(data) : [];
      
      console.log('📖 getBills - RAW data from storage, first bill:', {
        id: bills[0]?.id,
        paymentStatus: bills[0]?.paymentStatus,
        paidAmount: bills[0]?.paidAmount,
        balanceAmount: bills[0]?.balanceAmount,
        total: bills[0]?.total,
        allKeys: bills[0] ? Object.keys(bills[0]) : [],
      });
      
      // Normalize bills to ensure payment fields exist
      const normalized = bills.map((b: any) => ({
        ...b,
        paymentStatus: b.paymentStatus || b.status || 'issued',
        paidAmount: b.paidAmount ?? 0,
        balanceAmount: b.balanceAmount ?? (b.total - (b.paidAmount || 0)),
      }));
      
      const result = petId ? normalized.filter((b) => b.petId === petId) : normalized;
      
      // Log the first bill after normalization
      if (result.length > 0) {
        console.log('📖 getBills - AFTER normalization, first bill:', {
          billId: result[0].id,
          paymentStatus: result[0].paymentStatus,
          paidAmount: result[0].paidAmount,
          balanceAmount: result[0].balanceAmount,
          total: result[0].total,
        });
      }
      
      return result;
    } catch (e) {
      console.error('❌ getBills error:', e);
      return [];
    }
  },

  // Accept either (petId, bills) to merge bills for a pet, or (bills) to replace all bills
  async setBills(petIdOrBills: string | any[], billsArg?: any[]): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.BILLS));
    const all: any[] = data ? JSON.parse(data) : [];

    if (Array.isArray(petIdOrBills) && billsArg === undefined) {
      // Called as setBills(bills) -> replace all bills
      await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.BILLS), JSON.stringify(petIdOrBills));
      return;
    }

    const petId = typeof petIdOrBills === 'string' ? petIdOrBills : '';
    const bills = billsArg || [];
    const other = all.filter((b) => b.petId !== petId);
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.BILLS), JSON.stringify([...other, ...bills]));
  },

  async addBill(bill: any): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.BILLS));
    const bills: any[] = data ? JSON.parse(data) : [];
    bills.push(bill);
    console.log('💾 addBill - storing bill to AsyncStorage:', {
      billId: bill.id,
      paymentStatus: bill.paymentStatus,
      paidAmount: bill.paidAmount,
      balanceAmount: bill.balanceAmount,
      total: bill.total,
    });
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.BILLS), JSON.stringify(bills));
    console.log('✅ addBill - bill stored successfully');
  },

  async updateBill(id: string, updates: any): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.BILLS));
    const bills: any[] = data ? JSON.parse(data) : [];
    const index = bills.findIndex((b) => b.id === id);
    console.log('💾 updateBill - updating bill:', {
      billId: id,
      paymentStatus: updates.paymentStatus,
      paidAmount: updates.paidAmount,
      balanceAmount: updates.balanceAmount,
      total: updates.total,
    });
    if (index !== -1) {
      bills[index] = { ...bills[index], ...updates };
      console.log('📝 updateBill - BEFORE storage.setItem, bills[index] is:', {
        id: bills[index].id,
        paymentStatus: bills[index].paymentStatus,
        paidAmount: bills[index].paidAmount,
        balanceAmount: bills[index].balanceAmount,
        total: bills[index].total,
      });
      await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.BILLS), JSON.stringify(bills));
      
      // Verify it was actually saved
      const verify = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.BILLS));
      const verifyBills: any[] = verify ? JSON.parse(verify) : [];
      const verifyBill = verifyBills.find((b) => b.id === id);
      console.log('✅ updateBill - AFTER storage.setItem, verified bill is:', {
        id: verifyBill?.id,
        paymentStatus: verifyBill?.paymentStatus,
        paidAmount: verifyBill?.paidAmount,
        balanceAmount: verifyBill?.balanceAmount,
        total: verifyBill?.total,
      });
    }
  },

  // Estimates (separate from actual bills)
  async getEstimates(petId?: string): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.BILLS + ':estimates'));
      const estimates: any[] = data ? JSON.parse(data) : [];
      return petId ? estimates.filter((b) => b.petId === petId) : estimates;
    } catch {
      return [];
    }
  },

  async addEstimate(estimate: any): Promise<void> {
    const key = makeClinicKey(STORAGE_KEYS.BILLS + ':estimates');
    const data = await AsyncStorage.getItem(key);
    const arr: any[] = data ? JSON.parse(data) : [];
    arr.push(estimate);
    await AsyncStorage.setItem(key, JSON.stringify(arr));
  },

  async updateEstimate(id: string, updates: any): Promise<void> {
    const key = makeClinicKey(STORAGE_KEYS.BILLS + ':estimates');
    const data = await AsyncStorage.getItem(key);
    const arr: any[] = data ? JSON.parse(data) : [];
    const index = arr.findIndex((b) => b.id === id);
    if (index !== -1) {
      arr[index] = { ...arr[index], ...updates };
      await AsyncStorage.setItem(key, JSON.stringify(arr));
    }
  },

  async deleteBill(id: string): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.BILLS));
    const bills: any[] = data ? JSON.parse(data) : [];
    const filtered = bills.filter((b) => b.id !== id);
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.BILLS), JSON.stringify(filtered));
  },

  async deleteEstimate(id: string): Promise<void> {
    const key = makeClinicKey(STORAGE_KEYS.BILLS + ':estimates');
    const data = await AsyncStorage.getItem(key);
    const arr: any[] = data ? JSON.parse(data) : [];
    const filtered = arr.filter((b) => b.id !== id);
    await AsyncStorage.setItem(key, JSON.stringify(filtered));
  },

  async setAppointments(appointments: Appointment[]): Promise<void> {
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) return; // web has no local caching
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.APPOINTMENTS), JSON.stringify(appointments));
  },

  async addAppointment(appointment: Appointment): Promise<void> {
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        await api.addAppointment(token || '', appointment);
        return;
      } catch (e) {
        console.error('storage.addAppointment (web) error:', e);
        return;
      }
    }

    const appointments = await this.getAppointments();
    appointments.push(appointment);
    await this.setAppointments(appointments);
  },

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<void> {
    const isWeb = typeof window !== 'undefined' && !!(window as any).location;
    if (isWeb) {
      try {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        await api.updateAppointment(token || '', id, updates);
        return;
      } catch (e) {
        console.error('storage.updateAppointment (web) error:', e);
        return;
      }
    }

    const appointments = await this.getAppointments();
    const index = appointments.findIndex((a) => a.id === id);
    if (index !== -1) {
      appointments[index] = { ...appointments[index], ...updates };
      await this.setAppointments(appointments);
    }
  },

  async getChatMessages(): Promise<ChatMessage[]> {
    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.CHAT_MESSAGES));
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setChatMessages(messages: ChatMessage[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(messages));
  },

  async addChatMessage(message: ChatMessage): Promise<void> {
    const messages = await this.getChatMessages();
    messages.push(message);
    await this.setChatMessages(messages);
  },

  async clearChatMessages(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.CHAT_MESSAGES);
  },

  async getReminders(): Promise<Reminder[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.REMINDERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setReminders(reminders: Reminder[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  },

  async addReminder(reminder: Reminder): Promise<void> {
    const reminders = await this.getReminders();
    reminders.push(reminder);
    await this.setReminders(reminders);
  },

  async getCheckups(petId?: string): Promise<Checkup[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CHECKUPS);
      const checkups: Checkup[] = data ? JSON.parse(data) : [];
      return petId ? checkups.filter((c) => c.petId === petId) : checkups;
    } catch {
      return [];
    }
  },

  async setCheckups(petId: string, checkups: Checkup[]): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CHECKUPS);
    const allCheckups: Checkup[] = data ? JSON.parse(data) : [];
    const otherCheckups = allCheckups.filter((c) => c.petId !== petId);
    await AsyncStorage.setItem(
      STORAGE_KEYS.CHECKUPS,
      JSON.stringify([...otherCheckups, ...checkups]),
    );
  },

  async addCheckup(checkup: Checkup): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CHECKUPS);
    const checkups: Checkup[] = data ? JSON.parse(data) : [];
    checkups.push(checkup);
    await AsyncStorage.setItem(STORAGE_KEYS.CHECKUPS, JSON.stringify(checkups));
  },

  async getPrescriptions(petId?: string): Promise<Prescription[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
      const prescriptions: Prescription[] = data ? JSON.parse(data) : [];
      return petId ? prescriptions.filter((p) => p.petId === petId) : prescriptions;
    } catch {
      return [];
    }
  },

  async setPrescriptions(petId: string, prescriptions: Prescription[]): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
    const allPrescriptions: Prescription[] = data ? JSON.parse(data) : [];
    const otherPrescriptions = allPrescriptions.filter((p) => p.petId !== petId);
    await AsyncStorage.setItem(
      STORAGE_KEYS.PRESCRIPTIONS,
      JSON.stringify([...otherPrescriptions, ...prescriptions]),
    );
  },

  async addPrescription(prescription: Prescription): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
    const prescriptions: Prescription[] = data ? JSON.parse(data) : [];
    prescriptions.push(prescription);
    await AsyncStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS, JSON.stringify(prescriptions));
  },

  async updatePrescription(id: string, updates: Partial<Prescription>): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
    const prescriptions: Prescription[] = data ? JSON.parse(data) : [];
    const index = prescriptions.findIndex((p) => p.id === id);
    if (index !== -1) {
      prescriptions[index] = { ...prescriptions[index], ...updates };
      await AsyncStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS, JSON.stringify(prescriptions));
    }
  },

  async clearPrescriptions(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.PRESCRIPTIONS);
  },

  async isPrescriptionsCleared(): Promise<boolean> {
    try {
      const v = await AsyncStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS_CLEARED);
      return v === 'true';
    } catch {
      return false;
    }
  },

  async setPrescriptionsClearedFlag(): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS_CLEARED, 'true');
  },

  async getIsLoggedIn(): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
      return data === 'true';
    } catch {
      return false;
    }
  },

  async setIsLoggedIn(value: boolean): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, value.toString());
  },

  // NOTE: detailed `clearAll` is implemented later (keeps clinic-specific clearing).
  // earlier simple clearAll removed to avoid duplicate identifier.

  async getDiagnoses(petId: string): Promise<Diagnosis[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DIAGNOSES);
      const diagnoses: Diagnosis[] = data ? JSON.parse(data) : [];
      return diagnoses.filter((d) => d.petId === petId);
    } catch {
      return [];
    }
  },

  async addDiagnosis(diagnosis: Diagnosis): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DIAGNOSES);
    const diagnoses: Diagnosis[] = data ? JSON.parse(data) : [];
    diagnoses.push(diagnosis);
    await AsyncStorage.setItem(STORAGE_KEYS.DIAGNOSES, JSON.stringify(diagnoses));
  },

  async updateDiagnosis(id: string, updates: Partial<Diagnosis>): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DIAGNOSES);
    const diagnoses: Diagnosis[] = data ? JSON.parse(data) : [];
    const index = diagnoses.findIndex((d) => d.id === id);
    if (index !== -1) {
      diagnoses[index] = { ...diagnoses[index], ...updates };
      await AsyncStorage.setItem(STORAGE_KEYS.DIAGNOSES, JSON.stringify(diagnoses));
    }
  },

  // Procedures
  async getProcedures(petId?: string): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PROCEDURES);
      const procedures: any[] = data ? JSON.parse(data) : [];
      return petId ? procedures.filter((p) => p.petId === petId) : procedures;
    } catch {
      return [];
    }
  },

  async setProcedures(petId: string, procedures: any[]): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.PROCEDURES));
    const allProcedures: any[] = data ? JSON.parse(data) : [];
    const other = allProcedures.filter((p) => p.petId !== petId);
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.PROCEDURES), JSON.stringify([...other, ...procedures]));
  },

  async addProcedure(procedure: any): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.PROCEDURES));
    const procedures: any[] = data ? JSON.parse(data) : [];
    procedures.push(procedure);
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.PROCEDURES), JSON.stringify(procedures));
  },

  async updateProcedure(id: string, updates: any): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.PROCEDURES));
    const procedures: any[] = data ? JSON.parse(data) : [];
    const index = procedures.findIndex((p) => p.id === id);
    if (index !== -1) {
      procedures[index] = { ...procedures[index], ...updates };
      await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.PROCEDURES), JSON.stringify(procedures));
    }
  },

  async getStaff(): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.STAFF));
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setStaff(staff: any[]): Promise<void> {
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.STAFF), JSON.stringify(staff));
  },

  async addStaff(member: any): Promise<void> {
    const arr = await this.getStaff();
    arr.push(member);
    await this.setStaff(arr);
  },

  async updateStaff(id: string, updates: any): Promise<void> {
    const arr = await this.getStaff();
    const idx = arr.findIndex((s: any) => s.id === id);
    if (idx !== -1) {
      arr[idx] = { ...arr[idx], ...updates };
      await this.setStaff(arr);
    }
  },

  // Vaccinations
  async getVaccinations(petId?: string): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.VACCINATIONS));
      const vaccinations: any[] = data ? JSON.parse(data) : [];
      return petId ? vaccinations.filter((v) => v.petId === petId) : vaccinations;
    } catch {
      return [];
    }
  },

  async addVaccination(vaccination: any): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.VACCINATIONS));
    const vaccinations: any[] = data ? JSON.parse(data) : [];
    vaccinations.push(vaccination);
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.VACCINATIONS), JSON.stringify(vaccinations));
  },

  async setVaccinations(petId: string, vaccinations: any[]): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.VACCINATIONS));
    const all: any[] = data ? JSON.parse(data) : [];
    const other = all.filter((v) => v.petId !== petId);
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.VACCINATIONS), JSON.stringify([...other, ...vaccinations]));
  },

  async updateVaccination(id: string, updates: any): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.VACCINATIONS));
    const vaccinations: any[] = data ? JSON.parse(data) : [];
    const index = vaccinations.findIndex((v) => v.id === id);
    if (index !== -1) {
      vaccinations[index] = { ...vaccinations[index], ...updates };
      await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.VACCINATIONS), JSON.stringify(vaccinations));
    }
  },

  // Deworming records
  async getDewormings(petId?: string): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.DEWORMINGS));
      const arr: any[] = data ? JSON.parse(data) : [];
      return petId ? arr.filter((d) => d.petId === petId) : arr;
    } catch {
      return [];
    }
  },

  async addDeworming(record: any): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DEWORMINGS);
    const arr: any[] = data ? JSON.parse(data) : [];
    arr.push(record);
    await AsyncStorage.setItem(STORAGE_KEYS.DEWORMINGS, JSON.stringify(arr));
  },

  async setDewormings(petId: string, records: any[]): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DEWORMINGS);
    const all: any[] = data ? JSON.parse(data) : [];
    const other = all.filter((d) => d.petId !== petId);
    await AsyncStorage.setItem(STORAGE_KEYS.DEWORMINGS, JSON.stringify([...other, ...records]));
  },

  async updateDeworming(id: string, updates: any): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.DEWORMINGS);
    const arr: any[] = data ? JSON.parse(data) : [];
    const index = arr.findIndex((d) => d.id === id);
    if (index !== -1) {
      arr[index] = { ...arr[index], ...updates };
      await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.DEWORMINGS), JSON.stringify(arr));
    }
  },

  // Inventory (basic)
  async getInventory(): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.INVENTORY));
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setInventory(items: any[]): Promise<void> {
    await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.INVENTORY), JSON.stringify(items));
  },

  async updateInventoryItem(id: string, updates: any): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.INVENTORY));
    const items: any[] = data ? JSON.parse(data) : [];
    const index = items.findIndex((i) => i.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.INVENTORY), JSON.stringify(items));
    }
  },

  async decrementInventoryStock(id: string, qty = 1): Promise<void> {
    const data = await AsyncStorage.getItem(makeClinicKey(STORAGE_KEYS.INVENTORY));
    const items: any[] = data ? JSON.parse(data) : [];
    const index = items.findIndex((i) => i.id === id);
    if (index !== -1) {
      items[index].stock = (items[index].stock || 0) - qty;
      if (items[index].stock < 0) items[index].stock = 0;
      await AsyncStorage.setItem(makeClinicKey(STORAGE_KEYS.INVENTORY), JSON.stringify(items));
    }
  },

  /**
   * Clear all clinic-specific data (when switching clinics or logging out)
   * This ensures no data leakage between clinics
   */
  async clearClinicData(clinicId?: string): Promise<void> {
    const id = clinicId || currentClinicId;
    if (!id) return;

    const keysToDelete = [
      STORAGE_KEYS.PETS,
      STORAGE_KEYS.APPOINTMENTS,
      STORAGE_KEYS.BILLS,
      STORAGE_KEYS.CHAT_MESSAGES,
      STORAGE_KEYS.REMINDERS,
      STORAGE_KEYS.CHECKUPS,
      STORAGE_KEYS.PRESCRIPTIONS,
      STORAGE_KEYS.PRESCRIPTIONS_CLEARED,
      STORAGE_KEYS.DIAGNOSES,
      STORAGE_KEYS.STAFF,
      STORAGE_KEYS.PROCEDURES,
      STORAGE_KEYS.VACCINATIONS,
      STORAGE_KEYS.DEWORMINGS,
      STORAGE_KEYS.INVENTORY,
    ];

    const clinicNamespacedKeys = keysToDelete.map(key => makeClinicKey(key, id));
    console.log(`🧹 Clearing ${clinicNamespacedKeys.length} clinic data keys for clinic: ${id}`);
    
    try {
      await AsyncStorage.multiRemove(clinicNamespacedKeys);
    } catch (error) {
      console.error('Error clearing clinic data:', error);
    }
  },

  /**
   * Clear all storage (auth + clinic data on complete logout)
   */
  async clearAll(): Promise<void> {
    const allKeys = [
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.IS_LOGGED_IN,
      STORAGE_KEYS.DOCTOR,
    ];

    // Also clear current clinic's data
    if (currentClinicId) {
      await storage.clearClinicData(currentClinicId);
    }

    try {
      await AsyncStorage.multiRemove(allKeys);
      setCurrentClinicId(null);
      console.log('✅ All storage cleared');
    } catch (error) {
      console.error('Error clearing all storage:', error);
    }
  },
};
