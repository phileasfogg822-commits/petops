import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/AdminStackNavigator';
import AdminNavBar from '@/components/AdminNavBar';
import { getApiUrl } from '@/lib/query-client';

type AdminClinicsScreenNavigationProp = NativeStackNavigationProp<AdminStackParamList, 'AdminClinics'>;

interface ClinicData {
  id: string;
  name: string;
  username: string;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  totalPatients: number;
  patientsAddedToday: number;
  totalAppointments: number;
  appointmentsAddedToday: number;
  totalVaccinations: number;
  totalBills: number;
  billsAddedToday: number;
  totalRevenue: number;
}

export default function AdminClinicsScreen() {
  const [clinics, setClinics] = useState<ClinicData[]>([]);
  const [filteredClinics, setFilteredClinics] = useState<ClinicData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);
  const navigation = useNavigation<AdminClinicsScreenNavigationProp>();

  // Auto-refresh interval in milliseconds (1000 minutes = 60,000,000 ms)
  const AUTO_REFRESH_INTERVAL = 60000000;

  const fetchClinics = useCallback(async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    else setLoading(true);

    try {
      const token = await AsyncStorage.getItem('adminToken');
      if (!token) {
        navigation.replace('AdminLogin');
        return;
      }

      const response = await fetch(`${getApiUrl()}/api/admin/clinics`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        await AsyncStorage.removeItem('adminToken');
        navigation.replace('AdminLogin');
        return;
      }

      const data = await response.json();
      if (data.success) {
        setClinics(data.data);
        setFilteredClinics(data.data);
        setLastRefreshTime(new Date());
      }
    } catch (error) {
      console.error('Clinics fetch error:', error);
      Alert.alert('Error', 'Failed to load clinics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigation]);

  useEffect(() => {
    fetchClinics();
  }, [fetchClinics]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = clinics.filter((clinic) =>
        clinic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clinic.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clinic.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredClinics(filtered);
    } else {
      setFilteredClinics(clinics);
    }
  }, [searchQuery, clinics]);

  // Auto-refresh data every 1000 minutes
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const intervalId = setInterval(() => {
      console.log('Auto-refreshing clinic data...');
      fetchClinics(true);
    }, AUTO_REFRESH_INTERVAL);

    return () => clearInterval(intervalId);
  }, [autoRefreshEnabled, fetchClinics, AUTO_REFRESH_INTERVAL]);

  const handleLogout = async () => {
    try {
      const token = await AsyncStorage.getItem('adminToken');
      if (token) {
        await fetch(`${getApiUrl()}/api/admin/auth/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await AsyncStorage.removeItem('adminToken');
      await AsyncStorage.removeItem('adminUsername');
      navigation.replace('AdminLogin');
    }
  };

  const formatCurrency = (amount: number) => {
    return `£ ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2 })}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0F766E" />
        <Text style={styles.loadingText}>Loading Clinics...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Clinic Management</Text>
          <Text style={styles.headerSubtitle}>
            {filteredClinics.length} Clinic{filteredClinics.length !== 1 ? 's' : ''}
          </Text>
          {lastRefreshTime && (
            <Text style={styles.lastRefreshText}>
              Last updated: {lastRefreshTime.toLocaleTimeString()}
            </Text>
          )}
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.refreshButton} 
            onPress={() => fetchClinics(true)}
            disabled={refreshing}
          >
            <Text style={styles.refreshText}>
              {refreshing ? 'Refreshing...' : '🔄 Refresh'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Navigation */}
      <AdminNavBar />

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search clinics..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchClinics(true)}
          />
        }
      >
        {filteredClinics.map((clinic) => (
          <ClinicCard
            key={clinic.id}
            clinic={clinic}
            formatCurrency={formatCurrency}
          />
        ))}

        {filteredClinics.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {searchQuery ? 'No clinics found' : 'No clinics available'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Clinic Card Component
function ClinicCard({ clinic, formatCurrency }: any) {
  return (
    <View style={styles.clinicCard}>
      <View style={styles.clinicHeader}>
        <View>
          <View style={styles.clinicTitleRow}>
            <Text style={styles.clinicName}>{clinic.name}</Text>
            <View
              style={[
                styles.statusBadge,
                clinic.isActive ? styles.statusActive : styles.statusInactive,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  clinic.isActive ? styles.statusTextActive : styles.statusTextInactive,
                ]}
              >
                {clinic.isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
          <Text style={styles.clinicUsername}>@{clinic.username}</Text>
          <Text style={styles.clinicId}>{clinic.id}</Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <MetricItem 
          label="Patients" 
          value={clinic.totalPatients.toLocaleString()} 
          addedToday={clinic.patientsAddedToday}
        />
        <MetricItem
          label="Appointments"
          value={clinic.totalAppointments.toLocaleString()}
          addedToday={clinic.appointmentsAddedToday}
        />
        <MetricItem 
          label="Bills" 
          value={clinic.totalBills.toLocaleString()}
          addedToday={clinic.billsAddedToday}
        />
      </View>

      <View style={styles.revenueRow}>
        <Text style={styles.revenueLabel}>Total Revenue:</Text>
        <Text style={styles.revenueValue}>{formatCurrency(clinic.totalRevenue)}</Text>
      </View>

      {clinic.lastLoginAt && (
        <Text style={styles.lastLogin}>
          Last login: {new Date(clinic.lastLoginAt).toLocaleString()}
        </Text>
      )}
    </View>
  );
}

// Metric Item Component
function MetricItem({ label, value, addedToday }: any) {
  return (
    <View style={styles.metricItem}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      {addedToday !== undefined && (
        <Text style={[styles.metricAdded, addedToday === 0 && styles.metricNoActivity]}>
          {addedToday > 0 ? `+${addedToday} today` : 'No activity today'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 16,
    paddingTop: 36,
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
  },
  lastRefreshText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
    fontStyle: 'italic',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  refreshButton: {
    backgroundColor: '#0F766E',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  refreshText: {
    color: 'white',
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  logoutText: {
    color: 'white',
    fontWeight: '600',
  },
  searchContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#D3DFEC',
  },
  searchInput: {
    backgroundColor: '#ECF2F8',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  clinicCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  clinicHeader: {
    marginBottom: 12,
  },
  clinicTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  clinicName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusActive: {
    backgroundColor: '#16A34A',
  },
  statusInactive: {
    backgroundColor: '#DC2626',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusTextActive: {
    color: 'white',
  },
  statusTextInactive: {
    color: 'white',
  },
  clinicUsername: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 2,
  },
  clinicId: {
    fontSize: 11,
    color: '#64748B',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#D3DFEC',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    color: '#475569',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0F766E',
  },
  metricAdded: {
    fontSize: 10,
    color: '#16A34A',
    fontWeight: '600',
    marginTop: 2,
  },
  metricNoActivity: {
    color: '#64748B',
    fontWeight: '400',
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#D3DFEC',
  },
  revenueLabel: {
    fontSize: 13,
    color: '#475569',
  },
  revenueValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#16A34A',
  },
  lastLogin: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 10,
  },
  viewDetailsButton: {
    marginTop: 16,
    alignItems: 'center',
    paddingVertical: 8,
  },
  viewDetailsText: {
    color: '#0F766E',
    fontWeight: '600',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F7FB',
  },
  loadingText: {
    marginTop: 12,
    color: '#475569',
    fontSize: 14,
  },
});
