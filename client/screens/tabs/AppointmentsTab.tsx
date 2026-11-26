import React, { useEffect, useState } from "react";
import { View, Pressable, ScrollView, Alert, Platform, useWindowDimensions } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { DateInput } from "@/components/DateInput";
import { TimeInput12Hour } from "@/components/TimeInput12Hour";
import { useToast } from "@/components/Toast";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Feather } from "@expo/vector-icons";
import { Button } from "@/components/Button";
import { ActionPill } from "@/components/ActionPill";
import { storage } from "@/lib/storage";
import sync from '@/lib/sync';
import { buildAppointmentReportHtml } from "@/lib/reportBuilder";
import { format24To12, getLocalTime, getLocalDate, formatDatetime } from "@/lib/timeFormat";
import type { Appointment, InventoryItem } from "@/types";

type Props = { petId?: string };

export default function AppointmentsTab({ petId }: Props) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [staff, setStaff] = useState<string[]>([]);
  const [editing, setEditing] = useState<Appointment | null>(null);

  // form
  const [date, setDate] = useState<string>(getLocalDate());
  const [time, setTime] = useState<string>(getLocalTime());
  const [type, setType] = useState<Appointment["type"]>("checkup");
  const [status, setStatus] = useState<Appointment["status"]>("scheduled");
  const [assignedStaff, setAssignedStaff] = useState<string>("");
  const [assignedStaffQuery, setAssignedStaffQuery] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [showReasonDropdown, setShowReasonDropdown] = useState<boolean>(false);

  const load = async () => {
    const all = await storage.getAppointments();
    const list = (all as Appointment[]).filter((a) => (petId ? a.petId === petId : true));
    // sort by date/time desc (fallback to 0 if missing)
    list.sort((a, b) => {
      const aTime = a.date && a.time ? new Date(a.date + 'T' + a.time).getTime() : 0;
      const bTime = b.date && b.time ? new Date(b.date + 'T' + b.time).getTime() : 0;
      return aTime - bTime;
    });
    setAppointments(list);
    const s = await storage.getStaff();
    const names = Array.isArray(s) ? s.map((x:any) => typeof x === 'string' ? x : x.name) : [];
    setStaff(names.length ? names : ["Dr. Sarah Johnson", "Dr. Michael Chen"]);
    const inv = await storage.getInventory().catch(() => []);
    const invList = Array.isArray(inv) ? inv : [];
    setInventory(invList as InventoryItem[]);
  };

  useEffect(() => {
    load();
  }, [petId]);

  useEffect(() => {
    if (editing) return;
    if (!date) return;
    if (!time) {
      setTime(getLocalTime());
    }
  }, [editing, date, time]);

  const assignedStaffMatches = assignedStaffQuery.trim().length >= 2
    ? staff
        .filter((s) => s.toLowerCase().includes(assignedStaffQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const reasonMatches = notes.trim().length >= 2
    ? inventory
        .filter((item) => String(item.name || '').toLowerCase().includes(notes.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const openAdd = () => {
    setEditing(null);
    setDate(getLocalDate());
    setTime(getLocalTime());
    setType('checkup');
    setStatus('scheduled');
    setAssignedStaff(staff[0] || '');
    setAssignedStaffQuery('');
    setNotes('');
  };

  const handleSave = async () => {
    if (!date || !time) {
      showToast('Missing required fields', 'warning');
      return;
    }

    try {
      if (editing) {
        const updates = { date, time, type, status, notes, assignedStaff };
        await storage.updateAppointment(editing.id, updates as any);
        setAppointments((p) => p.map((x) => x.id === editing.id ? { ...x, ...updates } as Appointment : x));
        setEditing(null);
        await load(); // Reload to verify backend persistence
        return;
      }

      const pet = await storage.getPets();
      const petObj = pet.find((p) => p.id === petId);
      const newAppt: Appointment = {
        id: Date.now().toString(),
        petId: petId || 'unknown',
        petName: petObj?.name || '',
        petSpecies: petObj?.species || 'other',
        ownerName: petObj?.owner || '',
        date,
        time,
        type,
        status,
        assignedStaff,
        notes,
      };

      const saved = await storage.addAppointment(newAppt as any);
      setAppointments((p) => [saved, ...p]);
      setEditing(null);
      openAdd();
      await load(); // Reload to verify backend persistence
    } catch (error) {
      console.error('Failed to save appointment:', error);
      showToast('Failed to save appointment', 'error');
    }
  };

  const startEdit = (a: Appointment) => {
    setEditing(a);
    setDate(a.date);
    setTime(a.time);
    setType(a.type);
    setStatus(a.status);
    setAssignedStaff(a.assignedStaff || staff[0] || '');
    setAssignedStaffQuery(a.assignedStaff || '');
    setNotes(a.notes || '');
  };

  const markCompleted = async (a: Appointment) => {
    if (a.status === 'completed') return;
    await storage.updateAppointment(a.id, { status: 'completed' } as any);
    setAppointments((p) => p.map((x) => x.id === a.id ? { ...x, status: 'completed' } : x));
  };

  const handlePrintAppointment = async (a: Appointment) => {
    try {
      const pet = await storage.getPet(a.petId);
      const clinic = await storage.getDoctor();
      const petObj = pet || { name: '', age: '', species: '', owner: '', breed: '', gender: '', dob: '', weight: '', neutered: false, microchipId: '', allergies: [], insurance: undefined };
      const reportData = {
        patient: {
          ref: (petObj as any).ref || 'N/A',
          ownerName: petObj.owner || a.ownerName || 'N/A',
          phoneNumber: (petObj as any).ownerPhone || 'N/A',
          email: (petObj as any).ownerEmail || 'N/A',
          petName: a.petName || petObj.name || 'N/A',
          petSpecies: a.petSpecies || petObj.species || 'N/A',
          petBreed: petObj.breed || 'N/A',
          petGender: petObj.gender || 'N/A',
          petDOB: petObj.dob,
          petWeight: petObj.weight,
          petNeutered: petObj.neutered || false,
          microchipId: petObj.microchipId || '',
          allergies: petObj.allergies || [],
          insurance: petObj.insurance ? (petObj.insurance.provider ? `${petObj.insurance.provider} (${petObj.insurance.policyNumber || ''})` : undefined) : 'None',
        },
        clinic: {
          clinicName: clinic?.clinicName || 'Clinic Name',
          email: clinic?.email || '',
          contactInfo: clinic?.contactInfo || clinic?.phoneNumber || '',
          photoUrl: clinic?.photoUrl || '',
        },
        appointments: [a],
      };
      const html = buildAppointmentReportHtml(reportData as any);
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error generating appointment report:', error);
      Alert.alert('Error', 'Failed to generate appointment report');
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (Platform.OS === 'web') {
      const confirmed = confirm('Delete Appointment?\n\nThis action cannot be undone. This appointment will be permanently removed.');
      if (!confirmed) return;
      try {
        await storage.deleteAppointment(id);
        await load(); // Reload to verify backend deletion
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
                await storage.deleteAppointment(id);
                await load(); // Reload to verify backend deletion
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

  return (
    <View style={{ marginTop: Spacing.lg }}>
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: Spacing.lg, alignItems: 'flex-start' }}>
        {/* LEFT COLUMN - FORM (ALWAYS VISIBLE, 50% WIDTH) */}
        <View style={{ width: isWide ? '50%' : '100%', minWidth: 280, paddingHorizontal: Spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
            <ThemedText type="h3">{editing ? 'Edit Appointment' : 'Add Appointment'}</ThemedText>
            {editing && (
              <Pressable onPress={() => openAdd()}>
                <ThemedText type="small" style={{ color: theme.primary }}>Clear</ThemedText>
              </Pressable>
            )}
          </View>

          <ScrollView style={{ maxHeight: 600 }}>
            <View
              style={{
                flexDirection: width >= 720 ? 'row' : 'column',
                gap: Spacing.sm,
                marginBottom: Spacing.md,
                alignItems: width >= 720 ? 'center' : 'stretch',
              }}
            >
              <View style={{ width: '100%', maxWidth: width >= 720 ? 220 : undefined, minWidth: width >= 720 ? 180 : undefined }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Date *{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                    *
                  </ThemedText>
                </View>
                <DateInput 
                  value={date} 
                  onChangeText={setDate} 
                  placeholder="Date (YYYY-MM-DD)"
                  placeholderTextColor={theme.textSecondary}
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md }}
                />
              </View>

              <View style={{ flex: 1, width: '100%', minWidth: width >= 720 ? 240 : undefined }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Time *{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                    *
                  </ThemedText>
                </View>
                <TimeInput12Hour value={time} onChange={setTime} />
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Appointment type{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
              {['checkup','procedure','vaccination','deworming'].map(t => (
                <Pressable key={t} onPress={() => setType(t as any)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: type === t ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: type === t ? theme.buttonText : theme.text, textTransform: 'capitalize' }}>{t}</ThemedText>
                </Pressable>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Reason{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ThemedTextInput
              value={notes}
              onChangeText={(text) => {
                setNotes(text);
                if (text.trim().length >= 2) {
                  setShowReasonDropdown(true);
                } else {
                  setShowReasonDropdown(false);
                }
              }}
              placeholder="Type reason or search inventory"
              placeholderTextColor={theme.textSecondary}
              style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.sm }}
            />
            {showReasonDropdown && reasonMatches.length > 0 && (
              <View style={{ marginBottom: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                <ScrollView style={{ maxHeight: 160 }}>
                  {reasonMatches.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        setNotes(item.name || '');
                        setShowReasonDropdown(false);
                      }}
                      style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                    >
                      <ThemedText type="small">{item.name}</ThemedText>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Status{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
              {['scheduled','in_progress','completed','cancelled'].map(s => (
                <Pressable key={s} onPress={() => setStatus(s as any)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: status === s ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: status === s ? theme.buttonText : theme.text, textTransform: 'capitalize' }}>{s.replace('_',' ')}</ThemedText>
                </Pressable>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Assigned staff{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ThemedTextInput
              value={assignedStaffQuery}
              onChangeText={(text) => {
                setAssignedStaffQuery(text);
                setAssignedStaff(text);
              }}
              placeholder="Search staff name"
              placeholderTextColor={theme.textSecondary}
              style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.md }}
            />
            {assignedStaffMatches.length > 0 && (
              <View style={{ marginTop: -Spacing.md, marginBottom: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                {assignedStaffMatches.map((name) => (
                  <Pressable
                    key={name}
                    onPress={() => {
                      setAssignedStaff(name);
                      setAssignedStaffQuery(name);
                    }}
                    style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                  >
                    <ThemedText type="small">{name}</ThemedText>
                  </Pressable>
                ))}
              </View>
            )}

            <Button onPress={handleSave} style={{ marginBottom: Spacing.md }}>
              <ThemedText type="body" style={{ color: theme.buttonText }}>{editing ? 'Update Appointment' : 'Save Appointment'}</ThemedText>
            </Button>
          </ScrollView>
        </View>

        {/* RIGHT COLUMN - HISTORY LIST (50% WIDTH) */}
        <View style={{ width: isWide ? '50%' : '100%', minWidth: 280, paddingHorizontal: Spacing.md }}>
          <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>History</ThemedText>

          {appointments.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: Spacing['5xl'] }}>
              <Feather name="calendar" size={40} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>No appointments recorded</ThemedText>
            </View>
          ) : (
            <ScrollView>
              {appointments.map((a) => (
                <View key={a.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
                    <ThemedText type="body" style={{ fontWeight: '600' }}>{`${a.date} - ${format24To12(a.time)}`}</ThemedText>
                    <View style={{ paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: BorderRadius.sm, backgroundColor: a.status === 'completed' ? theme.success + '20' : a.status === 'cancelled' ? theme.danger + '20' : theme.primary + '20' }}>
                      <ThemedText type="small" style={{ color: a.status === 'completed' ? theme.success : a.status === 'cancelled' ? theme.danger : theme.primary, fontWeight: '600', textTransform: 'capitalize' }}>{a.status.replace('_',' ')}</ThemedText>
                    </View>
                  </View>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, textTransform: 'capitalize' }}>{a.type}</ThemedText>
                  {a.notes && <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>Reason: {a.notes}</ThemedText>}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md }}>
                    <ActionPill label="View" icon="eye" onPress={() => startEdit(a)} />
                    <ActionPill label="Edit" icon="edit-2" onPress={() => startEdit(a)} />
                    <ActionPill label="Print" icon="printer" onPress={() => handlePrintAppointment(a)} />
                    <ActionPill label="Delete" icon="trash-2" tone="danger" onPress={() => handleDeleteAppointment(a.id)} />
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </View>
  );
}
