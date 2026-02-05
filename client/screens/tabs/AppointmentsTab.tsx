import React, { useEffect, useState } from "react";
import { View, Pressable, Modal, ScrollView, Alert } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Feather } from "@expo/vector-icons";
import { Button } from "@/components/Button";
import { storage } from "@/lib/storage";
import sync from '@/lib/sync';
import { buildAppointmentReportHtml } from "@/lib/reportBuilder";
import type { Appointment } from "@/types";

type Props = { petId?: string };

export default function AppointmentsTab({ petId }: Props) {
  const { theme } = useTheme();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [staff, setStaff] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [viewingAppointment, setViewingAppointment] = useState<Appointment | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // form
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState<string>("");
  const [type, setType] = useState<Appointment["type"]>("checkup");
  const [status, setStatus] = useState<Appointment["status"]>("scheduled");
  const [assignedStaff, setAssignedStaff] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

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
  };

  useEffect(() => { load(); }, [petId]);

  const openAdd = () => {
    setEditing(null);
    setDate(new Date().toISOString().split('T')[0]);
    setTime(new Date().toISOString().split('T')[1].slice(0,5));
    setType('checkup');
    setStatus('scheduled');
    setAssignedStaff(staff[0] || '');
    setNotes('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!date || !time) { Alert.alert('Validation', 'Please enter date and time'); return; }

    if (editing) {
      const updates = { date, time, type, status, notes, assignedStaff };
      await storage.updateAppointment(editing.id, updates as any);
      try { await sync.enqueueUpdate('appointments', editing.id, updates); } catch (e) { console.warn('enqueue appointment update failed', e); }
      setAppointments((p) => p.map((x) => x.id === editing.id ? { ...x, ...updates } as Appointment : x));
      setShowModal(false);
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
    setShowModal(false);
  };

  const startEdit = (a: Appointment) => {
    setEditing(a);
    setDate(a.date);
    setTime(a.time);
    setType(a.type);
    setStatus(a.status);
    setAssignedStaff(a.assignedStaff || staff[0] || '');
    setNotes(a.notes || '');
    setShowModal(true);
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

  const handleDeleteAppointment = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeleteAppointment = async () => {
    if (!deleteTargetId) return;
    try {
      await storage.deleteAppointment(deleteTargetId);
      const updated = appointments.filter(a => a.id !== deleteTargetId);
      setAppointments(updated);
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting appointment:', error);
      alert('Failed to delete appointment. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  return (
    <View style={{ marginTop: Spacing.lg }}>
      <Button onPress={openAdd} style={{ marginBottom: Spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Feather name="plus" size={16} color={theme.buttonText} style={{ marginRight: 6 }} />
          <ThemedText type="body" style={{ color: theme.buttonText }}>Add Appointment</ThemedText>
        </View>
      </Button>

      {appointments.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: Spacing['5xl'] }}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>No appointments recorded</ThemedText>
        </View>
      ) : (
        appointments.map((a) => (
          <View key={a.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <ThemedText type="body" style={{ fontWeight: '600' }}>{a.date} • {a.time}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>{a.status.toUpperCase()}</ThemedText>
            </View>
            <View style={{ marginTop: Spacing.xs, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>{a.type} •</ThemedText>
              <View style={{ flexDirection: 'row', marginLeft: Spacing.sm }}>
                {['scheduled','in_progress','completed','cancelled'].map(s => (
                  <View key={s} style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: BorderRadius.md, marginRight: Spacing.xs, backgroundColor: a.status === s ? theme.primary : theme.backgroundSecondary }}>
                    <ThemedText type="small" style={{ color: a.status === s ? theme.buttonText : theme.textSecondary, fontWeight: a.status === s ? '700' : '400' }}>{s.replace('_',' ')}</ThemedText>
                  </View>
                ))}
              </View>
            </View>
            {a.notes ? <ThemedText type="small" style={{ marginTop: Spacing.sm }}>{a.notes}</ThemedText> : null}
            <View style={{ flexDirection: 'row', marginTop: Spacing.md }}>
              <Pressable onPress={() => setViewingAppointment(a)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="eye" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText></Pressable>
              <Pressable onPress={() => startEdit(a)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="edit-2" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Edit</ThemedText></Pressable>
              <Pressable onPress={() => handlePrintAppointment(a)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="printer" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Print</ThemedText></Pressable>
              <Pressable onPress={() => handleDeleteAppointment(a.id)} style={{ flexDirection: 'row', alignItems: 'center' }}><Feather name="trash-2" size={14} color={theme.danger} /><ThemedText type="small" style={{ color: theme.danger, marginLeft: 6 }}>Delete</ThemedText></Pressable>
            </View>
          </View>
        ))
      )}

      <Modal visible={showModal} animationType="slide" transparent={true} onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowModal(false)} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '90%', paddingBottom: Spacing.lg }}>
            <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
              <ThemedText type="h3">{editing ? 'Edit Appointment' : 'Add Appointment'}</ThemedText>
              <ThemedTextInput value={date} onChangeText={setDate} placeholder="Date (YYYY-MM-DD)" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, color: theme.text }} />
              <ThemedTextInput value={time} onChangeText={setTime} placeholder="Time (HH:MM)" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, color: theme.text }} />

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Appointment type</ThemedText>
              <ScrollView horizontal style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {['checkup','procedure','vaccination','deworming'].map(t => (
                  <Pressable key={t} onPress={() => setType(t as any)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: type === t ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: type === t ? theme.buttonText : theme.text }}>{t}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Status</ThemedText>
              <ScrollView horizontal style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {['scheduled','in_progress','completed','cancelled'].map(s => (
                  <Pressable key={s} onPress={() => setStatus(s as any)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: status === s ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: status === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Assigned staff</ThemedText>
              <ScrollView horizontal style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {staff.map(s => (
                  <Pressable key={s} onPress={() => setAssignedStaff(s)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: assignedStaff === s ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: assignedStaff === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>

              <ThemedTextInput value={notes} onChangeText={setNotes} placeholder="Notes / instructions" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, height: 100, color: theme.text }} />

              <View style={{ flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.md }}>
                <Button onPress={handleSave} style={{ flex: 1 }}>Save</Button>
                <Button onPress={async () => {
                  await handleSave();
                  try {
                    const pet = await storage.getPet(petId);
                    const clinic = await storage.getDoctor();
                    const petObj = pet || { name: '', age: '', type: '', owner: '', ref: 'N/A' };
                    const apt: Appointment = {
                      id: editing?.id || Date.now().toString(),
                      petId: petId || 'unknown',
                      petName: petObj.name,
                      petSpecies: petObj.species || 'unknown',
                      ownerName: petObj.owner || '',
                      date,
                      time,
                      type: type as any,
                      status: status as any,
                      assignedStaff,
                      notes
                    };
                    const reportData = {
                      patient: {
                        ref: (petObj as any).ref || 'N/A',
                        ownerName: petObj.owner || 'N/A',
                        phoneNumber: (petObj as any).ownerPhone || 'N/A',
                        email: (petObj as any).ownerEmail || 'N/A',
                        petName: petObj.name || 'N/A',
                        petSpecies: petObj.species || 'N/A',
                        petBreed: petObj.breed || 'N/A',
                        petGender: petObj.gender || 'N/A',
                        petDOB: petObj.dob,
                        petWeight: petObj.weight,
                        petNeutered: petObj.neutered || false,
                        microchipId: petObj.microchipId || '',
                        allergies: petObj.allergies || [],
                        insurance: petObj.insurance || 'None',
                      },
                      clinic: {
                        clinicName: clinic?.clinicName || 'Clinic Name',
                        email: clinic?.email || '',
                        contactInfo: clinic?.phoneNumber || '',
                        photoUrl: clinic?.photoUrl || '',
                      },
                      appointments: [apt],
                    };
                    const html = buildAppointmentReportHtml(reportData as any);
                    const blob = new Blob([html], { type: 'text/html' });
                    const url = URL.createObjectURL(blob);
                    window.open(url, '_blank');
                  } catch (error) {
                    console.error('Error generating appointment report:', error);
                    Alert.alert('Error', 'Failed to generate appointment report');
                  }
                }} style={{ flex: 1 }}>Save & Print</Button>
                <Button onPress={() => setShowModal(false)}>Cancel</Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={!!viewingAppointment} animationType="fade" transparent={true} onRequestClose={() => setViewingAppointment(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400 }}>
            {viewingAppointment && (
              <>
                <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>Appointment Details</ThemedText>
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Date & Time</ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingAppointment.date} • {viewingAppointment.time}</ThemedText>
                </View>
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Type</ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingAppointment.type}</ThemedText>
                </View>
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Status</ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingAppointment.status}</ThemedText>
                </View>
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Assigned Staff / Owner</ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingAppointment.assignedStaff || viewingAppointment.ownerName || '—'}</ThemedText>
                </View>
                {viewingAppointment.notes && (
                  <View style={{ marginBottom: Spacing.md }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Notes</ThemedText>
                    <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingAppointment.notes}</ThemedText>
                  </View>
                )}
                <Pressable onPress={() => setViewingAppointment(null)} style={{ paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.primary, alignItems: 'center' }}>
                  <ThemedText type="body" style={{ color: theme.buttonText, fontWeight: '600' }}>Close</ThemedText>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteConfirm} animationType="fade" transparent={true} onRequestClose={() => setShowDeleteConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400 }}>
            <View style={{ marginBottom: Spacing.lg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.dangerLight, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md }}>
                <Feather name="trash-2" size={24} color={theme.danger} />
              </View>
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Appointment?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This appointment will be permanently removed.</ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteAppointment} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
