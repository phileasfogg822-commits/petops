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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/AdminStackNavigator';
import AdminNavBar from '@/components/AdminNavBar';
import { getApiUrl } from '@/lib/query-client';

type AdminActivityScreenNavigationProp = NativeStackNavigationProp<AdminStackParamList, 'AdminActivity'>;

interface ActivityLog {
  id: string;
  clinicId: string | null;
  actionType: string;
  actionUser: string;
  entityType: string;
  entityId: string | null;
  description: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}

interface ActivitySummary {
  totalActions: number;
  actionBreakdown: { [key: string]: number };
  topClinics: { clinicId: string; actionCount: number }[];
  recentActions: ActivityLog[];
}

export default function AdminActivityLogsScreen() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [summary, setSummary] = useState<ActivitySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const navigation = useNavigation<AdminActivityScreenNavigationProp>();

  useEffect(() => {
    fetchActivityData();
  }, []);

  const fetchActivityData = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    else setLoading(true);

    try {
      const token = await AsyncStorage.getItem('adminToken');
      if (!token) {
        navigation.replace('AdminLogin');
        return;
      }

      // Fetch summary
      const summaryResponse = await fetch(
        `${getApiUrl()}/api/admin/activity/summary?days=7`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (summaryResponse.status === 401) {
        await AsyncStorage.removeItem('adminToken');
        navigation.replace('AdminLogin');
        return;
      }

      const summaryData = await summaryResponse.json();
      if (summaryData.success) {
        setSummary(summaryData.data);
      }

      // Fetch logs
      const logsResponse = await fetch(
        `${getApiUrl()}/api/admin/activity/logs?limit=100`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const logsData = await logsResponse.json();
      if (logsData.success) {
        setLogs(logsData.data);
      }
    } catch (error) {
      console.error('Activity fetch error:', error);
      Alert.alert('Error', 'Failed to load activity logs');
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

  const filteredLogs = logs.filter((log) => {
    const matchesFilter = filterType === 'all' || log.actionType === filterType;
    const matchesSearch =
      !searchQuery ||
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actionUser.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.clinicId || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getActionColor = (actionType: string) => {
    switch (actionType) {
      case 'login':
        return '#0F766E';
      case 'create':
        return '#16A34A';
      case 'update':
        return '#D97706';
      case 'delete':
        return '#DC2626';
      case 'logout':
        return '#8E8E93';
      default:
        return '#475569';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0F766E" />
        <Text style={styles.loadingText}>Loading Activity Logs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Activity Logs</Text>
          <Text style={styles.headerSubtitle}>
            {summary?.totalActions || 0} Actions in Last 7 Days
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Navigation */}
      <AdminNavBar />

      {/* Activity Summary */}
      {summary && (
        <View style={styles.summaryContainer}>
          <Text style={styles.summaryTitle}>Last 7 Days Summary</Text>
          <View style={styles.summaryGrid}>
            {Object.entries(summary.actionBreakdown).map(([type, count]) => (
              <View key={type} style={styles.summaryItem}>
                <Text
                  style={[styles.summaryCount, { color: getActionColor(type) }]}
                >
                  {count}
                </Text>
                <Text style={styles.summaryType}>{type}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Search and Filter */}
      <View style={styles.controlsContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search logs..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                filterType === 'all' && styles.filterButtonActive,
              ]}
              onPress={() => setFilterType('all')}
            >
              <Text
                style={[
                  styles.filterText,
                  filterType === 'all' && styles.filterTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {['login', 'create', 'update', 'delete', 'logout'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterButton,
                  filterType === type && styles.filterButtonActive,
                ]}
                onPress={() => setFilterType(type)}
              >
                <Text
                  style={[
                    styles.filterText,
                    filterType === type && styles.filterTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchActivityData(true)}
          />
        }
      >
        {filteredLogs.map((log) => (
          <LogCard key={log.id} log={log} getActionColor={getActionColor} />
        ))}

        {filteredLogs.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {searchQuery || filterType !== 'all'
                ? 'No matching logs found'
                : 'No activity logs available'}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// Log Card Component
function LogCard({ log, getActionColor }: any) {
  return (
    <View style={styles.logCard}>
      <View style={styles.logHeader}>
        <View
          style={[styles.actionBadge, { backgroundColor: getActionColor(log.actionType) }]}
        >
          <Text style={styles.actionText}>{log.actionType.toUpperCase()}</Text>
        </View>
        <Text style={styles.logTime}>
          {new Date(log.timestamp).toLocaleString()}
        </Text>
      </View>

      <Text style={styles.logDescription}>{log.description}</Text>

      <View style={styles.logMeta}>
        {log.clinicId && (
          <Text style={styles.metaText}>
            <Text style={styles.metaLabel}>Clinic:</Text> {log.clinicId}
          </Text>
        )}
        <Text style={styles.metaText}>
          <Text style={styles.metaLabel}>User:</Text> {log.actionUser}
        </Text>
        {log.entityType && (
          <Text style={styles.metaText}>
            <Text style={styles.metaLabel}>Entity:</Text> {log.entityType}
            {log.entityId && ` (${log.entityId})`}
          </Text>
        )}
        <Text style={styles.metaText}>
          <Text style={styles.metaLabel}>IP:</Text> {log.ipAddress}
        </Text>
      </View>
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
  summaryContainer: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    marginHorizontal: 14,
    marginTop: 14,
    marginBottom: 0,
    borderRadius: 16,
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#0F172A',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  summaryItem: {
    alignItems: 'center',
    minWidth: 60,
  },
  summaryCount: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  summaryType: {
    fontSize: 11,
    color: '#475569',
    textTransform: 'capitalize',
  },
  controlsContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  searchInput: {
    backgroundColor: '#ECF2F8',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#ECF2F8',
  },
  filterButtonActive: {
    backgroundColor: '#0F766E',
  },
  filterText: {
    color: '#475569',
    fontWeight: '600',
    fontSize: 12,
  },
  filterTextActive: {
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 14,
  },
  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  actionText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  logTime: {
    fontSize: 11,
    color: '#64748B',
  },
  logDescription: {
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 12,
    lineHeight: 21,
  },
  logMeta: {
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: '#475569',
  },
  metaLabel: {
    fontWeight: '600',
    color: '#0F172A',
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
