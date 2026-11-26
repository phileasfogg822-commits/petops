import React, { useState, useEffect } from 'react';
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
import { useNavigation,  useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/AdminStackNavigator';
import AdminNavBar from '@/components/AdminNavBar';
import { getApiUrl } from '@/lib/query-client';

type AdminDashboardScreenNavigationProp = NativeStackNavigationProp<AdminStackParamList, 'AdminDashboard'>;

interface DashboardData {
  totalClinics: number;
  activeClinics: number;
  totalPatients: number;
  totalAppointments: number;
  totalVaccinations: number;
  totalDewormings: number;
  totalBills: number;
  totalRevenue: number;
  timestamp: string;
}

interface BroadcastHistoryItem {
  id: string;
  clinicId: string;
  clinicName?: string;
  title: string;
  description?: string;
  createdAt?: string;
  active?: boolean;
}

export default function AdminDashboardScreen() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [username, setUsername] = useState('');
  const [broadcastClinicId, setBroadcastClinicId] = useState('');
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastDescription, setBroadcastDescription] = useState('');
  const [broadcastImageUrl, setBroadcastImageUrl] = useState('');
  const [broadcastSending, setBroadcastSending] = useState(false);
  const [broadcastHistory, setBroadcastHistory] = useState<BroadcastHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyClinicFilter, setHistoryClinicFilter] = useState('');
  const navigation = useNavigation<AdminDashboardScreenNavigationProp>();

  useEffect(() => {
    loadUsername();
    fetchDashboardData();
  }, []);

  const loadUsername = async () => {
    const user = await AsyncStorage.getItem('adminUsername');
    if (user) setUsername(user);
  };

  const fetchDashboardData = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    else setLoading(true);

    try {
      const token = await AsyncStorage.getItem('adminToken');
      if (!token) {
        navigation.replace('AdminLogin');
        return;
      }

      const response = await fetch(`${getApiUrl()}/api/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        // Token expired
        await AsyncStorage.removeItem('adminToken');
        await AsyncStorage.removeItem('adminUsername');
        navigation.replace('AdminLogin');
        return;
      }

      const data = await response.json();
      if (data.success) {
        setDashboardData(data.data);
      }

      await fetchBroadcastHistory(token);
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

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
    return `£ ${amount.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const fetchBroadcastHistory = async (tokenOverride?: string | null) => {
    try {
      setHistoryLoading(true);
      const token = tokenOverride ?? (await AsyncStorage.getItem('adminToken'));
      if (!token) return;

      const clinicIdParam = historyClinicFilter.trim()
        ? `&clinicId=${encodeURIComponent(historyClinicFilter.trim())}`
        : '';

      const response = await fetch(`${getApiUrl()}/api/admin/broadcasts?limit=20${clinicIdParam}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        await AsyncStorage.removeItem('adminToken');
        await AsyncStorage.removeItem('adminUsername');
        navigation.replace('AdminLogin');
        return;
      }

      const data = await response.json();
      if (response.ok && data?.success && Array.isArray(data?.data)) {
        setBroadcastHistory(data.data);
      }
    } catch (error) {
      console.error('Broadcast history fetch error:', error);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchBroadcastHistory();
    }, 250);

    return () => clearTimeout(timeout);
  }, [historyClinicFilter]);

  const handleSendBroadcast = async () => {
    const clinicId = broadcastClinicId.trim();
    const title = broadcastTitle.trim();
    const description = broadcastDescription.trim();
    const imageUrl = broadcastImageUrl.trim();

    if (!clinicId || !title) {
      Alert.alert('Missing fields', 'Clinic ID and Title are required.');
      return;
    }

    try {
      setBroadcastSending(true);
      const token = await AsyncStorage.getItem('adminToken');
      if (!token) {
        navigation.replace('AdminLogin');
        return;
      }

      const response = await fetch(`${getApiUrl()}/api/admin/broadcasts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clinicId,
          title,
          description: description || undefined,
          imageUrl: imageUrl || undefined,
          type: 'announcement',
          active: true,
        }),
      });

      if (response.status === 401) {
        await AsyncStorage.removeItem('adminToken');
        await AsyncStorage.removeItem('adminUsername');
        navigation.replace('AdminLogin');
        return;
      }

      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to send broadcast');
      }

      setBroadcastTitle('');
      setBroadcastDescription('');
      setBroadcastImageUrl('');
      await fetchBroadcastHistory(token);
      Alert.alert('Success', `Broadcast sent to clinic: ${clinicId}`);
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to send broadcast');
    } finally {
      setBroadcastSending(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0F766E" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Super Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>
            Welcome, {username} • Platform Overview
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Navigation */}
      <AdminNavBar />

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchDashboardData(true)}
          />
        }
      >
        {/* Key Metrics Grid */}
        <View style={styles.metricsGrid}>
          <MetricCard
            title="Total Clinics"
            value={formatNumber(dashboardData?.totalClinics || 0)}
            subtitle={`${dashboardData?.activeClinics || 0} Active`}
            color="#0F766E"
          />
          <MetricCard
            title="Total Patients"
            value={formatNumber(dashboardData?.totalPatients || 0)}
            subtitle="Across all clinics"
            color="#16A34A"
          />
          <MetricCard
            title="Appointments"
            value={formatNumber(dashboardData?.totalAppointments || 0)}
            subtitle="Total scheduled"
            color="#D97706"
          />
          <MetricCard
            title="Total Revenue"
            value={formatCurrency(dashboardData?.totalRevenue || 0)}
            subtitle={`${formatNumber(dashboardData?.totalBills || 0)} Bills`}
            color="#DC2626"
          />
        </View>

        {/* Additional Stats */}
        <View style={styles.statsGrid}>
          <StatCard
            label="Vaccinations"
            value={formatNumber(dashboardData?.totalVaccinations || 0)}
            icon="💉"
          />
          <StatCard
            label="Dewormings"
            value={formatNumber(dashboardData?.totalDewormings || 0)}
            icon="🪱"
          />
          <StatCard
            label="Active Clinics"
            value={`${dashboardData?.activeClinics || 0}/${dashboardData?.totalClinics || 0}`}
            icon="🏥"
          />
        </View>

        <View style={styles.broadcastPanel}>
          <Text style={styles.broadcastTitle}>Send Broadcast Message</Text>
          <Text style={styles.broadcastHint}>
            Super Admin can target a specific tenant by Clinic ID.
          </Text>

          <TextInput
            style={styles.broadcastInput}
            placeholder="Clinic ID (e.g. clinic001)"
            value={broadcastClinicId}
            onChangeText={setBroadcastClinicId}
            autoCapitalize="none"
          />

          <TextInput
            style={styles.broadcastInput}
            placeholder="Title"
            value={broadcastTitle}
            onChangeText={setBroadcastTitle}
          />

          <TextInput
            style={[styles.broadcastInput, styles.broadcastTextArea]}
            placeholder="Message / Description"
            value={broadcastDescription}
            onChangeText={setBroadcastDescription}
            multiline
            textAlignVertical="top"
          />

          <TextInput
            style={styles.broadcastInput}
            placeholder="Image URL (optional)"
            value={broadcastImageUrl}
            onChangeText={setBroadcastImageUrl}
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={[styles.broadcastButton, broadcastSending && styles.broadcastButtonDisabled]}
            onPress={handleSendBroadcast}
            disabled={broadcastSending}
          >
            <Text style={styles.broadcastButtonText}>
              {broadcastSending ? 'Sending...' : 'Send Broadcast'}
            </Text>
          </TouchableOpacity>

          <View style={styles.historyHeaderRow}>
            <Text style={styles.historyTitle}>Recent Broadcast History</Text>
            <TouchableOpacity onPress={() => fetchBroadcastHistory()} disabled={historyLoading}>
              <Text style={styles.historyRefreshText}>{historyLoading ? 'Refreshing...' : 'Refresh'}</Text>
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.historyFilterInput}
            placeholder="Filter by Clinic ID (optional)"
            value={historyClinicFilter}
            onChangeText={setHistoryClinicFilter}
            autoCapitalize="none"
          />

          {broadcastHistory.length === 0 ? (
            <Text style={styles.historyEmptyText}>No broadcasts sent yet.</Text>
          ) : (
            <View style={styles.historyList}>
              {broadcastHistory.map((item) => (
                <View key={item.id} style={styles.historyItem}>
                  <View style={styles.historyItemTopRow}>
                    <Text style={styles.historyClinicText}>{item.clinicId}</Text>
                    <Text style={styles.historyDateText}>
                      {item.createdAt ? new Date(item.createdAt).toLocaleString() : '-'}
                    </Text>
                  </View>
                  <Text style={styles.historyItemTitle}>{item.title}</Text>
                  {!!item.description && (
                    <Text style={styles.historyItemDescription} numberOfLines={2}>
                      {item.description}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Last Updated */}
        {dashboardData?.timestamp && (
          <Text style={styles.timestamp}>
            Last updated: {new Date(dashboardData.timestamp).toLocaleString()}
          </Text>
        )}
      </ScrollView>
    </View>
  );
}

// Metric Card Component
function MetricCard({ title, value, subtitle, color }: any) {
  return (
    <View style={[styles.metricCard, { borderLeftColor: color }]}>
      <Text style={styles.metricTitle}>{title}</Text>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
      <Text style={styles.metricSubtitle}>{subtitle}</Text>
    </View>
  );
}

// Stat Card Component
function StatCard({ label, value, icon }: any) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  metricsGrid: {
    gap: 16,
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    borderLeftWidth: 4,
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  metricTitle: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 8,
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  metricSubtitle: {
    fontSize: 11,
    color: '#64748B',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    minWidth: 100,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 6,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#475569',
    textAlign: 'center',
  },
  broadcastPanel: {
    marginTop: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    gap: 10,
  },
  broadcastTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  broadcastHint: {
    fontSize: 12,
    color: '#64748B',
  },
  broadcastInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  broadcastTextArea: {
    minHeight: 90,
  },
  broadcastButton: {
    backgroundColor: '#0F766E',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  broadcastButtonDisabled: {
    opacity: 0.6,
  },
  broadcastButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  historyHeaderRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  historyRefreshText: {
    fontSize: 12,
    color: '#0F766E',
    fontWeight: '600',
  },
  historyFilterInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  historyEmptyText: {
    fontSize: 12,
    color: '#64748B',
  },
  historyList: {
    gap: 8,
  },
  historyItem: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  historyItemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  historyClinicText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F766E',
  },
  historyDateText: {
    fontSize: 10,
    color: '#64748B',
  },
  historyItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  historyItemDescription: {
    marginTop: 2,
    fontSize: 12,
    color: '#475569',
  },
  timestamp: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 11,
    marginTop: 16,
    marginBottom: 16,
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
