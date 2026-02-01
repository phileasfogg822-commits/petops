import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Button } from '@/components/Button';
import { useNavigation } from '@react-navigation/native';
import { storage } from '@/lib/storage';

export default function MainScreen() {
  const { theme } = useTheme();
  const nav = useNavigation<any>();

  const [pets, setPets] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const [p, a, i, s] = await Promise.all([
      storage.getPets(),
      storage.getAppointments(),
      storage.getInventory(),
      storage.getStaff(),
    ]);
    setPets(p || []);
    setAppointments((a || []).filter((x:any)=> new Date(x.date) >= new Date()));
    setInventory(i || []);
    setStaff(s || []);
  };

  const counts = useMemo(() => {
    const total = pets.length;
    const today = new Date().toISOString().split('T')[0];
    const registeredToday = pets.filter(p => (p.createdAt||'').split('T')[0] === today).length;
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const registeredWeek = pets.filter(p => new Date(p.createdAt||0) >= weekAgo).length;
    const monthAgo = new Date(); monthAgo.setMonth(monthAgo.getMonth() - 1);
    const registeredMonth = pets.filter(p => new Date(p.createdAt||0) >= monthAgo).length;
    const byGender: Record<string, number> = {}; const bySpecies: Record<string, number> = {};
    pets.forEach(p => { byGender[p.gender || 'unknown'] = (byGender[p.gender||'unknown']||0)+1; bySpecies[p.species||'other'] = (bySpecies[p.species||'other']||0)+1; });
    return { total, registeredToday, registeredWeek, registeredMonth, byGender, bySpecies };
  }, [pets]);

  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
      <ThemedText type="h2">Dashboard</ThemedText>

      <View style={{ marginTop: Spacing.md, borderRadius: BorderRadius.md, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
        <ThemedText type="h4">Patient Overview</ThemedText>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm }}>
          <View>
            <ThemedText type="body">Total pets</ThemedText>
            <ThemedText type="h3">{counts.total}</ThemedText>
          </View>
          <View>
            <ThemedText type="body">Today</ThemedText>
            <ThemedText type="h3">{counts.registeredToday}</ThemedText>
          </View>
          <View>
            <ThemedText type="body">This week</ThemedText>
            <ThemedText type="h3">{counts.registeredWeek}</ThemedText>
          </View>
          <View>
            <ThemedText type="body">This month</ThemedText>
            <ThemedText type="h3">{counts.registeredMonth}</ThemedText>
          </View>
        </View>

        <View style={{ marginTop: Spacing.md }}>
          <ThemedText type="small">Gender</ThemedText>
          <View style={{ flexDirection: 'row', marginTop: Spacing.sm }}>
            {Object.entries(counts.byGender).map(([k,v])=> (
              <View key={k} style={{ marginRight: Spacing.md }}>
                <ThemedText type="small">{k}</ThemedText>
                <ThemedText type="body">{v}</ThemedText>
              </View>
            ))}
          </View>

          <ThemedText type="small" style={{ marginTop: Spacing.sm }}>Species</ThemedText>
          <View style={{ flexDirection: 'row', marginTop: Spacing.sm }}>
            {Object.entries(counts.bySpecies).map(([k,v])=> (
              <View key={k} style={{ marginRight: Spacing.md }}>
                <ThemedText type="small">{k}</ThemedText>
                <ThemedText type="body">{v}</ThemedText>
              </View>
            ))}
          </View>

          <View style={{ marginTop: Spacing.md, flexDirection:'row' }}>
            <Button onPress={()=>nav.navigate('Patients')}>View Pets</Button>
            <Button onPress={()=>nav.navigate('AddPet')} style={{ marginLeft: Spacing.sm }}>Register</Button>
          </View>
        </View>
      </View>

      <View style={{ marginTop: Spacing.md, borderRadius: BorderRadius.md, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
        <ThemedText type="h4">Appointments</ThemedText>
        <View style={{ marginTop: Spacing.sm }}>
          {appointments.slice(0,5).map(a=> (
            <Pressable key={a.id} onPress={()=>nav.navigate('Calendar', { screen: 'AddAppointment', params: { appointmentId: a.id } })} style={{ paddingVertical: Spacing.xs }}>
              <ThemedText type="small">{a.date} — {a.petName || a.patientName || '—'}</ThemedText>
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: Spacing.md, flexDirection:'row' }}>
          <Button onPress={()=>nav.navigate('Appointments')}>View All</Button>
          <Button onPress={()=>nav.navigate('AddAppointment')} style={{ marginLeft: Spacing.sm }}>New</Button>
        </View>
      </View>

      <View style={{ marginTop: Spacing.md, borderRadius: BorderRadius.md, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
        <ThemedText type="h4">Inventory</ThemedText>
        <View style={{ marginTop: Spacing.sm }}>
          {inventory.slice(0,6).map(it=> (
            <View key={it.id} style={{ paddingVertical: Spacing.xs }}>
              <ThemedText type="small">{it.name} — {it.quantity}</ThemedText>
            </View>
          ))}
        </View>
        <View style={{ marginTop: Spacing.md, flexDirection:'row' }}>
          <Button onPress={()=>nav.navigate('Inventory')}>Manage Inventory</Button>
        </View>
      </View>

      <View style={{ marginTop: Spacing.md, borderRadius: BorderRadius.md, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
        <ThemedText type="h4">Accounts / Staff</ThemedText>
        <View style={{ marginTop: Spacing.sm }}>
          {staff.slice(0,6).map(s=> (
            <View key={s.id||s.email||s.name} style={{ paddingVertical: Spacing.xs }}>
              <ThemedText type="small">{s.name || s.email || s}</ThemedText>
            </View>
          ))}
        </View>
        <View style={{ marginTop: Spacing.md, flexDirection:'row' }}>
          <Button onPress={()=>nav.navigate('Accounts')}>Manage Staff</Button>
        </View>
      </View>

    </ScrollView>
  );
}
