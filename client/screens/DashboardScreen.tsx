import React, { useMemo, useState, useEffect } from "react";
import { View, FlatList, StyleSheet, RefreshControl, Pressable, useWindowDimensions, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { AppointmentCard } from "@/components/AppointmentCard";
import { ReminderCard } from "@/components/ReminderCard";
import { BroadcastCard } from "@/components/BroadcastCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { toCentsInt } from "@/lib/money";
import { useAuth } from "@/contexts/AuthContext";
import { useTab } from "@/contexts/TabContext";
import type { Appointment, Reminder, Broadcast, Pet, Bill, Vaccination, DewormingRecord } from "@/types";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { authToken } = useAuth();
  const { openTab } = useTab();
  const { width } = useWindowDimensions();

  const isSmallScreen = width < 768;

  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [dewormings, setDewormings] = useState<DewormingRecord[]>([]);
  const [archivedPets, setArchivedPets] = useState<Pet[]>([]);

  const loadData = async () => {
    try {
      const [localApts, localPets, localVaxs, localDews, inv, billData, localReminders, archivedPetsList, broadcastData] = await Promise.all([
        storage.getAppointments(),
        storage.getPets(),
        storage.getVaccinations(),
        storage.getDewormings(),
        storage.getInventory(),
        storage.getBills(),
        storage.getReminders(),
        storage.getArchivedPets(),
        storage.getBroadcasts(),
      ]);

      setAppointments(localApts || []);
      setPets(localPets || []);
      setVaccinations((Array.isArray(localVaxs) ? localVaxs : []) as Vaccination[]);
      setDewormings((Array.isArray(localDews) ? localDews : []) as DewormingRecord[]);
      setInventory(Array.isArray(inv) ? inv : []);
      setBills(Array.isArray(billData) ? billData : []);
      setReminders(Array.isArray(localReminders) ? localReminders : []);
      setArchivedPets(Array.isArray(archivedPetsList) ? archivedPetsList : []);
      setBroadcasts(Array.isArray(broadcastData) ? broadcastData : []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, [authToken]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const todayAppointments = appointments
    .filter((a) => a.date === new Date().toISOString().split('T')[0])
    .slice(0, 5);

  type DashboardReminder = Reminder & {
    sourceType: 'db' | 'appointment' | 'vaccination' | 'deworming' | 'inventory' | 'bill';
    sourceId?: string;
  };

  const appointmentIndex = useMemo(() => new Map(appointments.map((a) => [a.id, a])), [appointments]);
  const vaccinationIndex = useMemo(() => new Map(vaccinations.map((v) => [v.id, v])), [vaccinations]);
  const dewormingIndex = useMemo(() => new Map(dewormings.map((d) => [d.id, d])), [dewormings]);
  const billIndex = useMemo(() => new Map(bills.map((b) => [b.id, b])), [bills]);
  const petIndex = useMemo(() => new Map(pets.map((p) => [p.id, p])), [pets]);
  const archivedPetIds = useMemo(() => new Set(archivedPets.map((p) => p.id)), [archivedPets]);

  const toDateOnly = (value?: string) => (value || '').split('T')[0];

  const parseDateTime = (dateStr?: string, timeStr?: string) => {
    if (!dateStr) return null;
    const timeValue = timeStr && timeStr.length >= 4 ? timeStr : '00:00';
    const parsed = new Date(`${dateStr}T${timeValue}:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  };

  const addDays = (dateStr: string, days: number) => {
    const parsed = new Date(dateStr);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    parsed.setDate(parsed.getDate() + days);
    return parsed.toISOString().split('T')[0];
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

  const hasActivePet = (petId?: string) => {
    if (!petId || petId === 'general') return true;
    return petIndex.has(petId) && !archivedPetIds.has(petId);
  };

  const buildDashboardReminders = () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    const dbReminders: DashboardReminder[] = reminders
      .filter((r) => {
        const petId = (r as any).petId || (r as any).patientId;
        return !r.completed && !r.tomorrow && isDueToday(r.dueDate) && hasActivePet(petId);
      })
      .map((r) => {
        const petId = (r as any).petId || (r as any).patientId;
        const pet = petId ? petIndex.get(petId) : undefined;
        const petName = pet?.name || 'Patient';
        const typeLabel = r.type ? r.type.charAt(0).toUpperCase() + r.type.slice(1) : 'Reminder';
        return { ...r, title: `${petName} • ${typeLabel}`, sourceType: 'db' } as DashboardReminder;
      });

    const appointmentReminders: DashboardReminder[] = appointments
      .filter((a) => hasActivePet(a.petId) && isWithinNextHour(a.date, a.time) && a.status !== 'completed' && a.status !== 'cancelled' && a.status !== 'no-show')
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

    const vaccinationReminders: DashboardReminder[] = vaccinations
      .filter((v) => {
        if (!hasActivePet(v.petId)) return false;
        const dueDate = v.administeredDate || v.nextDueDate;
        return isDueToday(dueDate) && v.status !== 'given';
      })
      .map((v) => ({
        id: `vax_${v.id}`,
        petId: v.petId || 'general',
        type: 'vaccination' as const,
        title: `Vaccination due • ${petIndex.get(v.petId || '')?.name || 'Patient'}`,
        dueDate: v.administeredDate || v.nextDueDate || todayStr,
        completed: v.status === 'given',
        notificationsEnabled: true,
        sourceType: 'vaccination',
        sourceId: v.id,
      }));

    const overdueVaccinations: DashboardReminder[] = vaccinations
      .filter((v) => {
        if (!hasActivePet(v.petId)) return false;
        const dueDate = v.administeredDate || v.nextDueDate;
        return !!dueDate && toDateOnly(dueDate) < todayStr && v.status !== 'given';
      })
      .map((v) => ({
        id: `vax_over_${v.id}`,
        petId: v.petId || 'general',
        type: 'vaccination' as const,
        title: `Overdue vaccination • ${petIndex.get(v.petId || '')?.name || 'Patient'}`,
        dueDate: v.administeredDate || v.nextDueDate || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'vaccination',
        sourceId: v.id,
      }));

    const dewormingReminders: DashboardReminder[] = dewormings
      .filter((d) => {
        if (!hasActivePet(d.petId)) return false;
        const dueDate = d.date || (d as any).adminDate || d.nextDueDate;
        return isDueToday(dueDate) && d.status !== 'given';
      })
      .map((d) => ({
        id: `dew_${d.id}`,
        petId: d.petId || 'general',
        type: 'followup' as const,
        title: `Deworming due • ${petIndex.get(d.petId || '')?.name || 'Patient'}`,
        dueDate: d.date || (d as any).adminDate || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'deworming',
        sourceId: d.id,
      }));

    const visibleInventoryTypes = new Set(['medicine', 'procedure', 'vaccine', 'deworming', 'store']);
    const lowStockReminders: DashboardReminder[] = inventory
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

    const unpaidBillReminders: DashboardReminder[] = bills
      .filter((b) => {
        if (!hasActivePet(b.petId)) return false;
        const billStatus = (b.paymentStatus || b.status || '').toLowerCase();
        if (billStatus === 'paid') return false;
        if (billStatus === 'partially_paid' || billStatus === 'due') return true;
        return typeof b.balanceAmount === 'number' && b.balanceAmount > 0;
      })
      .map((b) => ({
        id: `bill_${b.id}`,
        petId: b.petId || 'general',
        type: 'billing' as const,
        title: `Invoice due • ${b.petId ? (petIndex.get(b.petId)?.name || 'Patient') : 'Clinic'}`,
        dueDate: b.date || todayStr,
        completed: false,
        notificationsEnabled: true,
        sourceType: 'bill',
        sourceId: b.id,
      }));

    return [
      ...dbReminders,
      ...appointmentReminders,
      ...vaccinationReminders,
      ...dewormingReminders,
      ...overdueVaccinations,
      ...lowStockReminders,
      ...unpaidBillReminders,
    ].slice(0, 8);
  };

  const upcomingReminders = buildDashboardReminders();
  const hasPendingReminders = upcomingReminders.some((r) => !r.completed);
  const notificationPreview = upcomingReminders.slice(0, 3);

  const quickActions = [
    {
      label: "New Appointment",
      icon: "calendar" as const,
      backgroundColor: theme.primaryLight,
      iconColor: theme.primary,
      onPress: () => navigation.navigate("AddAppointment"),
    },
    {
      label: "New Patient",
      icon: "plus" as const,
      backgroundColor: theme.successLight,
      iconColor: theme.success,
      onPress: () => navigation.navigate("AddPet"),
    },
    {
      label: "New Estimate",
      icon: "package" as const,
      backgroundColor: theme.warningLight,
      iconColor: theme.warning,
      onPress: () => navigation.navigate("EstimateBill", { isEstimate: true }),
    },
    {
      label: "New Invoice",
      icon: "file-text" as const,
      backgroundColor: theme.successLight,
      iconColor: theme.success,
      onPress: () => navigation.navigate("WalkinInvoice"),
    },
  ];

  const renderQuickActionsSection = () => (
    <View style={styles.sectionContainer}>
      <ThemedText type="body" style={styles.sectionHeading}>
        Quick Actions
      </ThemedText>
      <View style={styles.quickActionsColumn}>
        {quickActions.map((action) => (
          <Pressable
            key={action.label}
            style={[styles.quickAction, { backgroundColor: action.backgroundColor }]}
            onPress={action.onPress}
          >
            <ThemedText type="body" style={styles.quickActionLabel}>
              {action.label}
            </ThemedText>
            <View style={[styles.quickActionIcon, { backgroundColor: action.iconColor }]}>
              <Feather name={action.icon} size={18} color="#FFFFFF" />
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderNotificationsSection = () => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <ThemedText type="body" style={styles.sectionHeading}>
          Notifications
        </ThemedText>
      </View>

      {broadcasts.length > 0 ? (
        <View style={styles.broadcastsContainer}>
          {broadcasts.slice(0, 2).map((broadcast) => (
            <BroadcastCard
              key={broadcast.id}
              broadcast={broadcast}
              onPress={() => {}}
            />
          ))}
        </View>
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="bell" size={32} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            No notifications
          </ThemedText>
        </View>
      )}
    </View>
  );

  const renderRemindersSection = () => (
    <View style={styles.sectionStack}>
      <View style={styles.sectionHeader}>
        <ThemedText type="body" style={styles.sectionHeading}>
          Reminders
        </ThemedText>
        <Pressable onPress={() => navigation.navigate("Reminders")}>
          <ThemedText type="small" style={{ color: theme.primary, fontSize: 12 }}>View All</ThemedText>
        </Pressable>
      </View>
      {upcomingReminders.length > 0 ? (
        upcomingReminders.slice(0, 5).map((reminder) => (
          <ReminderCard
            key={reminder.id}
            reminder={reminder}
            onPress={() => handleViewReminder(reminder as DashboardReminder)}
            onPostpone={() => handlePostponeReminder(reminder as DashboardReminder)}
            onComplete={() => handleCompleteReminder(reminder as DashboardReminder)}
            onDelete={() => handleDeleteReminder(reminder as DashboardReminder)}
          />
        ))
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}> 
          <Feather name="bell" size={32} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            No reminders
          </ThemedText>
        </View>
      )}
    </View>
  );

  const renderAppointmentsSection = () => (
    <View style={styles.sectionStack}>
      <View style={styles.sectionHeader}>
        <ThemedText type="body" style={styles.sectionHeading}>
          Today's Appointments
        </ThemedText>
        <Pressable onPress={() => navigation.navigate("CalendarTab")}>
          <ThemedText type="small" style={{ color: theme.primary, fontSize: 12 }}>View All</ThemedText>
        </Pressable>
      </View>
      {todayAppointments.length > 0 ? (
        todayAppointments.map((apt) => {
          const pet = apt.petId ? pets.find((item) => item.id === apt.petId) : undefined;
          return (
            <AppointmentCard
              key={apt.id}
              appointment={apt}
              onPress={() => {
                if (pet) {
                  openTab({ type: 'pet', title: pet.name, data: pet });
                }
              }}
              onDelete={() => handleDeleteAppointment(apt.id)}
            />
          );
        })
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}> 
          <Feather name="calendar" size={32} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            No appointments today
          </ThemedText>
        </View>
      )}
    </View>
  );

  const renderDashboardContent = () => {
    if (isSmallScreen) {
      return (
        <View>
          {renderQuickActionsSection()}
          {renderNotificationsSection()}
          {renderRemindersSection()}
          {renderAppointmentsSection()}
        </View>
      );
    }

    return (
      <View style={styles.dashboardColumns}>
        <View style={styles.dashboardLeftRail}>
          {renderQuickActionsSection()}
          {renderNotificationsSection()}
        </View>
        <View style={styles.dashboardRightRail}>
          {renderRemindersSection()}
          {renderAppointmentsSection()}
        </View>
      </View>
    );
  };

  const handleViewReminder = (reminder: DashboardReminder) => {
    const petId = reminder.petId && reminder.petId !== 'general' ? reminder.petId : undefined;
    const pet = petId ? pets.find(p => p.id === petId) : undefined;
    
    switch (reminder.sourceType) {
      case 'appointment':
        if (pet) {
          openTab({ type: 'pet', title: pet.name, data: pet });
        } else {
          navigation.navigate('CalendarTab');
        }
        break;
      case 'vaccination':
        if (pet) {
          openTab({ type: 'pet', title: pet.name, data: pet });
        }
        break;
      case 'deworming':
        if (pet) {
          openTab({ type: 'pet', title: pet.name, data: pet });
        }
        break;
      case 'inventory':
        navigation.navigate('Inventory');
        break;
      case 'bill':
        if (pet) {
          openTab({ type: 'pet', title: pet.name, data: pet });
        } else {
          navigation.navigate('BillingTab');
        }
        break;
      case 'db':
      default:
        if (pet) {
          openTab({ type: 'pet', title: pet.name, data: pet });
        }
        break;
    }
  };

  const handleCompleteReminder = async (reminder: DashboardReminder) => {
    const todayStr = new Date().toISOString().split('T')[0];
    try {
      switch (reminder.sourceType) {
        case 'db':
          await storage.updateReminder(reminder.id, { ...reminder, completed: true });
          break;
        case 'appointment':
          if (reminder.sourceId) {
            await storage.updateAppointment(reminder.sourceId, { status: 'completed' } as any);
          }
          break;
        case 'vaccination':
          if (reminder.sourceId) {
            await storage.updateVaccination(reminder.sourceId, { status: 'given', administeredDate: todayStr });
          }
          break;
        case 'deworming':
          if (reminder.sourceId) {
            await storage.updateDeworming(reminder.sourceId, { date: todayStr, adminDate: todayStr } as any);
          }
          break;
        case 'bill':
          if (reminder.sourceId) {
            const bill = billIndex.get(reminder.sourceId);
            const total = toCentsInt(bill?.total || 0);
            await storage.updateBill(reminder.sourceId, {
              status: 'paid',
              paymentStatus: 'paid',
              paidAmount: total,
              balanceAmount: 0,
            } as any);
          }
          break;
        default:
          handleViewReminder(reminder);
          return;
      }
      await loadData();
    } catch (error) {
      console.error('Reminder completion failed:', error);
    }
  };

  const handlePostponeReminder = async (reminder: DashboardReminder) => {
    const targetDate = addDays(reminder.dueDate || new Date().toISOString().split('T')[0], 1);
    try {
      switch (reminder.sourceType) {
        case 'db':
          await storage.updateReminder(reminder.id, { ...reminder, dueDate: targetDate, tomorrow: true });
          break;
        case 'appointment': {
          const appt = reminder.sourceId ? appointmentIndex.get(reminder.sourceId) : undefined;
          if (reminder.sourceId && appt) {
            await storage.updateAppointment(reminder.sourceId, { date: targetDate, time: appt.time } as any);
          }
          break;
        }
        case 'vaccination':
          if (reminder.sourceId) {
            await storage.updateVaccination(reminder.sourceId, { administeredDate: targetDate, status: 'scheduled' });
          }
          break;
        case 'deworming':
          if (reminder.sourceId) {
            await storage.updateDeworming(reminder.sourceId, { date: targetDate, adminDate: targetDate } as any);
          }
          break;
        case 'bill':
          if (reminder.sourceId) {
            await storage.updateBill(reminder.sourceId, { date: targetDate } as any);
          }
          break;
        default:
          handleViewReminder(reminder);
          return;
      }
      await loadData();
    } catch (error) {
      console.error('Reminder postpone failed:', error);
    }
  };

  const handleArchiveReminder = async (reminder: DashboardReminder) => {
    if (reminder.sourceType !== 'db') {
      handleViewReminder(reminder);
      return;
    }
    await storage.deleteReminder(reminder.id);
    await loadData();
  };

  const handleDeleteReminder = async (reminder: DashboardReminder) => {
    if (Platform.OS === 'web') {
      const confirmed = confirm('Delete Reminder?\n\nThis action cannot be undone.');
      if (!confirmed) return;
    } else {
      let confirmed = false;
      await new Promise<void>(resolve => {
        Alert.alert('Delete Reminder', 'This action cannot be undone.', [
          { text: 'Cancel', onPress: () => resolve() },
          { text: 'Delete', onPress: () => { confirmed = true; resolve(); }, style: 'destructive' },
        ]);
      });
      if (!confirmed) return;
    }
    try {
      switch (reminder.sourceType) {
        case 'db':
          await storage.deleteReminder(reminder.id);
          break;
        case 'appointment':
          if (reminder.sourceId) {
            await storage.deleteAppointment(reminder.sourceId);
          }
          break;
        case 'vaccination':
          if (reminder.sourceId) {
            await storage.deleteVaccination(reminder.sourceId);
          }
          break;
        case 'deworming':
          if (reminder.sourceId) {
            await storage.deleteDeworming(reminder.sourceId);
          }
          break;
        case 'bill':
          if (reminder.sourceId) {
            await storage.deleteBill(reminder.sourceId);
          }
          break;
        default:
          break;
      }
      await loadData();
    } catch (error) {
      console.error('Error deleting reminder:', error);
      Alert.alert('Error', 'Failed to delete reminder');
    }
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (Platform.OS === 'web') {
      const confirmed = confirm('Delete Appointment?\n\nThis action cannot be undone.');
      if (!confirmed) return;
      try {
        await storage.deleteAppointment(appointmentId);
        await loadData();
      } catch (error) {
        console.error('Error deleting appointment:', error);
        alert('Failed to delete appointment. Please try again.');
      }
    } else {
      Alert.alert(
        'Delete Appointment',
        'This action cannot be undone. This appointment will be permanently removed.',
        [
          { text: 'Cancel', onPress: () => {} },
          {
            text: 'Delete',
            onPress: async () => {
              try {
                await storage.deleteAppointment(appointmentId);
                await loadData();
              } catch (error) {
                console.error('Error deleting appointment:', error);
                alert('Failed to delete appointment. Please try again.');
              }
            },
            style: 'destructive',
          },
        ]
      );
    }
  };

  const sections = [
    { type: "stats" },
    { type: "dashboardContent" },
  ];

  const renderSection = ({ item }: { item: { type: string } }) => {
    switch (item.type) {
      case "stats":
        return (
          <View style={styles.statsContainer}>
            {isSmallScreen ? (
              <>
                <View style={styles.statsRow}>
                  <View style={styles.statHalf}>
                    <StatCard
                      title="Total Patients"
                      value={pets.length}
                      icon="heart"
                      color="primary"
                      compact
                      onPress={() => navigation.navigate("PatientsTab")}
                    />
                  </View>
                  <View style={styles.statHalf}>
                    <StatCard
                      title="Open Reminders"
                      value={upcomingReminders.length}
                      icon="bell"
                      color="warning"
                      compact
                      onPress={() => navigation.navigate("Reminders")}
                      blinkIcon={hasPendingReminders}
                    />
                  </View>
                </View>
                <View style={[styles.statsRow, { marginTop: Spacing.sm }]}>
                  <View style={styles.statHalf}>
                    <StatCard
                      title="Today's Appointments"
                      value={todayAppointments.length}
                      icon="calendar"
                      color="success"
                      compact
                      onPress={() => navigation.navigate("CalendarTab")}
                    />
                  </View>
                  <View style={styles.statHalf}>
                    <StatCard
                      title="This Week"
                      value={appointments.length}
                      icon="activity"
                      color="danger"
                      compact
                      onPress={() => navigation.navigate("CalendarTab")}
                    />
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.statsSingleRow}>
                <View style={styles.statQuarter}>
                  <StatCard
                    title="Total Patients"
                    value={pets.length}
                    icon="heart"
                    color="primary"
                    compact
                    onPress={() => navigation.navigate("PatientsTab")}
                  />
                </View>
                <View style={styles.statQuarter}>
                  <StatCard
                    title="Open Reminders"
                    value={upcomingReminders.length}
                    icon="bell"
                    color="warning"
                    compact
                    onPress={() => navigation.navigate("Reminders")}
                    blinkIcon={hasPendingReminders}
                  />
                </View>
                <View style={styles.statQuarter}>
                  <StatCard
                    title="Today's Appointments"
                    value={todayAppointments.length}
                    icon="calendar"
                    color="success"
                    compact
                    onPress={() => navigation.navigate("CalendarTab")}
                  />
                </View>
                <View style={styles.statQuarter}>
                  <StatCard
                    title="This Week"
                    value={appointments.length}
                    icon="activity"
                    color="danger"
                    compact
                    onPress={() => navigation.navigate("CalendarTab")}
                  />
                </View>
              </View>
            )}
          </View>
        );

      case "dashboardContent":
        return renderDashboardContent();

      default:
        return null;
    }
  };

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={sections}
      renderItem={renderSection}
      keyExtractor={(item) => item.type}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  statsContainer: {
    marginBottom: Spacing.lg,
  },
  statsSingleRow: {
    flexDirection: "row",
    marginHorizontal: -4,
  },
  statQuarter: {
    flex: 1,
    paddingHorizontal: 4,
  },
  statsRow: {
    flexDirection: "row",
    marginHorizontal: -4,
  },
  statHalf: {
    flex: 1,
    paddingHorizontal: 4,
  },
  sectionStack: {
    marginBottom: Spacing["2xl"],
  },
  sectionContainer: {
    marginBottom: Spacing["2xl"],
  },
  sectionHeading: {
    fontWeight: "600",
    fontSize: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  dashboardColumns: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.lg,
    marginBottom: Spacing["2xl"],
  },
  dashboardLeftRail: {
    flex: 0.95,
  },
  dashboardRightRail: {
    flex: 1.35,
  },
  quickActionsColumn: {
    gap: Spacing.md,
  },
  quickAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    minHeight: 56,
  },
  quickActionLabel: {
    flex: 1,
    fontWeight: "600",
    fontSize: 13,
    lineHeight: 18,
    paddingRight: Spacing.md,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  notificationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  broadcastsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  notificationIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
    marginTop: 2,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontWeight: "600",
    fontSize: 14,
    marginBottom: 2,
  },
  emptyCard: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
    borderRadius: BorderRadius.lg,
  },
});
