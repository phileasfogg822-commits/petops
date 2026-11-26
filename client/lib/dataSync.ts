/**
 * Data Synchronization Service
 * Syncs all frontend data to PostgreSQL backend
 */

import { api } from './api';

export interface SyncResult {
  success: boolean;
  message: string;
  synced: {
    inventory: number;
    prescriptions: number;
    bills: number;
    pets: number;
    appointments: number;
    staff: number;
    vaccinations: number;
    dewormings: number;
  };
  errors: string[];
}

class DataSyncService {
  /**
   * Sync all data from local storage to backend
   */
  async syncAllData(token: string, clinicId: string): Promise<SyncResult> {
    return {
      success: true,
      message: 'Local storage sync disabled; server-only mode active.',
      synced: {
        inventory: 0,
        prescriptions: 0,
        bills: 0,
        pets: 0,
        appointments: 0,
        staff: 0,
        vaccinations: 0,
        dewormings: 0,
      },
      errors: [],
    };
  }

  /**
   * Fetch all data from backend
   */
  async fetchAllData(token: string, clinicId: string): Promise<{
    inventory: any[];
    prescriptions: any[];
    bills: any[];
    pets: any[];
    appointments: any[];
    staff: any[];
    vaccinations: any[];
    dewormings: any[];
  }> {
    const [inventory, prescriptions, bills, pets, appointments, staff, vaccinations, dewormings] = await Promise.all([
      api.getInventory(token, clinicId).catch(() => []),
      api.getPrescriptions(token, clinicId).catch(() => []),
      api.getBills(token, clinicId).catch(() => []),
      api.getPets(token, clinicId).catch(() => []),
      api.getAppointments(token, clinicId).catch(() => []),
      api.getStaff(token, clinicId).catch(() => []),
      api.getVaccinations(token, clinicId).catch(() => []),
      api.getDewormings(token, clinicId).catch(() => []),
    ]);

    return {
      inventory,
      prescriptions,
      bills,
      pets,
      appointments,
      staff,
      vaccinations,
      dewormings,
    };
  }
}

export const dataSync = new DataSyncService();
