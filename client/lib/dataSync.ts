/**
 * Data Synchronization Service
 * Syncs all frontend data to PostgreSQL backend
 */

import { api } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
    const errors: string[] = [];
    const synced = {
      inventory: 0,
      prescriptions: 0,
      bills: 0,
      pets: 0,
      appointments: 0,
      staff: 0,
      vaccinations: 0,
      dewormings: 0,
    };

    try {
      // Sync inventory items
      try {
        const inventoryStr = await AsyncStorage.getItem('@petclinic/inventory');
        if (inventoryStr) {
          const inventory = JSON.parse(inventoryStr);
          for (const item of Array.isArray(inventory) ? inventory : [inventory]) {
            const itemData = {
              ...item,
              clinicId,
            };
            // Remove local-only fields
            delete itemData.localId;
            await api.addInventoryItem(token, itemData);
            synced.inventory++;
          }
        }
      } catch (error) {
        const msg = `Inventory sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      // Sync prescriptions
      try {
        const prescriptionsStr = await AsyncStorage.getItem('@petclinic/prescriptions');
        if (prescriptionsStr) {
          const prescriptions = JSON.parse(prescriptionsStr);
          for (const rx of Array.isArray(prescriptions) ? prescriptions : [prescriptions]) {
            const rxData = {
              ...rx,
              clinicId,
            };
            delete rxData.localId;
            await api.addPrescription(token, rxData);
            synced.prescriptions++;
          }
        }
      } catch (error) {
        const msg = `Prescriptions sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      // Sync bills
      try {
        const billsStr = await AsyncStorage.getItem('@petclinic/bills:estimates');
        if (billsStr) {
          const bills = JSON.parse(billsStr);
          for (const bill of Array.isArray(bills) ? bills : [bills]) {
            const billData = {
              ...bill,
              clinicId,
            };
            delete billData.localId;
            await api.addBill(token, billData);
            synced.bills++;
          }
        }
      } catch (error) {
        const msg = `Bills sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      // Sync pets/patients
      try {
        const petsStr = await AsyncStorage.getItem('@petclinic/pets');
        if (petsStr) {
          const pets = JSON.parse(petsStr);
          for (const pet of Array.isArray(pets) ? pets : [pets]) {
            const petData = {
              ...pet,
              clinicId,
            };
            delete petData.localId;
            await api.addPet(token, petData);
            synced.pets++;
          }
        }
      } catch (error) {
        const msg = `Pets sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      // Sync appointments
      try {
        const appointmentsStr = await AsyncStorage.getItem('@petclinic/appointments');
        if (appointmentsStr) {
          const appointments = JSON.parse(appointmentsStr);
          for (const apt of Array.isArray(appointments) ? appointments : [appointments]) {
            const aptData = {
              ...apt,
              clinicId,
            };
            delete aptData.localId;
            await api.addAppointment(token, aptData);
            synced.appointments++;
          }
        }
      } catch (error) {
        const msg = `Appointments sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      // Sync staff
      try {
        const staffStr = await AsyncStorage.getItem('@petclinic/staff');
        if (staffStr) {
          const staffList = JSON.parse(staffStr);
          for (const member of Array.isArray(staffList) ? staffList : [staffList]) {
            const staffData = {
              ...member,
              clinicId,
            };
            delete staffData.localId;
            await api.addStaff(token, staffData);
            synced.staff++;
          }
        }
      } catch (error) {
        const msg = `Staff sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      // Sync vaccinations
      try {
        const vaccinationsStr = await AsyncStorage.getItem('@petclinic/vaccinations');
        if (vaccinationsStr) {
          const vaxList = JSON.parse(vaccinationsStr);
          for (const vax of Array.isArray(vaxList) ? vaxList : [vaxList]) {
            const vaxData = {
              ...vax,
              clinicId,
            };
            delete vaxData.localId;
            await api.addVaccination(token, vaxData);
            synced.vaccinations++;
          }
        }
      } catch (error) {
        const msg = `Vaccinations sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      // Sync dewormings
      try {
        const dewormingsStr = await AsyncStorage.getItem('@petclinic/dewormings');
        if (dewormingsStr) {
          const dewormList = JSON.parse(dewormingsStr);
          for (const deworming of Array.isArray(dewormList) ? dewormList : [dewormList]) {
            const dewormData = {
              ...deworming,
              clinicId,
            };
            delete dewormData.localId;
            await api.addDeworming(token, dewormData);
            synced.dewormings++;
          }
        }
      } catch (error) {
        const msg = `Dewormings sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(msg);
        console.error(msg);
      }

      return {
        success: errors.length === 0,
        message: errors.length === 0 ? 'All data synced successfully' : `Synced with ${errors.length} errors`,
        synced,
        errors,
      };
    } catch (error) {
      return {
        success: false,
        message: `Sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        synced,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
      };
    }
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
