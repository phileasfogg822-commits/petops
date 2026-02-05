import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { storage } from "@/lib/storage";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

import ReportHeader from "./components/ReportHeader";
import KpiSection from "./components/KpiSection";
import FiltersRow from "./components/FiltersRow";
import ChartSection from "./components/ChartSection";
import DoctorBreakdown from "./components/DoctorBreakdown";

// CHARTS
import AppointmentsLineChart from "./components/AppointmentsLineChart";
import PetTypePieChart from "./components/PetTypePieChart";
import DoctorBarChart from "./components/DoctorBarChart";
import type { Appointment, Pet, Bill, Staff } from "@/types";

const ReportsScreen = () => {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { authToken, doctor } = useAuth();
  const clinicId = doctor?.clinicId || doctor?.id;
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    loadReportData();
  }, [authToken]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      let appointments: Appointment[] = [];
      let pets: Pet[] = [];
      let bills: Bill[] = [];
      let staff: Staff[] = [];

      if (authToken) {
        // Load from postgres via API (tolerate partial failures)
        [appointments, pets, bills, staff] = await Promise.all([
          api.getAppointments(authToken, clinicId).catch(() => []),
          api.getPets(authToken, clinicId).catch(() => []),
          api.getBills(authToken, clinicId).catch(() => []),
          api.getStaff(authToken, clinicId).catch(() => []),
        ]);
      } else {
        // Online-only: no local fallback
        [appointments, pets, bills, staff] = [[], [], [], []];
      }

      // Calculate KPIs
      const totalPatients = pets.length;
      const totalAppointments = appointments.length;
      const toNumber = (value: any) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : 0;
      };
      const nonEstimateBills = (bills as Bill[]).filter((bill) => bill.type !== 'estimate');
      const isPaidBill = (bill: Bill) =>
        bill.paymentStatus === 'paid' || bill.status === 'paid' || bill.status === 'completed';
      const isPartiallyPaid = (bill: Bill) =>
        bill.paymentStatus === 'partially_paid' || bill.status === 'partially_paid';
      const isUnpaid = (bill: Bill) =>
        bill.paymentStatus === 'due' || bill.status === 'issued' || bill.status === 'draft';

      const totalRevenue = nonEstimateBills
        .filter(isPaidBill)
        .reduce((sum, bill) => sum + toNumber(bill.total), 0);

      const totalReceivable = nonEstimateBills.reduce((sum, bill) => {
        if (isPaidBill(bill)) return sum;
        if (isPartiallyPaid(bill)) {
          const balance = bill.balanceAmount ?? Math.max(0, toNumber(bill.total) - toNumber(bill.paidAmount));
          return sum + balance;
        }
        if (isUnpaid(bill)) {
          return sum + toNumber(bill.total);
        }
        return sum;
      }, 0);
      const completedAppointments = appointments.filter((a: any) => a.status === 'completed').length;
      const completionRate = totalAppointments > 0 ? Math.round((completedAppointments / totalAppointments) * 100) : 0;

      // Appointments trend (last 7 days)
      const today = new Date();
      const appointmentsTrend = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayAppointments = appointments.filter((a: any) => a.date === dateStr).length;
        appointmentsTrend.push({
          value: dayAppointments,
          label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        });
      }

      // Pet type distribution using species field
      const petTypeMap: { [key: string]: number } = {};
      pets.forEach((pet: Pet) => {
        const species = pet.species || 'Unknown';
        petTypeMap[species] = (petTypeMap[species] || 0) + 1;
      });
      const petTypeDistribution = Object.entries(petTypeMap).map(([species, count], idx) => ({
        value: count,
        text: species,
        color: ['#6366F1', '#22C55E', '#F59E0B', '#EC4899', '#14B8A6', '#3B82F6'][idx % 6],
      }));

      // Staff (doctor) performance - count appointments assigned to each staff member
      const staffPerformanceMap: { [key: string]: { name: string; count: number; id: string; role: string; email?: string; phone?: string } } = {};
      
      // Initialize all staff members from profile/manage staff
      staff.forEach((s: Staff) => {
        staffPerformanceMap[s.id] = { 
          name: s.name, 
          count: 0, 
          id: s.id,
          role: s.role || 'Staff',
          email: s.email,
          phone: s.phone,
        };
      });

      // Count appointments per staff member - ONLY count those who are in the local staff list
      appointments.forEach((apt: Appointment) => {
        if (apt.assignedStaff) {
          // Try to find staff by name
          const foundStaff = staff.find((s: Staff) => s.name === apt.assignedStaff);
          if (foundStaff) {
            staffPerformanceMap[foundStaff.id].count += 1;
          }
          // Do NOT create temporary entries for staff not in the local database
        }
      });

      const staffPerformance = Object.values(staffPerformanceMap)
        .map(s => ({
          value: s.count,
          label: s.name,
          role: s.role,
          email: s.email,
          phone: s.phone,
          id: s.id,
        }))
        .sort((a, b) => b.value - a.value);

      setReportData({
        summary: {
          patients: totalPatients,
          appointments: totalAppointments,
          revenue: totalRevenue,
          receivable: totalReceivable,
          completionRate,
        },
        appointmentsTrend,
        petTypeDistribution,
        staffPerformance,
      });
    } catch (error) {
      console.error('Error loading report data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !reportData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.backgroundRoot }}>
        <ThemedText>Loading reports...</ThemedText>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
          paddingBottom: insets.bottom + 24,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ReportHeader />
      <KpiSection data={reportData.summary} />
      <FiltersRow />

      {/* Charts */}
      <ChartSection title="Appointments Trend">
        <AppointmentsLineChart data={reportData.appointmentsTrend} />
      </ChartSection>

      <ChartSection title="Pet Type Distribution">
        <PetTypePieChart data={reportData.petTypeDistribution} />
      </ChartSection>

      <ChartSection title="Staff Performance">
        <DoctorBarChart data={reportData.staffPerformance} />
      </ChartSection>

      <DoctorBreakdown staffData={reportData.staffPerformance} />
    </ScrollView>
  );
};

export default ReportsScreen;

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
