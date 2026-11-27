import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { storage } from "@/lib/storage";
import { toCentsInt } from "@/lib/money";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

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
  const { width } = useWindowDimensions();
  const clinicId = doctor?.clinicId || doctor?.id;
  const isDesktop = width >= 1024;
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<any>(null);
  const today = new Date();
  const formatDate = (date: Date) => date.toISOString().split('T')[0];
  const defaultEnd = formatDate(today);
  const defaultStart = formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6));
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);

  useEffect(() => {
    loadReportData();
  }, [authToken, startDate, endDate]);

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

      const normalizeDateString = (value: string | undefined | null) => {
        if (!value) return '';
        return String(value).split('T')[0];
      };
      const parseDateValue = (value: string) => {
        const parsed = new Date(value);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
      };
      const inRange = (value: string) => {
        const date = parseDateValue(value);
        if (!date) return false;
        const start = parseDateValue(startDate);
        const end = parseDateValue(endDate);
        if (!start || !end) return true;
        const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const rangeStart = new Date(start.getFullYear(), start.getMonth(), start.getDate());
        const rangeEnd = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        return target >= rangeStart && target <= rangeEnd;
      };
      const getAppointmentDate = (apt: Appointment) => {
        const raw = (apt as any).date || (apt as any).scheduledAt || (apt as any).scheduled_at;
        return normalizeDateString(raw);
      };
      const getBillDate = (bill: Bill) => normalizeDateString(bill.date || (bill as any).createdAt);

      const filteredAppointments = appointments.filter((apt) => inRange(getAppointmentDate(apt)));
      const filteredBills = bills.filter((bill) => inRange(getBillDate(bill)));

      // Calculate KPIs
      const totalPatients = pets.length;
      const totalAppointments = filteredAppointments.length;
      // Money is INTEGER cents; coerce defensively so a stray decimal
      // can never poison a revenue/receivable sum.
      const toNumber = (value: any) => toCentsInt(value);
      const nonEstimateBills = (filteredBills as Bill[]).filter((bill) => bill.type !== 'estimate');
      const getStatus = (bill: Bill) => String(bill.paymentStatus || bill.status || '').toLowerCase();
      const getTotal = (bill: Bill) => toNumber(bill.total);
      const getPaid = (bill: Bill) => toNumber(bill.paidAmount);
      const isPaidBill = (bill: Bill) => {
        const status = getStatus(bill);
        if (status === 'paid' || status === 'completed') return true;
        const total = getTotal(bill);
        return total > 0 && getPaid(bill) >= total;
      };
      const isPartiallyPaid = (bill: Bill) => {
        const status = getStatus(bill);
        if (status === 'partially_paid') return true;
        const total = getTotal(bill);
        const paid = getPaid(bill);
        return total > 0 && paid > 0 && paid < total;
      };
      const isUnpaid = (bill: Bill) => {
        const status = getStatus(bill);
        if (status === 'due' || status === 'issued' || status === 'draft') return true;
        const total = getTotal(bill);
        return total > 0 && getPaid(bill) <= 0;
      };

      const totalRevenue = nonEstimateBills.reduce((sum, bill) => {
        if (isPaidBill(bill)) {
          return sum + (bill.paidAmount !== undefined ? toNumber(bill.paidAmount) : toNumber(bill.total));
        }
        if (isPartiallyPaid(bill)) {
          return sum + toNumber(bill.paidAmount);
        }
        return sum;
      }, 0);

      const totalReceivable = nonEstimateBills.reduce((sum, bill) => {
        if (isPaidBill(bill)) return sum;
        if (isPartiallyPaid(bill)) {
          const balance = bill.balanceAmount !== undefined
            ? toNumber(bill.balanceAmount)
            : Math.max(0, toNumber(bill.total) - toNumber(bill.paidAmount));
          return sum + balance;
        }
        if (isUnpaid(bill)) {
          const dueAmount = bill.balanceAmount !== undefined
            ? toNumber(bill.balanceAmount)
            : toNumber(bill.total);
          return sum + dueAmount;
        }
        return sum;
      }, 0);
      const completedAppointments = filteredAppointments.filter((a: any) => a.status === 'completed').length;
      const completionRate = totalAppointments > 0 ? Math.round((completedAppointments / totalAppointments) * 100) : 0;

      // Appointments trend (selected range)
      const appointmentsTrend = [] as { value: number; label: string }[];
      const start = parseDateValue(startDate);
      const end = parseDateValue(endDate);
      if (start && end) {
        const current = new Date(start.getFullYear(), start.getMonth(), start.getDate());
        const rangeEnd = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        while (current <= rangeEnd) {
          const dateStr = formatDate(current);
          const dayAppointments = filteredAppointments.filter((a: any) => getAppointmentDate(a) === dateStr).length;
          appointmentsTrend.push({
            value: dayAppointments,
            label: current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          });
          current.setDate(current.getDate() + 1);
        }
      }

      // Pet type distribution using case-insensitive species field
      const petTypeMap: { [key: string]: number } = {};
      pets.forEach((pet: Pet) => {
        const rawSpecies = (pet.species || 'Unknown').toString().trim();
        const key = rawSpecies ? rawSpecies.toLowerCase() : 'unknown';
        petTypeMap[key] = (petTypeMap[key] || 0) + 1;
      });
      const toTitleCase = (value: string) =>
        value.replace(/\w\S*/g, (part) => part.charAt(0).toUpperCase() + part.slice(1));
      const petTypeDistribution = Object.entries(petTypeMap).map(([species, count], idx) => ({
        value: count,
        text: toTitleCase(species),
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
      filteredAppointments.forEach((apt: Appointment) => {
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
      <KpiSection data={reportData.summary} hideRevenue={doctor?.role === 'doctor'} />
      <FiltersRow
        startDate={startDate}
        endDate={endDate}
        onApplyRange={(nextStart, nextEnd) => {
          const normalize = (value: string) => value.trim();
          const parsedStart = new Date(normalize(nextStart));
          const parsedEnd = new Date(normalize(nextEnd));
          if (Number.isNaN(parsedStart.getTime()) || Number.isNaN(parsedEnd.getTime())) {
            setStartDate(nextStart || startDate);
            setEndDate(nextEnd || endDate);
            return;
          }
          if (parsedStart <= parsedEnd) {
            setStartDate(normalize(nextStart));
            setEndDate(normalize(nextEnd));
          } else {
            setStartDate(normalize(nextEnd));
            setEndDate(normalize(nextStart));
          }
        }}
      />

      {/* Charts Section */}
      {isDesktop ? (
        <>
          <View style={styles.chartGrid}>
            <View style={styles.chartColumn}>
              <ChartSection title="Appointments Trend">
                <AppointmentsLineChart data={reportData.appointmentsTrend} />
              </ChartSection>
            </View>
            <View style={styles.chartColumn}>
              <ChartSection title="Pet Type Distribution">
                <PetTypePieChart data={reportData.petTypeDistribution} />
              </ChartSection>
            </View>
          </View>

          <ChartSection title="Staff Performance">
            <DoctorBarChart data={reportData.staffPerformance} />
          </ChartSection>
        </>
      ) : (
        <>
          <ChartSection title="Appointments Trend">
            <AppointmentsLineChart data={reportData.appointmentsTrend} />
          </ChartSection>

          <ChartSection title="Pet Type Distribution">
            <PetTypePieChart data={reportData.petTypeDistribution} />
          </ChartSection>

          <ChartSection title="Staff Performance">
            <DoctorBarChart data={reportData.staffPerformance} />
          </ChartSection>
        </>
      )}

      <DoctorBreakdown staffData={reportData.staffPerformance} />
    </ScrollView>
  );
};

export default ReportsScreen;

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  chartGrid: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 24,
  },
  chartColumn: {
    flex: 1,
    minWidth: "48%",
  },
});
