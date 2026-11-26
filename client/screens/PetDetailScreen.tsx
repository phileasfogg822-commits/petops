import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Image,
  Pressable,
  Modal,
  Switch,
  ActivityIndicator,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { Platform } from 'react-native';
import type { Diagnosis, DiagnosisAttachment } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Alert } from 'react-native';
import { uriToBase64, getFileTypeFromBase64 } from '@/lib/imageUtils';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useToast } from '@/components/Toast';
import { useTheme } from '@/hooks/useTheme';
import { useSafeHeaderHeight } from '@/hooks/useSafeHeaderHeight';
import PetInfoTab from './PetInfoTab';
import PetDiagnosisTab from './PetDiagnosisTab';
import PetProceduresTab from './PetProceduresTab';
import PetAppointmentsTab from './PetAppointmentsTab';
import PetBillingTab from './PetBillingTab';
import PetVaccinationsTab from './PetVaccinationsTab';
import PetRxTab from './PetRxTab';
import PetInsuranceTab from './PetInsuranceTab';
import { Spacing, BorderRadius } from '@/constants/theme';
import { storage } from '@/lib/storage';
import { formatDiagnosisForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import type { Pet } from '@/types';

/* ---------------- TYPES ---------------- */

type TabType =
  | 'overview'
  | 'diagnosis'
  | 'rx'
  | 'procedures'
  | 'vaccinations'
  | 'appointments'
  | 'billing'
  | 'insurance';

const normalizeSpecies = (value: string): Pet['species'] => {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'dog' || normalized === 'cat' || normalized === 'bird' || normalized === 'rabbit') {
    return normalized;
  }
  return 'other';
};

/* ---------------- SCREEN ---------------- */

interface PetDetailScreenProps {
  petId?: string;  // Optional prop for tab usage
  headerHeight?: number; // Optional header height (0 for tabs)
  route?: { params?: { petId?: string; tab?: TabType } };
}

export default function PetDetailScreen({
  petId: propPetId,
  headerHeight: propHeaderHeight,
  route,
}: PetDetailScreenProps = {}) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 1024;

  // Use prop petId if provided (from tab), otherwise get from route params (from navigation)
  const petId = propPetId || route?.params?.petId;
  const tab = route?.params?.tab;
  
  // Get header height from navigation (safe hook that returns 0 if not in nav context)
  const navigationHeaderHeight = useSafeHeaderHeight();
  
  // Use prop header height if provided (from tab), otherwise use navigation header height
  const headerHeight = propHeaderHeight !== undefined ? propHeaderHeight : navigationHeaderHeight;

  const [pet, setPet] = useState<Pet | null>(null);
  const [editedPet, setEditedPet] = useState<Pet | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [editingDiagnosis, setEditingDiagnosis] = useState<Diagnosis | null>(null);
  const [staffList, setStaffList] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printFrom, setPrintFrom] = useState<string | undefined>(undefined);
  const [printTo, setPrintTo] = useState<string | undefined>(undefined);
  const [includeDiagnosis, setIncludeDiagnosis] = useState(true);
  const [includeProcedures, setIncludeProcedures] = useState(true);
  const [includePrescriptions, setIncludePrescriptions] = useState(true);
  const [includeVaccinations, setIncludeVaccinations] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('ALL');
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [calendarMonth, setCalendarMonth] = useState<number>(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState<number>(new Date().getFullYear());
  const [selectAllRecords, setSelectAllRecords] = useState<boolean>(true);
  const [debugRecord, setDebugRecord] = useState<any>(null);
  const [showDebugModal, setShowDebugModal] = useState(false);
  const [reportHtml, setReportHtml] = useState<string | null>(null);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [diagnosisDate, setDiagnosisDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [diagnosisTime, setDiagnosisTime] = useState<string>(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  });
  const [diagnosisText, setDiagnosisText] = useState<string>('');
  const [issueType, setIssueType] = useState<'Acute' | 'Chronic' | 'Follow-up'>('Acute');
  const [diagnosedBy, setDiagnosedBy] = useState<string>('');
  const [diagnosisNotes, setDiagnosisNotes] = useState<string>('');
  const [diagnosisAttachments, setDiagnosisAttachments] = useState<DiagnosisAttachment[]>(
    [],
  );
  // Extended diagnosis fields per spec
  const [visitType, setVisitType] = useState<'Consult' | 'Follow-up' | 'Emergency' | 'Telemedicine' | 'Other'>('Consult');
  const [reasonForVisit, setReasonForVisit] = useState<string>('');
  const [subjectiveOwnerReported, setSubjectiveOwnerReported] = useState<string>('');
  const [subjectiveDuration, setSubjectiveDuration] = useState<string>('');
  const [subjectiveBehavior, setSubjectiveBehavior] = useState<string>('');
  const [subjectiveAppetite, setSubjectiveAppetite] = useState<string>('');
  const [objectiveExamNotes, setObjectiveExamNotes] = useState<string>('');
  const [objectiveVitals, setObjectiveVitals] = useState<string>('');
  const [objectiveObservable, setObjectiveObservable] = useState<string>('');
  const [vitalsHr, setVitalsHr] = useState<string>('');
  const [vitalsCrt, setVitalsCrt] = useState<string>('');
  const [vitalsTemp, setVitalsTemp] = useState<string>('');
  const [vitalsMm, setVitalsMm] = useState<string>('');
  const [vitalsTeeth, setVitalsTeeth] = useState<string>('');
  const [vitalsWeight, setVitalsWeight] = useState<string>('');
  const [vitalsRr, setVitalsRr] = useState<string>('');
  const [vitalsRespiration, setVitalsRespiration] = useState<string>('');
  const [differentials, setDifferentials] = useState<string[]>([]);
  const [newDifferential, setNewDifferential] = useState<string>('');
  const [diagnosticCertainty, setDiagnosticCertainty] = useState<'low' | 'medium' | 'high' | string>('medium');
  const tabScrollRef = useRef<ScrollView | null>(null);
  const [tabScrollX, setTabScrollX] = useState(0);
  const [tabContentWidth, setTabContentWidth] = useState(0);
  const [tabViewportWidth, setTabViewportWidth] = useState(0);

  const canScrollTabs = tabContentWidth > tabViewportWidth + 4;
  const canScrollTabsLeft = canScrollTabs && tabScrollX > 4;
  const canScrollTabsRight = canScrollTabs && tabScrollX < tabContentWidth - tabViewportWidth - 4;

  const scrollTabsBy = (delta: number) => {
    if (!tabScrollRef.current) return;
    const targetX = Math.max(0, tabScrollX + delta);
    tabScrollRef.current.scrollTo({ x: targetX, animated: true });
  };

  /* ---------------- LOAD DATA ---------------- */

  useEffect(() => {
    (async () => {
      const pets = await storage.getPets();
      const found = pets.find((p) => p.id === petId);
      if (found) {
        setPet(found);
        setEditedPet(found);
        const d = await storage.getDiagnoses(found.id);
        // Sort by date descending
        setDiagnoses(
          d.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        );
      }

      // Load staff list (map stored staff objects to names)
      const staff = await storage.getStaff();
      const names = Array.isArray(staff) ? staff.map((x: any) => (typeof x === 'string' ? x : x.name)) : [];
      if (names.length > 0) {
        setStaffList(names);
      } else {
        // Fallback to predefined staff list
        setStaffList([
          'Dr. Sarah Johnson',
          'Dr. Michael Chen',
          'Dr. Emily Rodriguez',
          'Nurse James Wilson',
          'Nurse Lisa Anderson',
        ]);
      }
    })();
  }, [petId]);

  /* Reset tab to overview when screen is focused */
  useFocusEffect(
    useCallback(() => {
      if (tab) {
        setActiveTab(tab as TabType);
      } else {
        setActiveTab('overview');
      }
    }, [tab]),
  );

  /* ---------------- ACTIONS ---------------- */

  const handleSave = async () => {
    if (!editedPet) return;
    if (!petId) {
      showToast('Missing pet ID', 'error');
      return;
    }
    if (!editedPet.name?.trim() || !editedPet.owner?.trim()) {
      showToast('Missing required fields', 'warning');
      return;
    }
    try {
      await storage.updatePet(petId, editedPet);
      try { await (await import('@/lib/sync')).default.enqueueUpdate('pets', petId, editedPet); } catch (e) { console.warn('enqueue pet update failed', e); }
      setPet(editedPet);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to save pet:', error);
      showToast('Failed to save pet', 'error');
    }
  };

  const handleCancel = () => {
    setEditedPet(pet);
    setIsEditing(false);
  };

  const updateField = (field: keyof Pet, value: string) => {
    if (!editedPet) return;
    setEditedPet({ ...editedPet, [field]: value });
  };

  // Helper function to calculate age from DOB
  const calculateAgeFromDOB = (dob: string): string => {
    if (!dob || !dob.match(/^\d{4}-\d{2}-\d{2}$/)) return '';
    
    try {
      const birthDate = new Date(dob);
      const today = new Date();
      
      let years = today.getFullYear() - birthDate.getFullYear();
      let months = today.getMonth() - birthDate.getMonth();
      
      if (months < 0) {
        years--;
        months += 12;
      }
      
      if (years === 0 && months === 0) {
        const days = Math.floor((today.getTime() - birthDate.getTime()) / (1000 * 60 * 60 * 24));
        return `${days} day${days !== 1 ? 's' : ''}`;
      } else if (years === 0) {
        return `${months} month${months !== 1 ? 's' : ''}`;
      } else if (months === 0) {
        return `${years} year${years !== 1 ? 's' : ''}`;
      } else {
        return `${years} year${years !== 1 ? 's' : ''}, ${months} month${months !== 1 ? 's' : ''}`;
      }
    } catch (error) {
      return '';
    }
  };

  const handleChangePhoto = async () => {
    if (!petId) {
      showToast('Missing pet ID', 'error');
      return;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showToast('Permission required', 'warning');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && editedPet) {
      const uri = result.assets[0].uri;
      
      // Convert image to base64 for database storage
      try {
        const base64 = await uriToBase64(uri);
        const updated = { ...editedPet, photoUrl: base64 };
        
        setEditedPet(updated);
        setPet(updated);
        await storage.updatePet(petId, updated);
        try { await (await import('@/lib/sync')).default.enqueueUpdate('pets', petId, updated); } catch (e) { console.warn('enqueue pet photo update failed', e); }
        showToast('Photo uploaded', 'success');
      } catch (error) {
        console.error('Error converting image:', error);
        showToast('Failed to process image', 'error');
      }
    }
  };

  const handleRemovePhoto = async () => {
    if (!editedPet || !petId) return;

    Alert.alert('Remove photo', 'Do you want to remove this pet photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const updated = { ...editedPet, photoUrl: undefined };
          setEditedPet(updated);
          setPet(updated);
          await storage.updatePet(petId, updated);
          try { await (await import('@/lib/sync')).default.enqueueUpdate('pets', petId, updated); } catch (e) { console.warn('enqueue pet photo remove failed', e); }
        },
      },
    ]);
  };

  const handleEditPhoto = () => {
    if (Platform.OS === 'web') {
      setShowPhotoMenu(true);
    } else {
      Alert.alert('Pet Photo', 'Choose an option', [
        { text: 'Change Photo', onPress: handleChangePhoto },
        { text: 'Remove Photo', onPress: handleRemovePhoto, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  /* ---------------- DIAGNOSIS HELPERS ---------------- */

  const getTodayDate = () => new Date().toISOString().split('T')[0];
  const getNowTime = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  };

  const resetDiagnosisForm = () => {
    setDiagnosisDate(getTodayDate());
    setDiagnosisTime(getNowTime());
    setDiagnosisText('');
    setIssueType('Acute');
    setDiagnosedBy(staffList[0] || '');
    setDiagnosisNotes('');
    setDiagnosisAttachments([]);
    setEditingDiagnosis(null);
    // reset extended fields
    setVisitType('Consult');
    setReasonForVisit('');
    setSubjectiveOwnerReported('');
    setSubjectiveDuration('');
    setSubjectiveBehavior('');
    setSubjectiveAppetite('');
    setObjectiveExamNotes('');
    setObjectiveVitals('');
    setObjectiveObservable('');
    setVitalsHr('');
    setVitalsCrt('');
    setVitalsTemp('');
    setVitalsMm('');
    setVitalsTeeth('');
    setVitalsWeight('');
    setVitalsRr('');
    setVitalsRespiration('');
    setDifferentials([]);
    setNewDifferential('');
    setDiagnosticCertainty('medium');
  };

  const openAddDiagnosis = () => {
    resetDiagnosisForm();
  };

  const openEditDiagnosis = (diagnosis: Diagnosis) => {
    const vitalsText = diagnosis.objective?.vitalsSummary || diagnosis.objective?.vitals || '';
    const extractVitalValue = (patterns: RegExp[]) => {
      for (const pattern of patterns) {
        const match = vitalsText.match(pattern);
        if (match && match[1]) {
          return match[1].trim();
        }
      }
      return '';
    };
    setEditingDiagnosis(diagnosis);
    setDiagnosisDate(diagnosis.date);
    setDiagnosisTime(diagnosis.time || '');
    setDiagnosisText(diagnosis.diagnosis);
    setIssueType(diagnosis.issueType);
    setDiagnosedBy(diagnosis.diagnosedBy);
    setDiagnosisNotes(diagnosis.notes || '');
    setDiagnosisAttachments(diagnosis.attachments || []);
    // populate extended fields
    setVisitType(diagnosis.visitType || 'Consult');
    setReasonForVisit(diagnosis.reasonForVisit || '');
    setSubjectiveOwnerReported(diagnosis.subjective?.ownerReported || '');
    setSubjectiveDuration(diagnosis.subjective?.duration || '');
    setSubjectiveBehavior(diagnosis.subjective?.behavioralChanges || '');
    setSubjectiveAppetite(diagnosis.subjective?.appetiteActivity || '');
    setObjectiveExamNotes(diagnosis.objective?.examNotes || '');
    setObjectiveVitals(diagnosis.objective?.vitals || '');
    setObjectiveObservable(diagnosis.objective?.observableSigns || '');
    setVitalsHr(extractVitalValue([/\bHR\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsCrt(extractVitalValue([/\bCRT\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsTemp(extractVitalValue([/\bTEMP\b\s*[:=]\s*([^,;|\n]+)/i, /\bTemp\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsMm(extractVitalValue([/\bMM\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsTeeth(extractVitalValue([/\bTeeth\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsWeight(extractVitalValue([/\bWEIGHT\b\s*[:=]\s*([^,;|\n]+)/i, /\bBW\b\s*[:=]\s*([^,;|\n]+)/i, /\bWT\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsRr(extractVitalValue([/\bRR\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsRespiration(extractVitalValue([/\bRespiration\b\s*[:=]\s*([^,;|\n]+)/i, /\bResp\b\s*[:=]\s*([^,;|\n]+)/i]));
    setDifferentials(diagnosis.differentials || []);
    setNewDifferential('');
    setDiagnosticCertainty((diagnosis.diagnosticCertainty as any) || 'medium');
  };

  const handleSaveDiagnosis = async () => {
    if (!diagnosisText.trim()) {
      showToast('Missing required fields', 'warning');
      return;
    }

    if (!diagnosedBy.trim()) {
      showToast('Missing required fields', 'warning');
      return;
    }

    if (!pet) return;

    const pendingDifferential = newDifferential.trim();
    const mergedDifferentials = pendingDifferential
      ? Array.from(new Set([...differentials, pendingDifferential]))
      : differentials;

    const vitalsEntries = [
      ['HR', vitalsHr],
      ['CRT', vitalsCrt],
      ['Temp', vitalsTemp],
      ['MM', vitalsMm],
      ['Teeth', vitalsTeeth],
      ['Weight', vitalsWeight],
      ['RR', vitalsRr],
      ['Respiration', vitalsRespiration],
    ].filter(([, value]) => String(value || '').trim().length > 0);
    const vitalsSummary = vitalsEntries.map(([label, value]) => `${label}: ${String(value).trim()}`).join(', ');
    const vitalsNotes = (objectiveVitals || '').trim();

    const diagnosedAt = diagnosisDate
      ? new Date(`${diagnosisDate}T${diagnosisTime || '00:00'}:00`).toISOString()
      : undefined;

    const diagnosisData: Diagnosis = {
      id: editingDiagnosis?.id || Date.now().toString(),
      petId: pet.id,
      date: diagnosisDate,
      time: diagnosisTime || undefined,
      diagnosis: diagnosisText.trim(),
      issueType,
      diagnosedBy,
      notes: diagnosisNotes.trim() || undefined,
      attachments: diagnosisAttachments.length > 0 ? diagnosisAttachments : undefined,
      diagnosedAt,
      // extended fields
      visitType,
      reasonForVisit: reasonForVisit || undefined,
      subjective: {
        ownerReported: subjectiveOwnerReported || undefined,
        duration: subjectiveDuration || undefined,
        behavioralChanges: subjectiveBehavior || undefined,
        appetiteActivity: subjectiveAppetite || undefined,
      },
      objective: {
        examNotes: objectiveExamNotes || undefined,
        vitalsSummary: vitalsSummary || undefined,
        vitals: vitalsNotes || undefined,
        observableSigns: objectiveObservable || undefined,
      },
      differentials: mergedDifferentials.length ? mergedDifferentials : undefined,
      diagnosticCertainty: diagnosticCertainty || undefined,
    };

    try {
      if (vitalsWeight && pet) {
        const parsedWeight = Number(vitalsWeight);
        const updatedPet = { ...pet, weight: Number.isFinite(parsedWeight) ? parsedWeight : pet.weight };
        setPet(updatedPet);
        setEditedPet(updatedPet);
        await storage.updatePet(pet.id, { weight: updatedPet.weight });
        try { await (await import('@/lib/sync')).default.enqueueUpdate('pets', pet.id, { weight: updatedPet.weight }); } catch (e) { console.warn('enqueue pet weight update failed', e); }
      }

      if (editingDiagnosis) {
        await storage.updateDiagnosis(editingDiagnosis.id, diagnosisData);
        try { await (await import('@/lib/sync')).default.enqueueUpdate('diagnoses', editingDiagnosis.id, diagnosisData); } catch (e) { console.warn('enqueue diagnosis update failed', e); }
        setNewDifferential('');
        setDifferentials(mergedDifferentials);
        setDiagnoses((prev) =>
          prev
            .map((d) => (d.id === editingDiagnosis.id ? diagnosisData : d))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        );
      } else {
        await storage.addDiagnosis(diagnosisData);
        try { await (await import('@/lib/sync')).default.enqueueCreate('diagnoses', diagnosisData); } catch (e) { console.warn('enqueue diagnosis failed', e); }
        setNewDifferential('');
        setDifferentials(mergedDifferentials);
        setDiagnoses((prev) =>
          [...prev, diagnosisData].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          ),
        );
      }

      resetDiagnosisForm();
    } catch (error) {
      console.error('Failed to save diagnosis:', error);
      showToast('Failed to save diagnosis', 'error');
    }
  };

  const handleDeleteDiagnosis = async (diagnosisId: string) => {
    setDeleteTargetId(diagnosisId);
    setShowDeleteConfirm(true);
  };

  const performDeleteDiagnosis = async () => {
    if (!deleteTargetId) return;

    try {
      // Filter out the diagnosis from state
      const updatedDiagnoses = diagnoses.filter((d) => d.id !== deleteTargetId);
      setDiagnoses(updatedDiagnoses);

      await storage.deleteDiagnosis(deleteTargetId);
      try { await (await import('@/lib/sync')).default.enqueueDelete('diagnoses', deleteTargetId); } catch (e) { console.warn('enqueue diagnosis delete failed', e); }

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting diagnosis:', error);
      showToast('Failed to delete diagnosis', 'error');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  const handleAddAttachment = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        
        // Convert file to base64
        const base64 = await uriToBase64(asset.uri);
        const fileType = getFileTypeFromBase64(base64);
        // Only allow 'image' or 'document' as type
        const attachment: DiagnosisAttachment = {
          id: Date.now().toString(),
          type: fileType,
          uri: base64, // Store base64 instead of URI
          name: asset.name || 'attachment',
        };
        setDiagnosisAttachments((prev) => [...prev, attachment]);
        showToast('File uploaded', 'success');
      }
    } catch (error) {
      console.error('Error picking document:', error);
      showToast('Failed to process document', 'error');
    }
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    setDiagnosisAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
  };

  const handlePrintDiagnosis = async (diagnosis: Diagnosis) => {
    if (!pet) return;
    try {
      const printData = formatDiagnosisForPrint(diagnosis, pet.name, pet.age, pet.species, pet.owner);
      await generateProfessionalPrint(printData);
    } catch (error) {
      Alert.alert('Print Error', 'Could not print the diagnosis report');
      console.error('Print error:', error);
    }
  };

  const openPrintModal = () => {
    (async () => {
      if (!pet) return;
      setIncludeDiagnosis(true);
      setIncludeProcedures(true);
      setIncludePrescriptions(true);
      setIncludeVaccinations(true);

      try {
        const ds = await storage.getDiagnoses(pet.id) || [];
        const ps = await storage.getProcedures(pet.id) || [];
        const rs = await storage.getPrescriptions(pet.id) || [];
        const vs = await storage.getVaccinations(pet.id) || [];

        const dates = new Set<string>();
        const addDateValue = (value?: string) => {
          if (!value) return;
          try {
            const dd = new Date(value);
            if (!isNaN(dd.getTime())) dates.add(dd.toISOString().split('T')[0]);
          } catch (e) {}
        };
        const addDateFromRecord = (d: any) => {
          if (!d) return;
          addDateValue(d.date);
          addDateValue(d.administeredDate);
        };

        ds.forEach(addDateFromRecord);
        ps.forEach(addDateFromRecord);
        rs.forEach(addDateFromRecord);
        vs.forEach(addDateFromRecord);

        const arr = Array.from(dates).sort((a, b) => (a < b ? 1 : -1));
        setAvailableDates(arr);
        setSelectedDate(arr[0] || 'ALL');
      } catch (e) {
        setAvailableDates([]);
        setSelectedDate('ALL');
      }

      setShowPrintModal(true);
    })();
  };

  const onConfirmPrint = async () => {
    if (!pet) return;
    
    // Validate date selection
    if (!selectAllRecords && selectedDates.length === 0) {
      Alert.alert('No Dates Selected', 'Please select at least one date or choose "All Records".');
      return;
    }
    
    setIsGeneratingReport(true);
    try {
      const matchesDate = (d?: string) => {
        // If "All Records" selected, include everything
        if (selectAllRecords) return true;
        
        // No date on record, exclude it
        if (!d) return false;
        
        // Check if record date matches any selected date
        try {
          const recordDate = new Date(d).toISOString().split('T')[0];
          return selectedDates.includes(recordDate);
        } catch (e) {
          return false;
        }
      };

      const record: any = { patient: {}, clinic: undefined };
      record.patient = {
        ref: pet.number || pet.id,
        ownerName: pet.owner || '',
        phoneNumber: pet.ownerPhone || '',
        email: pet.ownerEmail || '',
        petName: pet.name,
        petSpecies: pet.species,
        petBreed: pet.breed,
        petGender: pet.gender,
        petDOB: pet.dob,
        petWeight: pet.weight,
        petNeutered: !!pet.neutered,
        microchipId: pet.microchipId,
        allergies: pet.allergies || [],
        insurance: pet.insurance?.provider ? `${pet.insurance.provider} (${pet.insurance.policyNumber || ''})` : undefined,
      };

      // fetch all history in parallel
      const [ds, ps, rs, vs] = await Promise.all([
        storage.getDiagnoses(pet.id),
        storage.getProcedures(pet.id),
        storage.getPrescriptions(pet.id),
        storage.getVaccinations(pet.id),
      ]);

      if (includeDiagnosis) {
        record.diagnosis = (ds || [])
          .filter((x) => matchesDate(x.date))
          .map((x) => ({
            id: x.id,
            date: x.date,
            diagnosis: x.diagnosis,
            issueType: x.issueType,
            diagnosedBy: x.diagnosedBy,
            visitType: x.visitType,
            reasonForVisit: x.reasonForVisit,
            ownerNotes: x.subjective?.ownerReported,
            subjective: x.subjective,
            objective: x.objective,
            notes: x.notes,
            differentials: x.differentials,
            diagnosticCertainty: x.diagnosticCertainty,
            attachments: x.attachments || [],
          }));
      }

      if (includeProcedures) {
        record.procedures = (ps || [])
          .filter((x) => matchesDate(x.date))
          .map((x) => ({ 
            id: x.id, 
            date: x.date, 
            category: x.category,
            name: x.name || x.procedure || 'Procedure', 
            description: x.description || x.notes || '', 
            performedBy: x.performedBy,
            followUpNotes: x.followUpNotes,
            clinicalNotes: x.clinicalNotes,
            findings: x.findings || undefined 
          }));
      }

      if (includePrescriptions) {
        record.prescriptions = (rs || [])
          .filter((x) => matchesDate(x.date))
          .map((x) => ({
            id: x.id,
            date: x.date,
            medicine: x.medicine || (x.medications && x.medications[0]?.name) || '',
            medications: x.medications || [],
            dosage: x.dosage || (x.medications && x.medications[0]?.dosage) || undefined,
            frequency: (x.medications && x.medications[0]?.frequency) || undefined,
            duration: x.duration || undefined,
            prescribedBy: x.prescribedBy,
            linkedDiagnosisId: x.linkedDiagnosisId,
            instructions: x.instructions || (x.medications && x.medications[0]?.instructions) || '',
            status: x.status
          }));
      }

      if (includeVaccinations) {
        record.vaccinations = (vs || [])
          .filter((x) => matchesDate(x.date || x.administeredDate))
          .map((x) => ({ 
            id: x.id, 
            date: x.date || x.administeredDate,
            items: x.items || [],
            category: x.category,
            name: x.vaccine || x.name || '', 
            manufacturer: x.manufacturer || undefined, 
            lotNumber: x.lotNumber || undefined, 
            expirationDate: x.expirationDate || undefined, 
            route: x.route || x.site || '', 
            injectionSite: x.injectionSite,
            administeredBy: x.staffId,
            reaction: x.reaction || undefined, 
            notes: x.notes || undefined,
            status: x.status,
            cost: x.cost,
            total: x.total
          }));
      }

      // Attach clinic info then build report HTML
      try {
        const doc = await storage.getDoctor();
        if (doc) record.clinic = doc;
      } catch (e) {
        // ignore
      }

      // Build report HTML
      const { buildReportHtml } = require('@/lib/reportBuilder');
      const html = buildReportHtml(record);

      // Open report directly (web: Blob URL in new tab, native: data URL)
      try {
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          const blob = new Blob([html], { type: 'text/html' });
          const blobUrl = URL.createObjectURL(blob);
          window.open(blobUrl, '_blank');
          setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
        } else {
          const url = 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
          await Linking.openURL(url);
        }
      } catch (e) {
        console.error('Failed to open report in browser', e);
        Alert.alert('Open Report', 'Could not open report in browser.');
        // Fallback: store reportHtml for preview if open failed
        setReportHtml(html);
        setShowReportPreview(true);
      }

      setDebugRecord(record);
      setShowPrintModal(false);
    } catch (error) {
      console.error('Report generation failed', error);
      Alert.alert('Report Error', 'Failed to generate report');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const onPrintFromPreview = async () => {
    if (!reportHtml) return;
    setIsPrinting(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { printClientReport } = require('@/lib/printClientReport');
      await printClientReport({ html: reportHtml }, { mode: 'detailed', share: true });
      setShowReportPreview(false);
      Alert.alert('Success', 'Report printed successfully');
    } catch (error) {
      console.error('Print failed', error);
      Alert.alert('Print Error', 'Failed to print report');
    } finally {
      setIsPrinting(false);
    }
  };

  {
    isEditing && (
      <View style={styles.editActions}>
        <Button onPress={handleSave}>Save Changes</Button>

        <Pressable onPress={handleCancel} style={styles.cancelButton}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Cancel
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  /* ---------------- edit CONTENT ---------------- */
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const renderEditableField = (
    label: string,
    value: string | undefined,
    field: keyof Pet,
    icon: keyof typeof Feather.glyphMap,
    iconBg: string,
    iconColor: string,
    keyboardType: 'default' | 'phone-pad' | 'email-address' = 'default',
  ) => {
    return (
      <View style={{ marginBottom: Spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              backgroundColor: iconBg,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 8,
            }}
          >
            <Feather name={icon} size={14} color={iconColor} />
          </View>

          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {label}
          </ThemedText>
        </View>

        {isEditing ? (
          <ThemedTextInput
            value={value}
            onChangeText={(text) =>
              editedPet && setEditedPet({ ...editedPet, [field]: text })
            }
            keyboardType={keyboardType}
            placeholder={label}
            placeholderTextColor={theme.textSecondary}
            style={{
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: BorderRadius.md,
              paddingHorizontal: Spacing.md,
              paddingVertical: Spacing.sm,
              color: theme.text,
            }}
          />
        ) : (
          <ThemedText type="body">{value || '—'}</ThemedText>
        )}
      </View>
    );
  };

  /* ---------------- TAB CONTENT ---------------- */

  const renderTabContent = () => {
    if (!pet || !editedPet) return null;

    switch (activeTab) {
      case 'diagnosis':
        return (
          <PetDiagnosisTab
            diagnoses={diagnoses}
            openAddDiagnosis={openAddDiagnosis}
            openEditDiagnosis={openEditDiagnosis}
            handlePrintDiagnosis={handlePrintDiagnosis}
            editingDiagnosis={editingDiagnosis}
            diagnosisDate={diagnosisDate}
            setDiagnosisDate={setDiagnosisDate}
            diagnosisTime={diagnosisTime}
            setDiagnosisTime={setDiagnosisTime}
            diagnosisText={diagnosisText}
            setDiagnosisText={setDiagnosisText}
            issueType={issueType}
            setIssueType={setIssueType}
            diagnosedBy={diagnosedBy}
            setDiagnosedBy={setDiagnosedBy}
            diagnosisNotes={diagnosisNotes}
            setDiagnosisNotes={setDiagnosisNotes}
            diagnosisAttachments={diagnosisAttachments}
            handleAddAttachment={handleAddAttachment}
            handleRemoveAttachment={handleRemoveAttachment}
            handleSaveDiagnosis={handleSaveDiagnosis}
            visitType={visitType}
            setVisitType={setVisitType}
            reasonForVisit={reasonForVisit}
            setReasonForVisit={setReasonForVisit}
            subjectiveOwnerReported={subjectiveOwnerReported}
            setSubjectiveOwnerReported={setSubjectiveOwnerReported}
            subjectiveDuration={subjectiveDuration}
            setSubjectiveDuration={setSubjectiveDuration}
            subjectiveBehavior={subjectiveBehavior}
            setSubjectiveBehavior={setSubjectiveBehavior}
            subjectiveAppetite={subjectiveAppetite}
            setSubjectiveAppetite={setSubjectiveAppetite}
            objectiveExamNotes={objectiveExamNotes}
            setObjectiveExamNotes={setObjectiveExamNotes}
            objectiveVitals={objectiveVitals}
            setObjectiveVitals={setObjectiveVitals}
            objectiveObservable={objectiveObservable}
            setObjectiveObservable={setObjectiveObservable}
            vitalsHr={vitalsHr}
            setVitalsHr={setVitalsHr}
            vitalsCrt={vitalsCrt}
            setVitalsCrt={setVitalsCrt}
            vitalsTemp={vitalsTemp}
            setVitalsTemp={setVitalsTemp}
            vitalsMm={vitalsMm}
            setVitalsMm={setVitalsMm}
            vitalsTeeth={vitalsTeeth}
            setVitalsTeeth={setVitalsTeeth}
            vitalsWeight={vitalsWeight}
            setVitalsWeight={setVitalsWeight}
            vitalsRr={vitalsRr}
            setVitalsRr={setVitalsRr}
            vitalsRespiration={vitalsRespiration}
            setVitalsRespiration={setVitalsRespiration}
            differentials={differentials}
            setDifferentials={setDifferentials}
            newDifferential={newDifferential}
            setNewDifferential={setNewDifferential}
            diagnosticCertainty={diagnosticCertainty}
            setDiagnosticCertainty={setDiagnosticCertainty}
            staffList={staffList}
            handleDeleteDiagnosis={handleDeleteDiagnosis}
            pet={pet}
            onUpdateDiagnosis={async (d) => {
              setDiagnoses(diagnoses.map(x => x.id === d.id ? d : x));
            }}
          />
        );

      case 'rx':
        return (
          <PetRxTab petId={pet.id} />
        );

      case 'procedures':
        return <PetProceduresTab petId={pet.id} insets={insets} />;

      case 'overview':
        return (
          <PetInfoTab
            editedPet={editedPet}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            setEditedPet={setEditedPet}
            handleSave={handleSave}
            handleCancel={handleCancel}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        );

      case 'vaccinations':
        return <PetVaccinationsTab petId={pet.id} />;

      case 'appointments':
        return <PetAppointmentsTab petId={pet.id} />;

      case 'billing':
        return <PetBillingTab route={{ params: { petId: pet.id } }} />;

      case 'insurance':
        return <PetInsuranceTab petId={pet.id} />;

      default:
        return null;
    }
  };

  /* ---------------- LOADING ---------------- */

  if (!pet) {
    return (
      <View style={styles.loading}>
        <ThemedText>Loading…</ThemedText>
      </View>
    );
  }

  /* ---------------- TABS ---------------- */

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: 'overview', label: 'Info', icon: 'clipboard' },
    { key: 'diagnosis', label: 'Diagnosis', icon: 'activity' },
    { key: 'rx', label: 'Prescriptions', icon: 'file-plus' },
    { key: 'procedures', label: 'Procedures', icon: 'scissors' },
    { key: 'vaccinations', label: 'Vaccinations', icon: 'check-circle' },
    { key: 'appointments', label: 'Appointments', icon: 'calendar' },
    { key: 'billing', label: 'Billing', icon: 'credit-card' },
    { key: 'insurance', label: 'Insurance', icon: 'file-text' },
  ];

  /* LEFT SIDEBAR - COMPACT PET INFO (VISIBLE ON ALL TABS) */
  const renderLeftSidebar = () => (
    <View
      style={{
        width: isWideScreen ? 260 : '100%',
        paddingRight: isWideScreen ? Spacing.lg : 0,
        marginBottom: isWideScreen ? 0 : Spacing.lg,
      }}
    >
      {/* IMAGE */}
      <View style={styles.heroImageWrap}>
        {pet.photoUrl ? (
          <Image source={{ uri: pet.photoUrl }} style={{ width: '100%', height: 200, borderRadius: BorderRadius.lg }} />
        ) : (
          <View
            style={{
              width: '100%',
              height: 200,
              borderRadius: BorderRadius.lg,
              backgroundColor: theme.primaryLight,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ThemedText type="h2" style={{ color: theme.primary }}>
              {getInitials(pet.name)}
            </ThemedText>
          </View>
        )}
      </View>

      {/* IMAGE EDIT OPTIONS */}
      <Pressable
        onPress={handleChangePhoto}
        style={{
          marginTop: Spacing.sm,
          paddingVertical: Spacing.xs,
          paddingHorizontal: Spacing.sm,
          borderRadius: BorderRadius.sm,
          backgroundColor: theme.backgroundSecondary,
          alignItems: 'center',
        }}
      >
        <ThemedText type="small" style={{ color: theme.primary }}>
          Change Photo
        </ThemedText>
      </Pressable>

      {/* COMPACT FIELDS - SINGLE LINE LABEL + DATA */}
      <View style={{ marginTop: Spacing.lg, gap: Spacing.sm }}>
        {/* Pet Name */}
        <View>
          {isEditing ? (
            <View style={{ marginBottom: Spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  Pet Name *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={editedPet?.name || ''}
                onChangeText={(t) => editedPet && setEditedPet({ ...editedPet, name: t })}
                placeholder="Name"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  paddingHorizontal: Spacing.sm,
                  paddingVertical: Spacing.xs,
                  color: theme.text,
                  fontSize: 13,
                }}
              />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Name:
              </ThemedText>
              <ThemedText type="body">{pet.name || '—'}</ThemedText>
            </View>
          )}
        </View>

        {/* Species */}
        <View>
          {isEditing ? (
            <View style={{ marginBottom: Spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  Species{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={editedPet?.species || ''}
                onChangeText={(t) => editedPet && setEditedPet({ ...editedPet, species: normalizeSpecies(t) })}
                placeholder="Species"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  paddingHorizontal: Spacing.sm,
                  paddingVertical: Spacing.xs,
                  color: theme.text,
                  fontSize: 13,
                }}
              />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Species:
              </ThemedText>
              <ThemedText type="small">{editedPet?.species || '—'}</ThemedText>
            </View>
          )}
        </View>

        {/* Breed */}
        <View>
          {isEditing ? (
            <View style={{ marginBottom: Spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  Breed{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={editedPet?.breed || ''}
                onChangeText={(t) => editedPet && setEditedPet({ ...editedPet, breed: t })}
                placeholder="Breed"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  paddingHorizontal: Spacing.sm,
                  paddingVertical: Spacing.xs,
                  color: theme.text,
                  fontSize: 13,
                }}
              />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Breed:
              </ThemedText>
              <ThemedText type="small">{editedPet?.breed || '—'}</ThemedText>
            </View>
          )}
        </View>

        {/* Age */}
        <View>
          {isEditing ? (
            <View style={{ marginBottom: Spacing.md }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
                Age
              </ThemedText>
              <ThemedTextInput
                value={editedPet?.age || ''}
                onChangeText={(t) => editedPet && setEditedPet({ ...editedPet, age: t })}
                placeholder="Age"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  paddingHorizontal: Spacing.sm,
                  paddingVertical: Spacing.xs,
                  color: theme.text,
                  fontSize: 13,
                }}
              />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Age:
              </ThemedText>
              <ThemedText type="small">{editedPet?.age || '—'}</ThemedText>
            </View>
          )}
        </View>

        {/* Weight */}
        <View>
          {isEditing ? (
            <View style={{ marginBottom: Spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  Weight{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <View style={{ flexDirection: 'row', gap: Spacing.xs }}>
                <ThemedTextInput
                  value={editedPet?.weight ? String(editedPet.weight) : ''}
                  onChangeText={(t) => {
                    if (!editedPet) return;
                    const parsed = Number(t);
                    setEditedPet({ ...editedPet, weight: Number.isFinite(parsed) ? parsed : undefined });
                  }}
                  placeholder="100"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="decimal-pad"
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    paddingHorizontal: Spacing.sm,
                    paddingVertical: Spacing.xs,
                    color: theme.text,
                    fontSize: 13,
                    flex: 1,
                  }}
                />
                <ThemedTextInput
                  value={editedPet?.weightUnit || 'kg'}
                  onChangeText={(t) => editedPet && setEditedPet({ ...editedPet, weightUnit: t as any })}
                  placeholder="kg"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    paddingHorizontal: Spacing.sm,
                    paddingVertical: Spacing.xs,
                    color: theme.text,
                    fontSize: 13,
                    width: 50,
                  }}
                />
              </View>
            </View>
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Weight:
              </ThemedText>
              <ThemedText type="small">
                {editedPet?.weight ? `${editedPet.weight} ${editedPet.weightUnit || 'kg'}` : '—'}
              </ThemedText>
            </View>
          )}
        </View>



        {/* Color / Markings */}
        <View>
          {isEditing ? (
            <View style={{ marginBottom: Spacing.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  Color{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={editedPet?.color || ''}
                onChangeText={(t) => editedPet && setEditedPet({ ...editedPet, color: t })}
                placeholder="Color"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  paddingHorizontal: Spacing.sm,
                  paddingVertical: Spacing.xs,
                  color: theme.text,
                  fontSize: 13,
                }}
              />
            </View>
          ) : (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Color:
              </ThemedText>
              <ThemedText type="small" style={{ flex: 1, textAlign: 'right' }}>
                {editedPet?.color || '—'}
              </ThemedText>
            </View>
          )}
        </View>



        {/* MEDICAL FLAGS */}
        {!isEditing && (
          <View style={{ marginTop: Spacing.lg, gap: Spacing.sm }}>
            {/* Allergies */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Allergies:
              </ThemedText>
              <ThemedText type="small" style={{ 
                flex: 1, 
                textAlign: 'right',
                color: (Array.isArray(editedPet?.allergies) && editedPet.allergies[0]) || editedPet?.allergies ? '#c00' : theme.text,
                fontWeight: (Array.isArray(editedPet?.allergies) && editedPet.allergies[0]) || editedPet?.allergies ? '600' : 'normal'
              }}>
                {Array.isArray(editedPet?.allergies) ? (editedPet.allergies[0] || '—') : (editedPet?.allergies || '—')}
              </ThemedText>
            </View>

            {/* Chronic Conditions */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Chronic:
              </ThemedText>
              <ThemedText type="small" style={{ 
                flex: 1, 
                textAlign: 'right',
                color: (Array.isArray(editedPet?.chronicConditions) && editedPet.chronicConditions[0]) || editedPet?.chronicConditions ? '#c00' : theme.text,
                fontWeight: (Array.isArray(editedPet?.chronicConditions) && editedPet.chronicConditions[0]) || editedPet?.chronicConditions ? '600' : 'normal'
              }}>
                {Array.isArray(editedPet?.chronicConditions) ? (editedPet.chronicConditions[0] || '—') : (editedPet?.chronicConditions || '—')}
              </ThemedText>
            </View>

            {/* Behavioral Warnings */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Behavioral:
              </ThemedText>
              <ThemedText type="small" style={{ 
                flex: 1, 
                textAlign: 'right',
                color: (Array.isArray(editedPet?.behavioralWarnings) && editedPet.behavioralWarnings[0]) || editedPet?.behavioralWarnings ? '#c00' : theme.text,
                fontWeight: (Array.isArray(editedPet?.behavioralWarnings) && editedPet.behavioralWarnings[0]) || editedPet?.behavioralWarnings ? '600' : 'normal'
              }}>
                {Array.isArray(editedPet?.behavioralWarnings) ? (editedPet.behavioralWarnings[0] || '—') : (editedPet?.behavioralWarnings || '—')}
              </ThemedText>
            </View>
          </View>
        )}

        {/* Edit Toggle */}
        <Pressable
          onPress={() => setIsEditing(!isEditing)}
          style={{
            marginTop: Spacing.md,
            paddingVertical: Spacing.sm,
            paddingHorizontal: Spacing.md,
            borderRadius: BorderRadius.md,
            backgroundColor: isEditing ? theme.danger : theme.primary,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            gap: Spacing.sm,
          }}
        >
          <Feather name={isEditing ? 'x' : 'edit-2'} size={14} color="#fff" />
          <ThemedText type="small" style={{ color: '#fff', fontWeight: '600' }}>
            {isEditing ? 'Cancel' : 'Edit'}
          </ThemedText>
        </Pressable>

        {isEditing && (
          <Pressable
            onPress={handleSave}
            style={{
              paddingVertical: Spacing.sm,
              paddingHorizontal: Spacing.md,
              borderRadius: BorderRadius.md,
              backgroundColor: theme.success,
              alignItems: 'center',
            }}
          >
            <ThemedText type="small" style={{ color: '#fff', fontWeight: '600' }}>
              Save Changes
            </ThemedText>
          </Pressable>
        )}
      </View>
    </View>
  );

  /* ---------------- UI ---------------- */

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.lg,
        paddingHorizontal: Spacing.lg,
      }}
    >
      {/* MAIN LAYOUT - SIDEBAR + CONTENT */}
      <View style={{ flexDirection: isWideScreen ? 'row' : 'column', gap: Spacing.xl }}>
        {/* LEFT SIDEBAR */}
        {renderLeftSidebar()}

        {/* RIGHT CONTENT AREA */}
        <View style={{ flex: isWideScreen ? 1 : undefined }}>
          {/* PRINT BUTTON + TABS */}
          <View style={{ marginBottom: Spacing.lg }}>
            <View style={{ alignItems: 'flex-end', marginBottom: Spacing.md }}>
              <Pressable
                onPress={openPrintModal}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: BorderRadius.md,
                  backgroundColor: theme.backgroundSecondary,
                }}
              >
                <Feather name="printer" size={16} color={theme.text} />
                <ThemedText type="small" style={{ marginLeft: 8 }}>
                  Report
                </ThemedText>
              </Pressable>
            </View>

            {/* TABS */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {canScrollTabsLeft ? (
                <Pressable
                  onPress={() => scrollTabsBy(-180)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.backgroundSecondary,
                    marginRight: Spacing.xs,
                  }}
                >
                  <Feather name="chevron-left" size={16} color={theme.textSecondary} />
                </Pressable>
              ) : null}

              <View style={{ flex: 1 }} onLayout={(e) => setTabViewportWidth(e.nativeEvent.layout.width)}>
                <ScrollView
                  ref={tabScrollRef}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  onContentSizeChange={(w) => setTabContentWidth(w)}
                  onScroll={(e) => setTabScrollX(e.nativeEvent.contentOffset.x)}
                  scrollEventThrottle={16}
                >
                  <View style={styles.tabs}>
                    {tabs.map((tab) => (
                      <Pressable
                        key={tab.key}
                        onPress={() => {
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          setActiveTab(tab.key);
                        }}
                        style={[
                          styles.tab,
                          activeTab === tab.key && { backgroundColor: theme.primary },
                        ]}
                      >
                        <Feather
                          name={tab.icon}
                          size={14}
                          color={activeTab === tab.key ? '#fff' : theme.textSecondary}
                        />
                        <ThemedText
                          type="small"
                          style={{
                            marginLeft: 6,
                            color: activeTab === tab.key ? '#fff' : theme.textSecondary,
                          }}
                        >
                          {tab.label}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>
              </View>

              {canScrollTabsRight ? (
                <Pressable
                  onPress={() => scrollTabsBy(180)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.backgroundSecondary,
                    marginLeft: Spacing.xs,
                  }}
                >
                  <Feather name="chevron-right" size={16} color={theme.textSecondary} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* CONTENT */}
          <View>{renderTabContent()}</View>
        </View>
      </View>

      {/* PHOTO MENU (WEB ONLY) */}
      {showPhotoMenu && Platform.OS === 'web' && (
        <View
          style={{
            backgroundColor: theme.backgroundDefault,
            borderRadius: BorderRadius.md,
            padding: Spacing.md,
            marginBottom: Spacing.md,
          }}
        >
          <Pressable
            onPress={() => {
              setShowPhotoMenu(false);
              handleChangePhoto();
            }}
            style={{ paddingVertical: Spacing.sm }}
          >
            <ThemedText type="body">Change photo</ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              setShowPhotoMenu(false);
              handleRemovePhoto();
            }}
            style={{ paddingVertical: Spacing.sm }}
          >
            <ThemedText type="body" style={{ color: theme.danger }}>
              Remove photo
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setShowPhotoMenu(false)}
            style={{ paddingVertical: Spacing.sm }}
          >
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              Cancel
            </ThemedText>
          </Pressable>
        </View>
      )}

      

      {/* DELETE CONFIRMATION MODAL */}
      {/* PRINT / EXPORT MODAL - 2 Column with Calendar */}
      <Modal visible={showPrintModal} animationType="slide" transparent={true} onRequestClose={() => setShowPrintModal(false)}>
        <View style={styles.printModalContainer}>
          <View style={[styles.modalInner, { backgroundColor: theme.backgroundRoot, maxWidth: 900 }]}>
            <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>Export Client Report</ThemedText>

            {/* 2-Column Layout */}
            <View style={{ flexDirection: isWideScreen ? 'row' : 'column', gap: Spacing.lg }}>
              
              {/* LEFT COLUMN: Calendar */}
              <View style={{ flex: isWideScreen ? 1 : undefined, minWidth: 300 }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                  Select Dates
                </ThemedText>

                {/* Month/Year Navigation */}
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                  <Pressable
                    onPress={() => {
                      if (calendarMonth === 0) {
                        setCalendarMonth(11);
                        setCalendarYear(calendarYear - 1);
                      } else {
                        setCalendarMonth(calendarMonth - 1);
                      }
                    }}
                    style={{ padding: Spacing.sm }}
                  >
                    <Feather name="chevron-left" size={20} color={theme.text} />
                  </Pressable>

                  <ThemedText type="body" style={{ fontWeight: '600' }}>
                    {new Date(calendarYear, calendarMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </ThemedText>

                  <Pressable
                    onPress={() => {
                      if (calendarMonth === 11) {
                        setCalendarMonth(0);
                        setCalendarYear(calendarYear + 1);
                      } else {
                        setCalendarMonth(calendarMonth + 1);
                      }
                    }}
                    style={{ padding: Spacing.sm }}
                  >
                    <Feather name="chevron-right" size={20} color={theme.text} />
                  </Pressable>
                </View>

                {/* Day Headers */}
                <View style={{ flexDirection: 'row', marginBottom: Spacing.sm }}>
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                    <View key={day} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10, fontWeight: '600' }}>
                        {day}
                      </ThemedText>
                    </View>
                  ))}
                </View>

                {/* Calendar Grid */}
                <View style={{ marginBottom: Spacing.md }}>
                  {(() => {
                    const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
                    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
                    const weeks: (number | null)[][] = [];
                    let currentWeek: (number | null)[] = Array(firstDay).fill(null);

                    for (let day = 1; day <= daysInMonth; day++) {
                      currentWeek.push(day);
                      if (currentWeek.length === 7) {
                        weeks.push(currentWeek);
                        currentWeek = [];
                      }
                    }

                    if (currentWeek.length > 0) {
                      while (currentWeek.length < 7) {
                        currentWeek.push(null);
                      }
                      weeks.push(currentWeek);
                    }

                    return weeks.map((week, weekIdx) => (
                      <View key={`week-${weekIdx}`} style={{ flexDirection: 'row', marginBottom: 4 }}>
                        {week.map((day, dayIdx) => {
                          if (day === null) {
                            return <View key={`empty-${dayIdx}`} style={{ flex: 1, aspectRatio: 1 }} />;
                          }

                          const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                          const isAvailable = availableDates.includes(dateStr);
                          const isSelected = selectedDates.includes(dateStr);

                          return (
                            <Pressable
                              key={`day-${day}`}
                              onPress={() => {
                                if (isAvailable) {
                                  setSelectAllRecords(false);
                                  if (isSelected) {
                                    setSelectedDates(selectedDates.filter((d) => d !== dateStr));
                                  } else {
                                    setSelectedDates([...selectedDates, dateStr]);
                                  }
                                }
                              }}
                              disabled={!isAvailable}
                              style={{
                                flex: 1,
                                aspectRatio: 1,
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: BorderRadius.sm,
                                backgroundColor: isSelected
                                  ? theme.primary
                                  : isAvailable
                                  ? theme.backgroundSecondary
                                  : 'transparent',
                                opacity: isAvailable ? 1 : 0.3,
                                margin: 2,
                              }}
                            >
                              <ThemedText
                                type="small"
                                style={{
                                  color: isSelected ? '#fff' : isAvailable ? theme.text : theme.textSecondary,
                                  fontWeight: isSelected ? '600' : 'normal',
                                  fontSize: 12,
                                }}
                              >
                                {day}
                              </ThemedText>
                            </Pressable>
                          );
                        })}
                      </View>
                    ));
                  })()}
                </View>

                {/* Selection Controls */}
                <View style={{ flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md }}>
                  <Pressable
                    onPress={() => {
                      setSelectAllRecords(true);
                      setSelectedDates([]);
                    }}
                    style={{
                      flex: 1,
                      paddingVertical: Spacing.sm,
                      borderRadius: BorderRadius.md,
                      backgroundColor: selectAllRecords ? theme.primary : theme.backgroundSecondary,
                      alignItems: 'center',
                    }}
                  >
                    <ThemedText type="small" style={{ color: selectAllRecords ? '#fff' : theme.text, fontWeight: '600' }}>
                      All Records
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setSelectedDates([...availableDates]);
                      setSelectAllRecords(false);
                    }}
                    style={{
                      flex: 1,
                      paddingVertical: Spacing.sm,
                      borderRadius: BorderRadius.md,
                      backgroundColor: theme.backgroundSecondary,
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: theme.border,
                    }}
                  >
                    <ThemedText type="small" style={{ color: theme.text }}>
                      Select All
                    </ThemedText>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setSelectedDates([]);
                      setSelectAllRecords(false);
                    }}
                    style={{
                      flex: 1,
                      paddingVertical: Spacing.sm,
                      borderRadius: BorderRadius.md,
                      backgroundColor: theme.backgroundSecondary,
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: theme.border,
                    }}
                  >
                    <ThemedText type="small" style={{ color: theme.text }}>
                      Clear All
                    </ThemedText>
                  </Pressable>
                </View>

                {/* Selected Count */}
                <View style={{ padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: 'center' }}>
                    {selectAllRecords
                      ? 'All records selected'
                      : selectedDates.length === 0
                      ? 'No dates selected'
                      : `${selectedDates.length} date${selectedDates.length !== 1 ? 's' : ''} selected`}
                  </ThemedText>
                </View>
              </View>

              {/* RIGHT COLUMN: Options */}
              <View style={{ flex: isWideScreen ? 1 : undefined, minWidth: 300 }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                  Include Sections
                </ThemedText>

                <View style={styles.optionRow}>
                  <ThemedText type="body">Diagnosis</ThemedText>
                  <Switch value={includeDiagnosis} onValueChange={setIncludeDiagnosis} />
                </View>
                <View style={styles.optionRow}>
                  <ThemedText type="body">Procedures</ThemedText>
                  <Switch value={includeProcedures} onValueChange={setIncludeProcedures} />
                </View>
                <View style={styles.optionRow}>
                  <ThemedText type="body">Prescriptions</ThemedText>
                  <Switch value={includePrescriptions} onValueChange={setIncludePrescriptions} />
                </View>
                <View style={styles.optionRow}>
                  <ThemedText type="body">Vaccinations</ThemedText>
                  <Switch value={includeVaccinations} onValueChange={setIncludeVaccinations} />
                </View>

                {/* Action Buttons */}
                <View style={{ flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xl }}>
                  <Button onPress={() => setShowPrintModal(false)} variant="secondary" style={{ flex: 1 }}>
                    Cancel
                  </Button>

                  <Pressable onPress={onConfirmPrint} style={{ flex: 1, minHeight: 50, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.primary, shadowColor: theme.primary, shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}>
                    {isPrinting ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Generate Report</ThemedText>
                    )}
                  </Pressable>
                </View>
              </View>

            </View>
          </View>
        </View>
      </Modal>

      {/* DEBUG MODAL - Show built record */}
      <Modal visible={showDebugModal} animationType="slide" transparent={true} onRequestClose={() => setShowDebugModal(false)}>
        <View style={styles.printModalContainer}>
          <View style={[styles.modalInner, { backgroundColor: theme.backgroundRoot, borderColor: theme.cardBorder, borderWidth: 1, maxHeight: '95%' }]}>
            <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>Debug: Built Record</ThemedText>
            <ScrollView>
              <ThemedText type="small" style={{ color: theme.text, fontFamily: 'monospace', fontSize: 10 }}>
                {JSON.stringify(debugRecord, null, 2)}
              </ThemedText>
            </ScrollView>
            <Button onPress={() => setShowDebugModal(false)} style={{ marginTop: Spacing.md }}>
              Close
            </Button>
          </View>
        </View>
      </Modal>

      {/* REPORT PREVIEW MODAL */}
      <Modal visible={showReportPreview} animationType="slide" transparent={false} onRequestClose={() => setShowReportPreview(false)}>
        <View style={{ flex: 1, backgroundColor: theme.backgroundRoot, paddingTop: insets.top }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: theme.border }}>
            <ThemedText type="h3">Report Preview</ThemedText>
            <Pressable onPress={() => setShowReportPreview(false)}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
          </View>

          {/* Report Content - Scrollable WebView-like display */}
          {reportHtml ? (
            <ScrollView style={{ flex: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md }} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
              <View style={{ backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: theme.cardBorder, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg, marginTop: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.text, fontFamily: 'monospace', fontSize: 11, lineHeight: 1.6 }}>
                  {reportHtml.replace(/<[^>]*>/g, '')}
                </ThemedText>
              </View>
            </ScrollView>
          ) : (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="large" color={theme.primary} />
              <ThemedText type="body" style={{ marginTop: Spacing.md, color: theme.textSecondary }}>Generating report...</ThemedText>
            </View>
          )}

          {/* Footer - Print Button */}
          <View style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg, paddingBottom: insets.bottom + Spacing.lg, backgroundColor: theme.backgroundRoot, borderTopWidth: 1, borderTopColor: theme.border, flexDirection: 'row', gap: Spacing.md }}>
            <Button onPress={() => setShowReportPreview(false)} variant="secondary" style={{ flex: 1 }}>
              Close
            </Button>
            <Pressable 
              onPress={async () => {
                if (!reportHtml) return;
                try {
                  if (Platform.OS === 'web' && typeof window !== 'undefined') {
                    const blob = new Blob([reportHtml], { type: 'text/html' });
                    const blobUrl = URL.createObjectURL(blob);
                    window.open(blobUrl, '_blank');
                    setTimeout(() => URL.revokeObjectURL(blobUrl), 30_000);
                  } else {
                    const url = 'data:text/html;charset=utf-8,' + encodeURIComponent(reportHtml);
                    await Linking.openURL(url);
                  }
                } catch (e) {
                  console.error('Failed to open report in browser', e);
                  Alert.alert('Open Report', 'Could not open report in browser.');
                }
              }}
              disabled={isPrinting}
              style={{ flex: 1, minHeight: 50, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.primary, opacity: isPrinting ? 0.6 : 1, shadowColor: theme.primary, shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}
            >
              {isPrinting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Feather name="external-link" size={18} color="#fff" />
                  <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Open Report</ThemedText>
                </View>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteConfirm} animationType="fade" transparent={true} onRequestClose={() => setShowDeleteConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: theme.cardBorder, padding: Spacing.lg, width: '100%', maxWidth: 400, shadowColor: '#020617', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.16, shadowRadius: 14, elevation: 6 }}>
            <View style={{ marginBottom: Spacing.lg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.dangerLight, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md }}>
                <Feather name="trash-2" size={24} color={theme.danger} />
              </View>
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Diagnosis?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This diagnosis record will be permanently removed.</ThemedText>
            </View>

            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Button onPress={() => setShowDeleteConfirm(false)} variant="secondary" style={{ flex: 1 }}>
                Cancel
              </Button>
              <Button onPress={performDeleteDiagnosis} variant="danger" style={{ flex: 1 }}>
                Delete
              </Button>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRow: {
    width: '100%',
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  heroRowWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroRowStack: {
    flexDirection: 'column',
  },
  heroLeft: {
    alignItems: 'flex-start',
  },
  heroLeftWide: {
    width: 280,
  },
  heroRight: {
    flex: 1,
  },
  heroRightWide: {
    minWidth: 0,
  },
  heroImageWrap: {
    position: 'relative',
  },
  heroImage: {
    width: 140,
    height: 140,
    borderRadius: BorderRadius.lg,
  },
  heroImageLarge: {
    width: 240,
    height: 240,
  },
  heroCamera: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
    backgroundColor: '#00000010',
  },
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontWeight: '600',
  },
  tabContent: {
    marginTop: Spacing.lg,
  },

  infoCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  editActions: {
    marginTop: Spacing.sm,
  },

  saveButton: {
    marginBottom: Spacing.sm,
  },

  cancelButton: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  printModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: Spacing.lg,
  },
  modalInner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    width: '100%',
    maxHeight: '90%'
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#00000008',
  },
  dateInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: 'transparent',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: '#111827',
    marginBottom: Spacing.sm,
  },
  emptyTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['5xl'],
  },
});
