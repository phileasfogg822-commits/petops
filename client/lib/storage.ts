import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Doctor, Pet, Appointment, ChatMessage, Reminder, Checkup, Prescription } from "@/types";

const STORAGE_KEYS = {
  DOCTOR: "@petclinic/doctor",
  PETS: "@petclinic/pets",
  APPOINTMENTS: "@petclinic/appointments",
  CHAT_MESSAGES: "@petclinic/chat_messages",
  REMINDERS: "@petclinic/reminders",
  CHECKUPS: "@petclinic/checkups",
  PRESCRIPTIONS: "@petclinic/prescriptions",
  AUTH_TOKEN: "@petclinic/auth_token",
  IS_LOGGED_IN: "@petclinic/is_logged_in",
};

export const storage = {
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
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.PETS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setPets(pets: Pet[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.PETS, JSON.stringify(pets));
  },

  async addPet(pet: Pet): Promise<void> {
    const pets = await this.getPets();
    pets.push(pet);
    await this.setPets(pets);
  },

  async updatePet(id: string, updates: Partial<Pet>): Promise<void> {
    const pets = await this.getPets();
    const index = pets.findIndex((p) => p.id === id);
    if (index !== -1) {
      pets[index] = { ...pets[index], ...updates };
      await this.setPets(pets);
    }
  },

  async deletePet(id: string): Promise<void> {
    const pets = await this.getPets();
    await this.setPets(pets.filter((p) => p.id !== id));
  },

  async getAppointments(): Promise<Appointment[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  async setAppointments(appointments: Appointment[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
  },

  async addAppointment(appointment: Appointment): Promise<void> {
    const appointments = await this.getAppointments();
    appointments.push(appointment);
    await this.setAppointments(appointments);
  },

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<void> {
    const appointments = await this.getAppointments();
    const index = appointments.findIndex((a) => a.id === id);
    if (index !== -1) {
      appointments[index] = { ...appointments[index], ...updates };
      await this.setAppointments(appointments);
    }
  },

  async deleteAppointment(id: string): Promise<void> {
    const appointments = await this.getAppointments();
    await this.setAppointments(appointments.filter((a) => a.id !== id));
  },

  async getChatMessages(): Promise<ChatMessage[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES);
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
    await AsyncStorage.setItem(STORAGE_KEYS.CHECKUPS, JSON.stringify([...otherCheckups, ...checkups]));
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
    await AsyncStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS, JSON.stringify([...otherPrescriptions, ...prescriptions]));
  },

  async addPrescription(prescription: Prescription): Promise<void> {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
    const prescriptions: Prescription[] = data ? JSON.parse(data) : [];
    prescriptions.push(prescription);
    await AsyncStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS, JSON.stringify(prescriptions));
  },

  async getIsLoggedIn(): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
      return data === "true";
    } catch {
      return false;
    }
  },

  async setIsLoggedIn(value: boolean): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, value.toString());
  },

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  },
};
