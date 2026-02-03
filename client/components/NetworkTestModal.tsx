import React, { useState } from "react";
import { View, StyleSheet, ScrollView, Pressable, Modal, Alert, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/contexts/AuthContext";
import { getApiUrl } from "@/lib/query-client";
import { Spacing, BorderRadius } from "@/constants/theme";

interface TestResult {
  name: string;
  method: string;
  status: 'pending' | 'success' | 'error' | 'loading';
  message?: string;
}

const endpoints = [
  // STAFF
  { name: 'GET Staff', method: 'GET', endpoint: 'staff', id: null },
  { name: 'POST Staff', method: 'POST', endpoint: 'staff', id: null },
  { name: 'PUT Staff', method: 'PUT', endpoint: 'staff', id: 'staff-001' },
  { name: 'DELETE Staff', method: 'DELETE', endpoint: 'staff', id: 'staff-010' },

  // PATIENTS
  { name: 'GET Patients', method: 'GET', endpoint: 'patients', id: null },
  { name: 'POST Patients', method: 'POST', endpoint: 'patients', id: null },
  { name: 'PUT Patients', method: 'PUT', endpoint: 'patients', id: 'pet-001' },
  { name: 'DELETE Patients', method: 'DELETE', endpoint: 'patients', id: 'pet-012' },

  // INVENTORY
  { name: 'GET Inventory', method: 'GET', endpoint: 'inventory-items', id: null },
  { name: 'POST Inventory', method: 'POST', endpoint: 'inventory-items', id: null },
  { name: 'PUT Inventory', method: 'PUT', endpoint: 'inventory-items', id: 'inv-001' },
  { name: 'DELETE Inventory', method: 'DELETE', endpoint: 'inventory-items', id: 'inv-015' },

  // VACCINATIONS
  { name: 'GET Vaccinations', method: 'GET', endpoint: 'vaccinations', id: null },
  { name: 'POST Vaccinations', method: 'POST', endpoint: 'vaccinations', id: null },
  { name: 'PUT Vaccinations', method: 'PUT', endpoint: 'vaccinations', id: 'vacc-001' },
  { name: 'DELETE Vaccinations', method: 'DELETE', endpoint: 'vaccinations', id: 'vacc-025' },

  // DEWORMINGS
  { name: 'GET Dewormings', method: 'GET', endpoint: 'dewormings', id: null },
  { name: 'POST Dewormings', method: 'POST', endpoint: 'dewormings', id: null },
  { name: 'PUT Dewormings', method: 'PUT', endpoint: 'dewormings', id: 'dew-001' },
  { name: 'DELETE Dewormings', method: 'DELETE', endpoint: 'dewormings', id: 'dew-015' },

  // PRESCRIPTIONS
  { name: 'GET Prescriptions', method: 'GET', endpoint: 'prescriptions', id: null },
  { name: 'POST Prescriptions', method: 'POST', endpoint: 'prescriptions', id: null },
  { name: 'PUT Prescriptions', method: 'PUT', endpoint: 'prescriptions', id: 'presc-001' },
  { name: 'DELETE Prescriptions', method: 'DELETE', endpoint: 'prescriptions', id: 'presc-018' },

  // BILLS
  { name: 'GET Bills', method: 'GET', endpoint: 'bills', id: null },
  { name: 'POST Bills', method: 'POST', endpoint: 'bills', id: null },
  { name: 'PUT Bills', method: 'PUT', endpoint: 'bills', id: 'bill-001' },
  { name: 'DELETE Bills', method: 'DELETE', endpoint: 'bills', id: 'bill-015' },

  // APPOINTMENTS
  { name: 'GET Appointments', method: 'GET', endpoint: 'appointments', id: null },
  { name: 'POST Appointments', method: 'POST', endpoint: 'appointments', id: null },
  { name: 'PUT Appointments', method: 'PUT', endpoint: 'appointments', id: 'appt-001' },
  { name: 'DELETE Appointments', method: 'DELETE', endpoint: 'appointments', id: 'appt-020' },

  // DIAGNOSES
  { name: 'GET Diagnoses', method: 'GET', endpoint: 'diagnoses', id: null },
  { name: 'POST Diagnoses', method: 'POST', endpoint: 'diagnoses', id: null },
  { name: 'PUT Diagnoses', method: 'PUT', endpoint: 'diagnoses', id: 'diag-001' },
  { name: 'DELETE Diagnoses', method: 'DELETE', endpoint: 'diagnoses', id: 'diag-007' },

  // PROCEDURES
  { name: 'GET Procedures', method: 'GET', endpoint: 'procedures', id: null },
  { name: 'POST Procedures', method: 'POST', endpoint: 'procedures', id: null },
  { name: 'PUT Procedures', method: 'PUT', endpoint: 'procedures', id: 'proc-001' },
  { name: 'DELETE Procedures', method: 'DELETE', endpoint: 'procedures', id: 'proc-006' },

  // REMINDERS
  { name: 'GET Reminders', method: 'GET', endpoint: 'reminders', id: null },
  { name: 'POST Reminders', method: 'POST', endpoint: 'reminders', id: null },
  { name: 'PUT Reminders', method: 'PUT', endpoint: 'reminders', id: 'rem-001' },
  { name: 'DELETE Reminders', method: 'DELETE', endpoint: 'reminders', id: 'rem-008' },

  // ESTIMATES
  { name: 'GET Estimates', method: 'GET', endpoint: 'estimates', id: null },
  { name: 'POST Estimates', method: 'POST', endpoint: 'estimates', id: null },
  { name: 'PUT Estimates', method: 'PUT', endpoint: 'estimates', id: 'est-001' },
  { name: 'DELETE Estimates', method: 'DELETE', endpoint: 'estimates', id: 'est-005' },
];

export function NetworkTestModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { theme } = useTheme();
  const { token, clinicId } = useAuth();
  const [results, setResults] = useState<{ [key: string]: TestResult }>({});
  const [isRunning, setIsRunning] = useState(false);

  const sampleData: { [key: string]: any } = {
    staff: { name: "Test Staff", role: "Veterinarian", email: "test@clinic.com", phone: "555-0000", clinicId },
    patients: { petName: "Test Pet", species: "Dog", breed: "Labrador", age: "3 years", gender: "Male", weight: "30 kg", ownerName: "Test Owner", ownerPhone: "555-0000", ownerEmail: "owner@email.com", assignedStaffId: "staff-001", clinicId },
    'inventory-items': { name: "Test Item", type: "medicine", price: "10.00", clinicId },
    vaccinations: { patientId: "pet-001", staffId: "staff-001", vaccineName: "Test Vaccine", category: "Core", adminDate: "2026-02-01", clinicId },
    dewormings: { patientId: "pet-001", staffId: "staff-001", dewormingName: "Test Deworming", type: "Oral", adminDate: "2026-02-01", clinicId },
    prescriptions: { patientId: "pet-001", staffId: "staff-001", diagnosis: "Test", notes: "Test notes", clinicId },
    bills: { patientId: "pet-001", staffId: "staff-001", subtotal: "100.00", discount: "0", tax: "0", total: "100.00", clinicId },
    appointments: { patientId: "pet-001", scheduled_at: "2026-02-20T10:00:00", status: "pending", clinicId },
    diagnoses: { patientId: "pet-001", diagnosisName: "Test Diagnosis", notes: "Test notes", clinicId },
    procedures: { patientId: "pet-001", procedureName: "Test Procedure", notes: "Test notes", clinicId },
    reminders: { patientId: "pet-001", reminderType: "vaccination", reminderDate: "2026-02-20T00:00:00", message: "Test reminder", clinicId },
    estimates: { patientId: "pet-001", total: "500.00", status: "draft", clinicId },
  };

  const testEndpoint = async (ep: typeof endpoints[0]) => {
    const key = `${ep.method}-${ep.endpoint}`;
    setResults(prev => ({ ...prev, [key]: { name: ep.name, method: ep.method, status: 'loading' } }));

    try {
      let url = `${getApiUrl()}/api/${ep.endpoint}/${clinicId}`;
      let options: RequestInit = { method: ep.method };

      if (ep.method === 'GET') {
        url = `${getApiUrl()}/api/${ep.endpoint}/${clinicId}`;
      } else if (ep.method === 'POST') {
        url = `${getApiUrl()}/api/${ep.endpoint}`;
        options.headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
        options.body = JSON.stringify(sampleData[ep.endpoint] || {});
      } else if (ep.method === 'PUT' && ep.id) {
        url = `${getApiUrl()}/api/${ep.endpoint}/${ep.id}`;
        options.headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
        options.body = JSON.stringify({ ...sampleData[ep.endpoint], clinicId });
      } else if (ep.method === 'DELETE' && ep.id) {
        url = `${getApiUrl()}/api/${ep.endpoint}/${ep.id}?clinicId=${clinicId}`;
      }

      if (!options.headers) {
        options.headers = { 'Authorization': `Bearer ${token}` };
      }

      const response = await fetch(url, options);
      const isSuccess = response.ok;

      setResults(prev => ({
        ...prev,
        [key]: {
          name: ep.name,
          method: ep.method,
          status: isSuccess ? 'success' : 'error',
          message: isSuccess ? `${response.status} OK` : `${response.status} ${response.statusText}`,
        },
      }));
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      setResults(prev => ({
        ...prev,
        [key]: {
          name: ep.name,
          method: ep.method,
          status: 'error',
          message: msg,
        },
      }));
    }
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setResults({});
    for (const ep of endpoints) {
      await testEndpoint(ep);
      await new Promise(resolve => setTimeout(resolve, 200)); // Stagger requests
    }
    setIsRunning(false);
  };

  const successCount = Object.values(results).filter(r => r.status === 'success').length;
  const totalCount = Object.keys(results).length;

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot, paddingTop: 50 }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <ThemedText type="heading" style={{ flex: 1 }}>Network Test</ThemedText>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Feather name="x" size={24} color={theme.text} />
          </Pressable>
        </View>

        {/* Stats */}
        {totalCount > 0 && (
          <View style={[styles.statsContainer, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="body">
              Results: <ThemedText style={{ color: theme.success, fontWeight: 'bold' }}>{successCount}</ThemedText>
              /<ThemedText style={{ fontWeight: 'bold' }}>{totalCount}</ThemedText>
            </ThemedText>
          </View>
        )}

        {/* Test Results */}
        <ScrollView style={styles.resultsList} contentContainerStyle={styles.resultsContent}>
          {endpoints.map((ep, idx) => {
            const key = `${ep.method}-${ep.endpoint}`;
            const result = results[key];
            const statusColor =
              result?.status === 'success'
                ? theme.success
                : result?.status === 'error'
                ? theme.danger
                : result?.status === 'loading'
                ? theme.primary
                : theme.textSecondary;

            return (
              <Pressable
                key={idx}
                style={[
                  styles.resultItem,
                  {
                    backgroundColor: theme.backgroundDefault,
                    borderLeftColor: statusColor,
                  },
                ]}
                onPress={() => testEndpoint(ep)}
              >
                <View style={styles.resultLeft}>
                  <ThemedText type="body" style={styles.resultMethod}>
                    {ep.method}
                  </ThemedText>
                  <ThemedText type="small" style={styles.resultEndpoint}>
                    {ep.endpoint}
                  </ThemedText>
                </View>

                <View style={styles.resultRight}>
                  {result?.status === 'loading' ? (
                    <ActivityIndicator size="small" color={statusColor} />
                  ) : result?.status === 'success' ? (
                    <Feather name="check-circle" size={18} color={statusColor} />
                  ) : result?.status === 'error' ? (
                    <Feather name="x-circle" size={18} color={statusColor} />
                  ) : (
                    <Feather name="play-circle" size={18} color={theme.textSecondary} />
                  )}
                </View>

                {result?.message && (
                  <ThemedText type="small" style={{ color: statusColor, marginTop: Spacing.xs }}>
                    {result.message}
                  </ThemedText>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Action Buttons */}
        <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.backgroundDefault }]}>
          <Pressable
            style={[styles.button, { backgroundColor: theme.primary, opacity: isRunning ? 0.6 : 1 }]}
            onPress={runAllTests}
            disabled={isRunning}
          >
            <Feather name="play" size={18} color="#fff" style={styles.buttonIcon} />
            <ThemedText type="body" style={{ color: '#fff', fontWeight: 'bold' }}>
              {isRunning ? 'Testing...' : 'Run All Tests'}
            </ThemedText>
          </Pressable>

          <Pressable
            style={[styles.button, { backgroundColor: theme.backgroundDefault, borderColor: theme.border, borderWidth: 1 }]}
            onPress={onClose}
            disabled={isRunning}
          >
            <ThemedText type="body" style={{ color: theme.text }}>
              Close
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: Spacing.md,
  },
  statsContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
  },
  resultsList: {
    flex: 1,
  },
  resultsContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    borderLeftWidth: 4,
  },
  resultLeft: {
    flex: 1,
  },
  resultMethod: {
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  resultEndpoint: {
    color: '#999',
  },
  resultRight: {
    marginLeft: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: Spacing.md,
    borderTopWidth: 1,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  buttonIcon: {
    marginRight: Spacing.sm,
  },
});
