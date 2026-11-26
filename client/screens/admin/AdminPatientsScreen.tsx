import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AdminNavBar from '@/components/AdminNavBar';
import { getApiUrl } from '@/lib/query-client';

interface Patient {
  id: string;
  petName: string;
  species: string;
  breed: string;
  gender: string;
  age: number;
  ownerName: string;
  ownerPhone: string;
  ownerAddress?: string;
  clinicId: string;
  clinicName: string;
  createdAt: string;
}

interface PatientsResponse {
  patients: Patient[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

interface ClinicSummary {
  id: string;
  name: string;
  totalPatients: number;
}

const PAGE_SIZE = 50;

export default function AdminPatientsScreen() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecies, setSelectedSpecies] = useState('');
  const [selectedGender, setSelectedGender] = useState('');
  const [selectedClinic, setSelectedClinic] = useState('');
  const [breedFilter, setBreedFilter] = useState('');

  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [globalTotal, setGlobalTotal] = useState(0);

  const [clinics, setClinics] = useState<Array<{ id: string; name: string }>>([]);

  const speciesOptions = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];
  const genderOptions = ['Male', 'Female'];

  const hasActiveFilters = useMemo(
    () => Boolean(searchQuery || selectedSpecies || selectedGender || selectedClinic || breedFilter),
    [searchQuery, selectedSpecies, selectedGender, selectedClinic, breedFilter]
  );

  useEffect(() => {
    fetchClinicsAndGlobalTotal();
    fetchPatients(true);
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      setOffset(0);
      fetchPatients(true);
    }, 350);

    return () => clearTimeout(debounce);
  }, [searchQuery, selectedSpecies, selectedGender, selectedClinic, breedFilter]);

  const fetchClinicsAndGlobalTotal = async () => {
    try {
      const token = await AsyncStorage.getItem('adminToken');
      const response = await fetch(`${getApiUrl()}/api/admin/clinics`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return;
      }

      const result = await response.json();
      const clinicsData: ClinicSummary[] = result.data || [];
      setClinics(clinicsData.map((c) => ({ id: c.id, name: c.name })));

      const totalFromClinics = clinicsData.reduce((sum, clinic) => sum + Number(clinic.totalPatients || 0), 0);
      setGlobalTotal(totalFromClinics);
    } catch (error) {
      console.error('Error fetching clinics:', error);
    }
  };

  const fetchPatients = async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const token = await AsyncStorage.getItem('adminToken');
      const currentOffset = reset ? 0 : offset;

      const params = new URLSearchParams({
        limit: PAGE_SIZE.toString(),
        offset: currentOffset.toString(),
      });

      if (searchQuery) params.append('search', searchQuery);
      if (selectedSpecies) params.append('species', selectedSpecies);
      if (selectedGender) params.append('gender', selectedGender);
      if (selectedClinic) params.append('clinicId', selectedClinic);
      if (breedFilter) params.append('breed', breedFilter);

      const response = await fetch(`${getApiUrl()}/api/admin/patients?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return;
      }

      const result = await response.json();
      const data: PatientsResponse = result.data;

      if (reset) {
        setPatients(data.patients);
      } else {
        setPatients((prev) => [...prev, ...data.patients]);
      }

      setFilteredTotal(data.total);
      setHasMore(data.hasMore);
      setOffset(currentOffset + data.patients.length);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setOffset(0);
    fetchClinicsAndGlobalTotal();
    fetchPatients(true);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchPatients(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedSpecies('');
    setSelectedGender('');
    setSelectedClinic('');
    setBreedFilter('');
  };

  const exportCsv = async () => {
    try {
      const token = await AsyncStorage.getItem('adminToken');
      const params = new URLSearchParams({
        limit: Math.max(filteredTotal, PAGE_SIZE).toString(),
        offset: '0',
      });

      if (searchQuery) params.append('search', searchQuery);
      if (selectedSpecies) params.append('species', selectedSpecies);
      if (selectedGender) params.append('gender', selectedGender);
      if (selectedClinic) params.append('clinicId', selectedClinic);
      if (breedFilter) params.append('breed', breedFilter);

      const response = await fetch(`${getApiUrl()}/api/admin/patients?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return;
      }

      const result = await response.json();
      const rows: Patient[] = result?.data?.patients || [];
      const escapeCsv = (value: any) => {
        const text = String(value ?? '');
        if (/[",\n]/.test(text)) {
          return `"${text.replace(/"/g, '""')}"`;
        }
        return text;
      };

      const headers = [
        'Pet Name',
        'Species',
        'Breed',
        'Gender',
        'Age',
        'Owner Name',
        'Owner Phone',
        'Clinic',
        'Created At',
      ];

      const csvLines = [
        headers.join(','),
        ...rows.map((row) =>
          [
            row.petName,
            row.species,
            row.breed,
            row.gender,
            row.age,
            row.ownerName,
            row.ownerPhone,
            row.clinicName,
            row.createdAt,
          ]
            .map(escapeCsv)
            .join(',')
        ),
      ];

      if (Platform.OS === 'web') {
        const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `admin-patients-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
    }
  };

  const renderPatientCard = ({ item }: { item: Patient }) => (
    <View style={styles.patientCardCompact}>
      <View style={styles.patientTopRow}>
        <Text style={styles.petNameCompact} numberOfLines={1}>{item.petName || 'Unnamed Pet'}</Text>
        <Text style={styles.clinicTagCompact} numberOfLines={1}>{item.clinicName}</Text>
      </View>

      <View style={styles.patientGrid}>
        <View style={styles.gridCell}>
          <Text style={styles.gridLabel}>Species</Text>
          <Text style={styles.gridValue} numberOfLines={1}>{item.species || 'N/A'}</Text>
        </View>
        <View style={styles.gridCell}>
          <Text style={styles.gridLabel}>Breed</Text>
          <Text style={styles.gridValue} numberOfLines={1}>{item.breed || 'N/A'}</Text>
        </View>
        <View style={styles.gridCell}>
          <Text style={styles.gridLabel}>Gender</Text>
          <Text style={styles.gridValue} numberOfLines={1}>{item.gender || 'N/A'}</Text>
        </View>
        <View style={styles.gridCell}>
          <Text style={styles.gridLabel}>Age</Text>
          <Text style={styles.gridValue} numberOfLines={1}>{item.age ? `${item.age}y` : 'N/A'}</Text>
        </View>
      </View>

      <View style={styles.ownerRow}>
        <Text style={styles.ownerCompact} numberOfLines={1}>{item.ownerName || 'No owner'}</Text>
        <Text style={styles.phoneCompact} numberOfLines={1}>{item.ownerPhone || 'No phone'}</Text>
      </View>
    </View>
  );

  if (loading && patients.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0F766E" />
        <Text style={styles.loadingText}>Loading patients...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.contentWrapper}>
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.headerTitle}>All Patients</Text>
            <TouchableOpacity style={styles.exportButton} onPress={exportCsv}>
              <Text style={styles.exportButtonText}>Export CSV</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.headerSubtitle}>
            Showing {filteredTotal.toLocaleString()} {filteredTotal === 1 ? 'patient' : 'patients'}
            {hasActiveFilters ? ` (of ${globalTotal.toLocaleString()} total)` : ' across all clinics'}
          </Text>
        </View>

        <View style={[styles.mainSection, isDesktop && styles.mainSectionDesktop]}>
          <View style={[styles.filtersPanel, isDesktop && styles.filtersPanelDesktop]}>
            <Text style={styles.filterPanelTitle}>Filters</Text>

            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Search Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Pet / owner / phone"
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Breed</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Labrador"
                value={breedFilter}
                onChangeText={setBreedFilter}
                placeholderTextColor="#999"
              />
            </View>

            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Species</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.buttonRow}>
                  <ToggleButton
                    label="All"
                    isActive={!selectedSpecies}
                    onPress={() => setSelectedSpecies('')}
                  />
                  {speciesOptions.map((species) => (
                    <ToggleButton
                      key={species}
                      label={species}
                      isActive={selectedSpecies === species}
                      onPress={() => setSelectedSpecies(species)}
                    />
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Gender</Text>
              <View style={styles.buttonRow}>
                <ToggleButton
                  label="All"
                  isActive={!selectedGender}
                  onPress={() => setSelectedGender('')}
                />
                {genderOptions.map((gender) => (
                  <ToggleButton
                    key={gender}
                    label={gender}
                    isActive={selectedGender === gender}
                    onPress={() => setSelectedGender(gender)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>Clinic</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.buttonRow}>
                  <ToggleButton
                    label="All"
                    isActive={!selectedClinic}
                    onPress={() => setSelectedClinic('')}
                  />
                  {clinics.map((clinic) => (
                    <ToggleButton
                      key={clinic.id}
                      label={clinic.name}
                      isActive={selectedClinic === clinic.id}
                      onPress={() => setSelectedClinic(clinic.id)}
                    />
                  ))}
                </View>
              </ScrollView>
            </View>

            <TouchableOpacity style={styles.clearButton} onPress={clearFilters}>
              <Text style={styles.clearButtonText}>Clear All Filters</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.resultsPanel}>
            <FlatList
              key={isDesktop ? 'desktop-grid' : 'mobile-list'}
              data={patients}
              renderItem={renderPatientCard}
              keyExtractor={(item) => `${item.clinicId}-${item.id}`}
              numColumns={isDesktop ? 2 : 1}
              columnWrapperStyle={isDesktop ? styles.rowWrap : undefined}
              contentContainerStyle={styles.listContent}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No patients found</Text>
                  <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
                </View>
              }
              ListFooterComponent={
                loadingMore ? (
                  <View style={styles.footerLoader}>
                    <ActivityIndicator size="small" color="#0F766E" />
                  </View>
                ) : null
              }
            />
          </View>
        </View>
      </View>

      <AdminNavBar />
    </View>
  );
}

function ToggleButton({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[styles.filterButton, isActive && styles.filterButtonActive]} onPress={onPress}>
      <Text style={[styles.filterButtonText, isActive && styles.filterButtonTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F7FB',
  },
  contentWrapper: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F7FB',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#475569',
  },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#D3DFEC',
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#475569',
  },
  exportButton: {
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  exportButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  mainSection: {
    flex: 1,
    flexDirection: 'column',
  },
  mainSectionDesktop: {
    flexDirection: 'row',
  },
  filtersPanel: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#D3DFEC',
    padding: 16,
  },
  filtersPanelDesktop: {
    width: 320,
    borderBottomWidth: 0,
    borderRightWidth: 1,
    borderRightColor: '#D3DFEC',
  },
  filterPanelTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  filterBlock: {
    marginBottom: 14,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#BFD4E8',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    fontSize: 14,
    color: '#0F172A',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#BFD4E8',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  filterButtonActive: {
    backgroundColor: '#0F766E',
    borderColor: '#0F766E',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  filterButtonTextActive: {
    color: '#FFFFFF',
  },
  clearButton: {
    marginTop: 4,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  resultsPanel: {
    flex: 1,
  },
  listContent: {
    padding: 14,
    paddingBottom: 20,
  },
  rowWrap: {
    justifyContent: 'space-between',
  },
  patientCardCompact: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D3DFEC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    flex: 1,
    minHeight: 122,
  },
  patientTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  petNameCompact: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    marginRight: 8,
  },
  clinicTagCompact: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F766E',
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
    maxWidth: 140,
  },
  patientGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    borderTopColor: '#D3DFEC',
    borderBottomWidth: 1,
    borderBottomColor: '#D3DFEC',
    paddingVertical: 8,
  },
  gridCell: {
    width: '50%',
    marginBottom: 6,
  },
  gridLabel: {
    fontSize: 10,
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  gridValue: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '600',
    marginTop: 1,
  },
  ownerRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ownerCompact: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  phoneCompact: {
    fontSize: 12,
    color: '#334155',
    maxWidth: 120,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
  },
  emptySubtext: {
    marginTop: 6,
    fontSize: 13,
    color: '#64748B',
  },
  footerLoader: {
    paddingVertical: 14,
    alignItems: 'center',
  },
});
