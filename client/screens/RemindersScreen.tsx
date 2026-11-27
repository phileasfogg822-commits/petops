import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, FlatList, Pressable, Modal, RefreshControl, Alert, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { ReminderCard } from "@/components/ReminderCard";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { DateInput } from "@/components/DateInput";
import { useTheme } from "@/hooks/useTheme";
import { useTab } from "@/contexts/TabContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { formatCents } from "@/lib/money";
import type { Reminder, Appointment, Pet, Vaccination, DewormingRecord, Bill } from "@/types";

export default function RemindersScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { openTab } = useTab();

  const [reminders, setReminders] = useState<ScreenReminder[]>([]);
  const [overdueReminders, setOverdueReminders] = useState<ScreenReminder[]>([]);
  const [doneReminders, setDoneReminders] = useState<ScreenReminder[]>([]);
  const [tomorrowReminders, setTomorrowReminders] = useState<ScreenReminder[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [viewingReminder, setViewingReminder] = useState<Reminder | null>(null);
  const [activeTab, setActiveTab] = useState<"active" | "tomorrow" | "done" | "overdue">("active");
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("");
  const [details, setDetails] = useState("");
  const [tasks, setTasks] = useState<string[]>([]);
  const [taskInput, setTaskInput] = useState("");
  const [staff, setStaff] = useState<string[]>([]);
  const [responsibleStaff, setResponsibleStaff] = useState("");

  type ScreenReminder = Reminder & {
    sourceType: 'db' | 'appointment' | 'vaccination' | 'deworming' | 'inventory' | 'bill';
    sourceId?: string;
    vaccineName?: string;
    dewormingName?: string;
    amount?: number;
  };

  const toDateOnly = (value?: string) => (value || '').split('T')[0];

  const parseDateTime = (dateStr?: string, timeStr?: string) => {
    if (!dateStr || !timeStr) return null;
    const parsed = new Date(`${dateStr}T${timeStr}:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const isWithinNextHour = (dateStr?: string, timeStr?: string) => {
    if (!dateStr || !timeStr) return false;
    const now = new Date();
    const inOneHour = new Date(now.getTime() + 60 * 60 * 1000);
    const candidate = parseDateTime(dateStr, timeStr);
    if (!candidate) return false;
    return candidate >= now && candidate <= inOneHour;
  };

  const isDueToday = (dateStr?: string) => {
    if (!dateStr) return false;
    const todayStr = new Date().toISOString().split('T')[0];
    return toDateOnly(dateStr) === todayStr;
  };

  const buildDerivedReminders = (
    appointments: Appointment[],
    pets: Pet[],
    vaccinations: Vaccination[],
    dewormings: DewormingRecord[],
    inventory: any[],
    bills: Bill[],
    archivedPetIds: Set<string>
  ): ScreenReminder[] => {
    const todayStr = new Date().toISOString().split('T')[0];
    const petIndex = new Map(pets.map((p) => [p.id, p]));
    const visibleInventoryTypes = new Set(['medicine', 'procedure', 'vaccine', 'deworming', 'store']);
    const hasActivePet = (petId?: string) => {
      if (!petId || petId === 'general') return true;
      return petIndex.has(petId) && !archivedPetIds.has(petId);
    };

    const appointmentReminders: ScreenReminder[] = appointments
      .filter((a) => hasActivePet(a.petId) && isWithinNextHour(a.date, a.time) && a.status !== 'completed' && a.status !== 'cancelled' && a.status !== 'no-show' && toDateOnly(a.date) === todayStr)
      .map((a) => ({
        id: `appt_${a.id}`,
        petId: a.petId || 'general',
        type: 'followup' as const,
        title: `Appointment in 1 hour • ${a.petName || 'Patient'}`,
        dueDate: a.date || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'appointment',
        sourceId: a.id,
      }));

    const vaccinationReminders: ScreenReminder[] = vaccinations
      .filter((v) => {
        if (!hasActivePet(v.petId)) return false;
        const dueDate = v.administeredDate || v.nextDueDate;
        if (!dueDate || v.status === 'given') return false;
        const dueDateOnly = toDateOnly(dueDate);
        return dueDateOnly === todayStr;
      })
      .map((v) => ({
        id: `vax_${v.id}`,
        petId: v.petId || 'general',
        type: 'vaccination' as const,
        title: `Vaccination: ${v.name} • ${petIndex.get(v.petId || '')?.name || 'Patient'}`,
        vaccineName: v.name,
        dueDate: v.administeredDate || v.nextDueDate || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'vaccination',
        sourceId: v.id,
      }));

    const dewormingReminders: ScreenReminder[] = dewormings
      .filter((d) => {
        if (!hasActivePet(d.petId)) return false;
        const dueDate = d.date || (d as any).adminDate || d.nextDueDate;
        if (!dueDate || d.status === 'given') return false;
        const dueDateOnly = toDateOnly(dueDate);
        return dueDateOnly === todayStr;
      })
      .map((d) => ({
        id: `dew_${d.id}`,
        petId: d.petId || 'general',
        type: 'followup' as const,
        title: `Deworming: ${(d as any).medicineName || 'Deworming'} • ${petIndex.get(d.petId || '')?.name || 'Patient'}`,
        dewormingName: (d as any).medicineName || 'Deworming',
        dueDate: d.date || (d as any).adminDate || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'deworming',
        sourceId: d.id,
      }));

    const lowStockReminders: ScreenReminder[] = inventory
      .filter((i: any) => {
        const itemType = String(i?.type || '').toLowerCase();
        if (itemType && !visibleInventoryTypes.has(itemType)) return false;
        const minStock = i?.minStock ?? i?.minimumStock ?? i?.reorderLevel ?? i?.reorderPoint;
        const currentStock = i?.stockQty ?? i?.stock ?? 0;
        return minStock !== undefined && currentStock <= minStock;
      })
      .map((i: any) => ({
        id: `inv_${i.id}`,
        petId: 'general',
        type: 'inventory' as const,
        title: `${i.name} • Low stock (${i.stockQty ?? i.stock ?? 0})`,
        dueDate: todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'inventory',
        sourceId: i.id,
      }));

    const unpaidBillReminders: ScreenReminder[] = bills
      .filter((b) => {
        if (!hasActivePet(b.petId)) return false;
        if (!b.date || toDateOnly(b.date) !== todayStr) return false;
        const billStatus = (b.paymentStatus || b.status || '').toLowerCase();
        if (billStatus === 'paid') return false;
        if (billStatus === 'partially_paid' || billStatus === 'due') return true;
        return typeof b.balanceAmount === 'number' && b.balanceAmount > 0;
      })
      .map((b) => ({
        id: `bill_${b.id}`,
        petId: b.petId || 'general',
        type: 'billing' as const,
        title: `Invoice due • ${b.petId ? (petIndex.get(b.petId)?.name || 'Patient') : 'Clinic'} - $${formatCents(b.balanceAmount ?? 0)}`,
        amount: b.balanceAmount,
        dueDate: b.date || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'bill',
        sourceId: b.id,
      }));

    return [
      ...appointmentReminders,
      ...vaccinationReminders,
      ...dewormingReminders,
      ...lowStockReminders,
      ...unpaidBillReminders,
    ];
  };

  const buildOverdueReminders = (
    appointments: Appointment[],
    pets: Pet[],
    vaccinations: Vaccination[],
    dewormings: DewormingRecord[],
    bills: Bill[],
    archivedPetIds: Set<string>
  ): ScreenReminder[] => {
    const todayStr = new Date().toISOString().split('T')[0];
    const petIndex = new Map(pets.map((p) => [p.id, p]));
    const hasActivePet = (petId?: string) => {
      if (!petId || petId === 'general') return true;
      return petIndex.has(petId) && !archivedPetIds.has(petId);
    };

    const overdueAppointments: ScreenReminder[] = appointments
      .filter((a) => hasActivePet(a.petId) && a.status !== 'completed' && a.status !== 'cancelled' && a.status !== 'no-show' && toDateOnly(a.date) < todayStr)
      .map((a) => ({
        id: `appt_${a.id}`,
        petId: a.petId || 'general',
        type: 'followup' as const,
        title: `Appointment (overdue) • ${a.petName || 'Patient'}`,
        dueDate: a.date || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'appointment',
        sourceId: a.id,
      }));

    const overdueVaccinations: ScreenReminder[] = vaccinations
      .filter((v) => {
        if (!hasActivePet(v.petId)) return false;
        const dueDate = v.administeredDate || v.nextDueDate;
        if (!dueDate || v.status === 'given') return false;
        const dueDateOnly = toDateOnly(dueDate);
        return dueDateOnly < todayStr;
      })
      .map((v) => ({
        id: `vax_${v.id}`,
        petId: v.petId || 'general',
        type: 'vaccination' as const,
        title: `Vaccination (overdue): ${v.name} • ${petIndex.get(v.petId || '')?.name || 'Patient'}`,
        vaccineName: v.name,
        dueDate: v.administeredDate || v.nextDueDate || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'vaccination',
        sourceId: v.id,
      }));

    const overdueDewormings: ScreenReminder[] = dewormings
      .filter((d) => {
        if (!hasActivePet(d.petId)) return false;
        const dueDate = d.date || (d as any).adminDate || d.nextDueDate;
        if (!dueDate || d.status === 'given') return false;
        const dueDateOnly = toDateOnly(dueDate);
        return dueDateOnly < todayStr;
      })
      .map((d) => ({
        id: `dew_${d.id}`,
        petId: d.petId || 'general',
        type: 'followup' as const,
        title: `Deworming (overdue): ${(d as any).medicineName || 'Deworming'} • ${petIndex.get(d.petId || '')?.name || 'Patient'}`,
        dewormingName: (d as any).medicineName || 'Deworming',
        dueDate: d.date || (d as any).adminDate || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'deworming',
        sourceId: d.id,
      }));

    const overdueBills: ScreenReminder[] = bills
      .filter((b) => {
        if (!hasActivePet(b.petId)) return false;
        if (!b.date || toDateOnly(b.date) >= todayStr) return false;
        const billStatus = (b.paymentStatus || b.status || '').toLowerCase();
        if (billStatus === 'paid') return false;
        return !billStatus.includes('paid');
      })
      .map((b) => ({
        id: `bill_${b.id}`,
        petId: b.petId || 'general',
        type: 'billing' as const,
        title: `Invoice overdue • ${b.petId ? (petIndex.get(b.petId)?.name || 'Patient') : 'Clinic'} - $${b.balanceAmount ?? 0}`,
        amount: b.balanceAmount,
        dueDate: b.date || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'bill',
        sourceId: b.id,
      }));

    return [
      ...overdueAppointments,
      ...overdueVaccinations,
      ...overdueDewormings,
      ...overdueBills,
    ];
  };

  const buildDoneDerivedReminders = (
    appointments: Appointment[],
    pets: Pet[],
    vaccinations: Vaccination[],
    bills: Bill[],
    archivedPetIds: Set<string>
  ): ScreenReminder[] => {
    const todayStr = new Date().toISOString().split('T')[0];
    const petIndex = new Map(pets.map((p) => [p.id, p]));
    const isArchivedPet = (petId?: string) => !!petId && petId !== 'general' && archivedPetIds.has(petId);
    const hasActivePet = (petId?: string) => {
      if (!petId || petId === 'general') return true;
      return petIndex.has(petId) && !archivedPetIds.has(petId);
    };

    const completedAppointments: ScreenReminder[] = appointments
      .filter((a) => hasActivePet(a.petId) && a.status === 'completed')
      .map((a) => ({
        id: `appt_done_${a.id}`,
        petId: a.petId || 'general',
        type: 'followup' as const,
        title: `Appointment completed • ${a.petName || 'Patient'}`,
        dueDate: a.date || todayStr,
        completed: true,
        notificationsEnabled: true,
        sourceType: 'appointment',
        sourceId: a.id,
      }));

    const completedVaccinations: ScreenReminder[] = vaccinations
      .filter((v) => hasActivePet(v.petId) && v.status === 'given')
      .map((v) => ({
        id: `vax_done_${v.id}`,
        petId: v.petId || 'general',
        type: 'vaccination' as const,
        title: `Vaccination given • ${petIndex.get(v.petId || '')?.name || 'Patient'}`,
        dueDate: v.administeredDate || v.nextDueDate || todayStr,
        completed: true,
        notificationsEnabled: true,
        sourceType: 'vaccination',
        sourceId: v.id,
      }));

    const paidBills: ScreenReminder[] = bills
      .filter((b) => {
        if (!hasActivePet(b.petId)) return false;
        const billStatus = (b.paymentStatus || b.status || '').toLowerCase();
        return billStatus === 'paid';
      })
      .map((b) => ({
        id: `bill_done_${b.id}`,
        petId: b.petId || 'general',
        type: 'billing' as const,
        title: `Invoice paid • ${b.petId ? (petIndex.get(b.petId)?.name || 'Patient') : 'Clinic'}`,
        dueDate: b.date || todayStr,
        completed: true,
        notificationsEnabled: true,
        sourceType: 'bill',
        sourceId: b.id,
      }));

    return [...completedAppointments, ...completedVaccinations, ...paidBills];
  };

  const buildTomorrowDerivedReminders = (
    appointments: Appointment[],
    pets: Pet[],
    vaccinations: Vaccination[],
    dewormings: DewormingRecord[],
    bills: Bill[],
    archivedPetIds: Set<string>
  ): ScreenReminder[] => {
    const tomorrowStr = new Date();
    tomorrowStr.setDate(tomorrowStr.getDate() + 1);
    const tomorrowDateStr = tomorrowStr.toISOString().split('T')[0];
    const petIndex = new Map(pets.map((p) => [p.id, p]));
    const hasActivePet = (petId?: string) => {
      if (!petId || petId === 'general') return true;
      return petIndex.has(petId) && !archivedPetIds.has(petId);
    };

    const tomorrowVaccinations: ScreenReminder[] = vaccinations
      .filter((v) => {
        if (!hasActivePet(v.petId)) return false;
        const dueDate = v.administeredDate || v.nextDueDate;
        return dueDate && toDateOnly(dueDate) === tomorrowDateStr && v.status !== 'given';
      })
      .map((v) => ({
        id: `tomvax_${v.id}`,
        petId: v.petId || 'general',
        type: 'vaccination' as const,
        title: `Vaccination: ${v.name} • ${petIndex.get(v.petId || '')?.name || 'Patient'}`,
        vaccineName: v.name,
        dueDate: tomorrowDateStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'vaccination',
        sourceId: v.id,
      }));

    const tomorrowDewormings: ScreenReminder[] = dewormings
      .filter((d) => {
        if (!hasActivePet(d.petId)) return false;
        const dueDate = d.date || (d as any).adminDate || d.nextDueDate;
        return dueDate && toDateOnly(dueDate) === tomorrowDateStr && d.status !== 'given';
      })
      .map((d) => ({
        id: `tomdew_${d.id}`,
        petId: d.petId || 'general',
        type: 'followup' as const,
        title: `Deworming: ${(d as any).medicineName || 'Deworming'} • ${petIndex.get(d.petId || '')?.name || 'Patient'}`,
        dewormingName: (d as any).medicineName || 'Deworming',
        dueDate: tomorrowDateStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'deworming',
        sourceId: d.id,
      }));

    return [...tomorrowVaccinations, ...tomorrowDewormings];
  };

  const load = async () => {
    const [list, archived, localApts, localPets, localVaxs, localDews, inv, billData, archivedPets] = await Promise.all([
      storage.getReminders(),
      storage.getArchivedReminders(),
      storage.getAppointments(),
      storage.getPets(),
      storage.getVaccinations(),
      storage.getDewormings(),
      storage.getInventory(),
      storage.getBills(),
      storage.getArchivedPets(),
    ]);

    setPets(localPets || []);
    const archivedPetIds = new Set((archivedPets || []).map((p: Pet) => p.id));
    const petIndex = new Map((localPets || []).map((p: Pet) => [p.id, p]));
    const getReminderPetId = (r: any) => r?.petId || r?.patientId;
    const isArchivedPet = (petId?: string) => !!petId && petId !== 'general' && archivedPetIds.has(petId);
    const hasActivePet = (petId?: string) => {
      if (!petId || petId === 'general') return true;
      return petIndex.has(petId) && !archivedPetIds.has(petId);
    };

    const sortedDb = [...list]
      .filter((r) => !r.completed && !r.tomorrow && hasActivePet(getReminderPetId(r)))
      .map((r) => ({ ...r, sourceType: 'db', sourceId: r.id } as ScreenReminder))
      .sort((a, b) => {
        const aTime = new Date(a.dueDate).getTime();
        const bTime = new Date(b.dueDate).getTime();
        return aTime - bTime;
      });
    const tomorrowSorted = [...list]
      .filter((r) => !r.completed && r.tomorrow && hasActivePet(getReminderPetId(r)))
      .map((r) => ({ ...r, sourceType: 'db', sourceId: r.id } as ScreenReminder))
      .sort((a, b) => {
        const aTime = new Date(a.dueDate).getTime();
        const bTime = new Date(b.dueDate).getTime();
        return aTime - bTime;
      });
    const archivedSorted = [...archived]
      .filter((r) => hasActivePet(getReminderPetId(r)))
      .sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return aTime - bTime;
      });
    const doneSorted = [...list]
      .filter((r) => r.completed && hasActivePet(getReminderPetId(r)))
      .map((r) => ({ ...r, sourceType: 'db', sourceId: r.id } as ScreenReminder))
      .sort((a, b) => {
        const aTime = new Date(a.dueDate).getTime();
        const bTime = new Date(b.dueDate).getTime();
        return aTime - bTime;
      });
    const derived = buildDerivedReminders(
      localApts || [],
      localPets || [],
      (Array.isArray(localVaxs) ? localVaxs : []) as Vaccination[],
      (Array.isArray(localDews) ? localDews : []) as DewormingRecord[],
      Array.isArray(inv) ? inv : [],
      Array.isArray(billData) ? billData : [],
      archivedPetIds
    );
    const doneDerived = buildDoneDerivedReminders(
      localApts || [],
      localPets || [],
      (Array.isArray(localVaxs) ? localVaxs : []) as Vaccination[],
      Array.isArray(billData) ? billData : [],
      archivedPetIds
    );
    const tomorrowDerived = buildTomorrowDerivedReminders(
      localApts || [],
      localPets || [],
      (Array.isArray(localVaxs) ? localVaxs : []) as Vaccination[],
      (Array.isArray(localDews) ? localDews : []) as DewormingRecord[],
      Array.isArray(billData) ? billData : [],
      archivedPetIds
    );
    const overdueDerived = buildOverdueReminders(
      localApts || [],
      localPets || [],
      (Array.isArray(localVaxs) ? localVaxs : []) as Vaccination[],
      (Array.isArray(localDews) ? localDews : []) as DewormingRecord[],
      Array.isArray(billData) ? billData : [],
      archivedPetIds
    );
    
    const todayStr = new Date().toISOString().split('T')[0];
    const overdueDb = [...list]
      .filter((r) => !r.completed && !r.tomorrow && hasActivePet(getReminderPetId(r)) && toDateOnly(r.dueDate) < todayStr)
      .map((r) => ({ ...r, sourceType: 'db', sourceId: r.id } as ScreenReminder))
      .sort((a, b) => {
        const aTime = new Date(a.dueDate).getTime();
        const bTime = new Date(b.dueDate).getTime();
        return bTime - aTime;
      });

    const combined = [...sortedDb, ...derived].sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return aTime - bTime;
    });

    setReminders(combined);
    setTomorrowReminders([...tomorrowSorted, ...tomorrowDerived].sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return aTime - bTime;
    }));
    setOverdueReminders([...overdueDb, ...overdueDerived].sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return bTime - aTime;
    }));
    setDoneReminders([...doneSorted, ...doneDerived].sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return bTime - aTime;
    }));
  };

  const loadStaff = async () => {
    const s = await storage.getStaff();
    const names = Array.isArray(s) ? s.map((x: any) => typeof x === "string" ? x : x.name) : [];
    const list = names.length ? names : ["Dr. Sarah Johnson", "Dr. Michael Chen"];
    setStaff(list);
    setResponsibleStaff(list[0] || "");
  };

  useEffect(() => {
    load();
    loadStaff();
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const resetForm = () => {
    setTitle("");
    setDueDate(new Date().toISOString().split("T")[0]);
    setTime("");
    setDetails("");
    setTasks([]);
    setTaskInput("");
    setEditingReminder(null);
  };

  const computeTomorrowFlag = (dateValue: string) => {
    const today = new Date();
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const candidate = new Date(dateValue);
    if (isNaN(candidate.getTime())) return false;
    return candidate.toISOString().split("T")[0] === tomorrow.toISOString().split("T")[0];
  };

  const addTask = () => {
    const t = taskInput.trim();
    if (!t) return;
    setTasks((prev) => [...prev, t]);
    setTaskInput("");
  };

  const removeTask = (index: number) => {
    setTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    const dateTime = time ? `${dueDate}T${time}:00` : dueDate;
    const tomorrowFlag = computeTomorrowFlag(dueDate);
    const reminder: Reminder = {
      id: editingReminder?.id || Date.now().toString(),
      petId: "general",
      type: "task",
      title: title.trim(),
      dueDate: dateTime,
      completed: false,
      notificationsEnabled: true,
      tomorrow: tomorrowFlag,
      responsibleStaff,
      time,
      details: details.trim(),
      tasks,
    };
    if (editingReminder) {
      await storage.updateReminder(editingReminder.id, reminder);
    } else {
      await storage.addReminder(reminder);
    }
    await load();
    resetForm();
    setShowModal(false);
  };

  // Custom card components for the 4-column layout
  const ReminderCardWithDelete = ({ reminder, theme, onDelete }: any) => {
    const getTypeIcon = (): keyof typeof Feather.glyphMap => {
      switch (reminder.type) {
        case "vaccination":
          return "activity";
        case "medicine":
          return "package";
        case "followup":
          return "calendar";
        case "inventory":
          return "box";
        case "billing":
          return "credit-card";
        case "task":
          return "check-square";
        default:
          return "clipboard";
      }
    };

    const getTypeColor = () => {
      switch (reminder.type) {
        case "vaccination":
          return { bg: theme.successLight, icon: theme.success };
        case "medicine":
          return { bg: theme.warningLight, icon: theme.warning };
        case "followup":
          return { bg: theme.primaryLight, icon: theme.primary };
        case "inventory":
          return { bg: theme.warningLight, icon: theme.warning };
        case "billing":
          return { bg: theme.dangerLight, icon: theme.danger };
        case "task":
          return { bg: theme.primaryLight, icon: theme.primary };
        default:
          return { bg: theme.primaryLight, icon: theme.primary };
      }
    };

    const typeColor = getTypeColor();

    return (
      <View style={[styles.reminderCardItem, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
        <View style={[styles.iconContainer, { backgroundColor: typeColor.bg }]}>
          <Feather name={getTypeIcon()} size={16} color={typeColor.icon} />
        </View>
        <View style={styles.cardContent}>
          <ThemedText type="body" style={styles.cardTitle} numberOfLines={2}>
            {reminder.title}
          </ThemedText>
          {(reminder.vaccineName || reminder.dewormingName) && (
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }} numberOfLines={1}>
              {reminder.vaccineName || reminder.dewormingName}
            </ThemedText>
          )}
          {reminder.amount !== undefined && reminder.amount !== null && typeof Number(reminder.amount) === 'number' && !isNaN(Number(reminder.amount)) && (
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }} numberOfLines={1}>
              Amount: ${formatCents(reminder.amount)}
            </ThemedText>
          )}
        </View>
        <Pressable onPress={onDelete} style={styles.deleteIcon}>
          <Feather name="trash-2" size={14} color={theme.danger} />
        </Pressable>
      </View>
    );
  };

  const DoneReminderCard = ({ reminder, theme, pets, onNavigate, onDelete }: any) => {
    const getTypeIcon = (): keyof typeof Feather.glyphMap => {
      switch (reminder.type) {
        case "vaccination":
          return "activity";
        case "followup":
          return "calendar";
        case "billing":
          return "credit-card";
        default:
          return "check-circle";
      }
    };

    const getTypeColor = () => {
      switch (reminder.type) {
        case "vaccination":
          return { bg: theme.successLight, icon: theme.success };
        case "followup":
          return { bg: theme.primaryLight, icon: theme.primary };
        case "billing":
          return { bg: theme.dangerLight, icon: theme.danger };
        default:
          return { bg: theme.successLight, icon: theme.success };
      }
    };

    const typeColor = getTypeColor();

    return (
      <Pressable 
        style={[styles.reminderCardItem, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}
        onPress={onNavigate}
      >
        <View style={[styles.iconContainer, { backgroundColor: typeColor.bg }]}>
          <Feather name={getTypeIcon()} size={16} color={typeColor.icon} />
        </View>
        <View style={styles.cardContent}>
          <ThemedText type="body" style={styles.cardTitle} numberOfLines={2}>
            {reminder.title}
          </ThemedText>
          {(reminder.vaccineName || reminder.dewormingName) && (
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }} numberOfLines={1}>
              {reminder.vaccineName || reminder.dewormingName}
            </ThemedText>
          )}
          {reminder.amount !== undefined && reminder.amount !== null && typeof Number(reminder.amount) === 'number' && !isNaN(Number(reminder.amount)) && (
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }} numberOfLines={1}>
              Amount: ${formatCents(reminder.amount)}
            </ThemedText>
          )}
        </View>
        <Pressable onPress={onDelete} style={styles.deleteIcon}>
          <Feather name="trash-2" size={14} color={theme.danger} />
        </Pressable>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={styles.headerRow}>
        <ThemedText type="h3">Reminders</ThemedText>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowModal(true);
          }}
          style={[styles.addButton, { backgroundColor: theme.primary }]}
        >
          <Feather name="plus" size={16} color={theme.buttonText} />
          <ThemedText type="small" style={{ color: theme.buttonText, marginLeft: 6 }}>Add</ThemedText>
        </Pressable>
      </View>

      <View style={styles.columnsContainer}>
        {/* Active Column */}
        <View style={styles.column}>
          <View style={[styles.columnHeader, { backgroundColor: theme.primary }]}>
            <ThemedText type="h4" style={{ color: theme.buttonText }}>Active</ThemedText>
            <ThemedText type="small" style={{ color: theme.buttonText, opacity: 0.8 }}>{reminders.length}</ThemedText>
          </View>
          <ScrollView 
            style={styles.columnContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {reminders.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>No active reminders</ThemedText>
              </View>
            ) : (
              reminders.map((reminder) => (
                <ReminderCardWithDelete key={reminder.id} reminder={reminder} theme={theme} onDelete={async () => {
                  switch (reminder.sourceType) {
                    case 'db':
                      await storage.deleteReminder(reminder.id);
                      break;
                    case 'appointment':
                      if (reminder.sourceId) await storage.deleteAppointment(reminder.sourceId);
                      break;
                    case 'vaccination':
                      if (reminder.sourceId) await storage.deleteVaccination(reminder.sourceId);
                      break;
                    case 'deworming':
                      if (reminder.sourceId) await storage.deleteDeworming(reminder.sourceId);
                      break;
                    case 'bill':
                      if (reminder.sourceId) await storage.deleteBill(reminder.sourceId);
                      break;
                    default:
                      break;
                  }
                  await load();
                }} />
              ))
            )}
          </ScrollView>
        </View>

        {/* Tomorrow Column */}
        <View style={styles.column}>
          <View style={[styles.columnHeader, { backgroundColor: theme.warning }]}>
            <ThemedText type="h4" style={{ color: theme.buttonText }}>Tomorrow</ThemedText>
            <ThemedText type="small" style={{ color: theme.buttonText, opacity: 0.8 }}>{tomorrowReminders.length}</ThemedText>
          </View>
          <ScrollView 
            style={styles.columnContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {tomorrowReminders.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>No tomorrow reminders</ThemedText>
              </View>
            ) : (
              tomorrowReminders.map((reminder) => (
                <ReminderCardWithDelete key={reminder.id} reminder={reminder} theme={theme} onDelete={async () => {
                  switch (reminder.sourceType) {
                    case 'db':
                      await storage.deleteReminder(reminder.id);
                      break;
                    case 'vaccination':
                      if (reminder.sourceId) await storage.deleteVaccination(reminder.sourceId);
                      break;
                    case 'deworming':
                      if (reminder.sourceId) await storage.deleteDeworming(reminder.sourceId);
                      break;
                    default:
                      break;
                  }
                  await load();
                }} />
              ))
            )}
          </ScrollView>
        </View>

        {/* Done Column */}
        <View style={styles.column}>
          <View style={[styles.columnHeader, { backgroundColor: theme.success }]}>
            <ThemedText type="h4" style={{ color: theme.buttonText }}>Done</ThemedText>
            <ThemedText type="small" style={{ color: theme.buttonText, opacity: 0.8 }}>{doneReminders.length}</ThemedText>
          </View>
          <ScrollView 
            style={styles.columnContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {doneReminders.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>No done reminders</ThemedText>
              </View>
            ) : (
              doneReminders.map((reminder) => (
                <DoneReminderCard 
                  key={reminder.id} 
                  reminder={reminder} 
                  theme={theme}
                  pets={pets}
                  onNavigate={() => {
                    const petId = reminder.petId && reminder.petId !== 'general' ? reminder.petId : undefined;
                    const pet = petId ? pets.find(p => p.id === petId) : undefined;
                    
                    switch (reminder.sourceType) {
                      case 'vaccination':
                      case 'deworming':
                      case 'bill':
                        if (pet) {
                          openTab({ type: 'pet', title: pet.name, data: pet });
                        }
                        break;
                      default:
                        break;
                    }
                  }}
                  onDelete={async () => {
                    switch (reminder.sourceType) {
                      case 'db':
                        await storage.deleteReminder(reminder.id);
                        break;
                      case 'vaccination':
                        if (reminder.sourceId) await storage.deleteVaccination(reminder.sourceId);
                        break;
                      case 'deworming':
                        if (reminder.sourceId) await storage.deleteDeworming(reminder.sourceId);
                        break;
                      case 'bill':
                        if (reminder.sourceId) await storage.deleteBill(reminder.sourceId);
                        break;
                      default:
                        break;
                    }
                    await load();
                  }}
                />
              ))
            )}
          </ScrollView>
        </View>

        {/* Overdue Column */}
        <View style={styles.column}>
          <View style={[styles.columnHeader, { backgroundColor: theme.danger }]}>
            <ThemedText type="h4" style={{ color: theme.buttonText }}>Overdue</ThemedText>
            <ThemedText type="small" style={{ color: theme.buttonText, opacity: 0.8 }}>{overdueReminders.length}</ThemedText>
          </View>
          <ScrollView 
            style={styles.columnContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            {overdueReminders.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>No overdue reminders</ThemedText>
              </View>
            ) : (
              overdueReminders.map((reminder) => (
                <ReminderCardWithDelete key={reminder.id} reminder={reminder} theme={theme} onDelete={async () => {
                  switch (reminder.sourceType) {
                    case 'db':
                      await storage.deleteReminder(reminder.id);
                      break;
                    case 'vaccination':
                      if (reminder.sourceId) await storage.deleteVaccination(reminder.sourceId);
                      break;
                    case 'deworming':
                      if (reminder.sourceId) await storage.deleteDeworming(reminder.sourceId);
                      break;
                    case 'bill':
                      if (reminder.sourceId) await storage.deleteBill(reminder.sourceId);
                      break;
                    default:
                      break;
                  }
                  await load();
                }} />
              ))
            )}
          </ScrollView>
        </View>
      </View>

      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: theme.backgroundRoot }]}>
            <ThemedText type="h3">Add Reminder</ThemedText>

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Title</ThemedText>
            <ThemedTextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Reminder title"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Date</ThemedText>
            <DateInput
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Time</ThemedText>
            <ThemedTextInput
              value={time}
              onChangeText={setTime}
              placeholder="HH:MM"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Responsible Staff</ThemedText>
            <View style={styles.staffRow}>
              {staff.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setResponsibleStaff(s)}
                  style={[styles.staffChip, { backgroundColor: responsibleStaff === s ? theme.primary : theme.backgroundSecondary }]}
                >
                  <ThemedText type="small" style={{ color: responsibleStaff === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                </Pressable>
              ))}
            </View>

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Details</ThemedText>
            <ThemedTextInput
              value={details}
              onChangeText={setDetails}
              placeholder="Details or instructions"
              placeholderTextColor={theme.textSecondary}
              multiline
              style={[styles.textArea, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Tasks</ThemedText>
            <View style={styles.taskRow}>
              <ThemedTextInput
                value={taskInput}
                onChangeText={setTaskInput}
                placeholder="Add task"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border }]}
              />
              <Pressable onPress={addTask} style={[styles.addTaskButton, { backgroundColor: theme.primary }]}>
                <Feather name="plus" size={16} color={theme.buttonText} />
              </Pressable>
            </View>
            {tasks.map((t, i) => (
              <View key={`${t}-${i}`} style={styles.taskItem}>
                <ThemedText type="small" style={{ color: theme.text }}>{t}</ThemedText>
                <Pressable onPress={() => removeTask(i)}>
                  <Feather name="x" size={14} color={theme.textSecondary} />
                </Pressable>
              </View>
            ))}

            <View style={styles.buttonRow}>
              <Button onPress={handleSave} style={{ flex: 1 }}>Save</Button>
              <Button onPress={() => setShowModal(false)}>Cancel</Button>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!viewingReminder} animationType="fade" transparent onRequestClose={() => setViewingReminder(null)}>
        <View style={styles.modalOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setViewingReminder(null)} />
          <View style={[styles.modalSheet, { backgroundColor: theme.backgroundRoot }]}>
            {viewingReminder && (
              <>
                <ThemedText type="h3">Reminder</ThemedText>
                <ThemedText type="body" style={{ marginTop: Spacing.sm }}>{viewingReminder.title}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Due: {viewingReminder.dueDate}</ThemedText>
                {viewingReminder.details ? (
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>{viewingReminder.details}</ThemedText>
                ) : null}
                {viewingReminder.tasks && viewingReminder.tasks.length > 0 ? (
                  <View style={{ marginTop: Spacing.sm }}>
                    {viewingReminder.tasks.map((t, i) => (
                      <ThemedText key={`${t}-${i}`} type="small" style={{ color: theme.textSecondary }}>
                        • {t}
                      </ThemedText>
                    ))}
                  </View>
                ) : null}
                <View style={styles.buttonRow}>
                  <Button onPress={() => setViewingReminder(null)} style={{ flex: 1 }}>Close</Button>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  columnsContainer: {
    flex: 1,
    flexDirection: "row",
    gap: Spacing.lg,
  },
  column: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  columnHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
  },
  columnContent: {
    flex: 1,
    padding: Spacing.md,
  },
  reminderCardItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.sm,
    flexShrink: 0,
  },
  cardContent: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  cardTitle: {
    fontWeight: "500",
    fontSize: 12,
  },
  deleteIcon: {
    padding: Spacing.xs,
    flexShrink: 0,
  },
  archivedCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  archivedRestoreButton: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginLeft: Spacing.sm,
  },
  emptyState: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    padding: Spacing.lg,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    maxHeight: "90%",
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.xs,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.xs,
    height: 90,
  },
  staffRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.sm,
  },
  staffChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  addTaskButton: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.xs,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
});
