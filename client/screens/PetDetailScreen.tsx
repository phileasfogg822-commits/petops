import React, { useState, useEffect, useCallback } from 'react';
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
} from 'react-native';
import { Platform } from 'react-native';
import type { Diagnosis, DiagnosisAttachment } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Alert } from 'react-native';
import { uriToBase64, getFileTypeFromBase64 } from '@/lib/imageUtils';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import PetInfoTab from './PetInfoTab';
import PetDiagnosisTab from './PetDiagnosisTab';
import PetProceduresTab from './PetProceduresTab';
import PetAppointmentsTab from './PetAppointmentsTab';
import PetBillingTab from './PetBillingTab';
import PetVaccinationsTab from './PetVaccinationsTab';
import PetRxTab from './PetRxTab';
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
  | 'billing';

/* ---------------- SCREEN ---------------- */

export default function PetDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<any>();

  const { petId } = route.params;

  const [pet, setPet] = useState<Pet | null>(null);
  const [editedPet, setEditedPet] = useState<Pet | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [showDiagnosisModal, setShowDiagnosisModal] = useState(false);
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
  const [debugRecord, setDebugRecord] = useState<any>(null);
  const [showDebugModal, setShowDebugModal] = useState(false);
  const [reportHtml, setReportHtml] = useState<string | null>(null);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [diagnosisDate, setDiagnosisDate] = useState<string>('');
  const [diagnosisTime, setDiagnosisTime] = useState<string>('');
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
  const [vitalsWeight, setVitalsWeight] = useState<string>('');
  const [vitalsRr, setVitalsRr] = useState<string>('');
  const [vitalsRespiration, setVitalsRespiration] = useState<string>('');
  const [differentials, setDifferentials] = useState<string[]>([]);
  const [diagnosticCertainty, setDiagnosticCertainty] = useState<'low' | 'medium' | 'high' | string>('medium');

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
      setActiveTab('overview');
    }, []),
  );

  /* ---------------- ACTIONS ---------------- */

  const handleSave = async () => {
    if (!editedPet) return;
    await storage.updatePet(petId, editedPet);
    try { await (await import('@/lib/sync')).default.enqueueUpdate('pets', petId, editedPet); } catch (e) { console.warn('enqueue pet update failed', e); }
    setPet(editedPet);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedPet(pet);
    setIsEditing(false);
  };

  const updateField = (field: keyof Pet, value: string) => {
    if (!editedPet) return;
    setEditedPet({ ...editedPet, [field]: value });
  };
  const handleChangePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow access to photos to upload an image.');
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
        Alert.alert('Success', 'Photo uploaded and saved to database');
      } catch (error) {
        console.error('Error converting image:', error);
        Alert.alert('Error', 'Failed to process image');
      }
    }
  };

  const handleRemovePhoto = async () => {
    if (!editedPet) return;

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
    setVitalsWeight('');
    setVitalsRr('');
    setVitalsRespiration('');
    setDifferentials([]);
    setDiagnosticCertainty('medium');
  };

  const openAddDiagnosis = () => {
    resetDiagnosisForm();
    setShowDiagnosisModal(true);
  };

  const openEditDiagnosis = (diagnosis: Diagnosis) => {
    const vitalsText = diagnosis.objective?.vitals || '';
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
    setObjectiveVitals(vitalsText);
    setObjectiveObservable(diagnosis.objective?.observableSigns || '');
    setVitalsHr(extractVitalValue([/\bHR\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsCrt(extractVitalValue([/\bCRT\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsTemp(extractVitalValue([/\bTEMP\b\s*[:=]\s*([^,;|\n]+)/i, /\bTemp\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsMm(extractVitalValue([/\bMM\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsWeight(extractVitalValue([/\bWEIGHT\b\s*[:=]\s*([^,;|\n]+)/i, /\bBW\b\s*[:=]\s*([^,;|\n]+)/i, /\bWT\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsRr(extractVitalValue([/\bRR\b\s*[:=]\s*([^,;|\n]+)/i]));
    setVitalsRespiration(extractVitalValue([/\bRespiration\b\s*[:=]\s*([^,;|\n]+)/i, /\bResp\b\s*[:=]\s*([^,;|\n]+)/i]));
    setDifferentials(diagnosis.differentials || []);
    setDiagnosticCertainty((diagnosis.diagnosticCertainty as any) || 'medium');
    setShowDiagnosisModal(true);
  };

  const handleSaveDiagnosis = async () => {
    if (!diagnosisText.trim()) {
      Alert.alert('Required Field', 'Please enter a diagnosis.');
      return;
    }

    if (!diagnosedBy.trim()) {
      Alert.alert('Required Field', 'Please select who diagnosed this.');
      return;
    }

    if (!pet) return;

    const vitalsEntries = [
      ['HR', vitalsHr],
      ['CRT', vitalsCrt],
      ['Temp', vitalsTemp],
      ['MM', vitalsMm],
      ['Weight', vitalsWeight],
      ['RR', vitalsRr],
      ['Respiration', vitalsRespiration],
    ].filter(([, value]) => String(value || '').trim().length > 0);
    const vitalsSummary = vitalsEntries.map(([label, value]) => `${label}: ${String(value).trim()}`).join(', ');
    const vitalsNotes = (objectiveVitals || '').trim();
    const combinedVitals = [vitalsSummary, vitalsNotes].filter(Boolean).join(' | ');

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
        vitals: combinedVitals || undefined,
        observableSigns: objectiveObservable || undefined,
      },
      differentials: differentials.length ? differentials : undefined,
      diagnosticCertainty: diagnosticCertainty || undefined,
    };

    if (vitalsWeight && pet) {
      const updatedPet = { ...pet, weight: vitalsWeight };
      setPet(updatedPet);
      setEditedPet(updatedPet);
      await storage.updatePet(pet.id, { weight: vitalsWeight });
      try { await (await import('@/lib/sync')).default.enqueueUpdate('pets', pet.id, { weight: vitalsWeight }); } catch (e) { console.warn('enqueue pet weight update failed', e); }
    }

    if (editingDiagnosis) {
      await storage.updateDiagnosis(editingDiagnosis.id, diagnosisData);
      try { await (await import('@/lib/sync')).default.enqueueUpdate('diagnoses', editingDiagnosis.id, diagnosisData); } catch (e) { console.warn('enqueue diagnosis update failed', e); }
      setDiagnoses((prev) =>
        prev
          .map((d) => (d.id === editingDiagnosis.id ? diagnosisData : d))
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      );
    } else {
      await storage.addDiagnosis(diagnosisData);
      try { await (await import('@/lib/sync')).default.enqueueCreate('diagnoses', diagnosisData); } catch (e) { console.warn('enqueue diagnosis failed', e); }
      setDiagnoses((prev) =>
        [...prev, diagnosisData].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        ),
      );
    }

    setShowDiagnosisModal(false);
    resetDiagnosisForm();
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

      // Update in storage
      if (pet) {
        const allDiagnoses = await storage.getDiagnoses(pet.id);
        const filteredDiagnoses = allDiagnoses.filter((d) => d.id !== deleteTargetId);
        // Store by rewriting all diagnoses (simulating deletion)
        for (const diagnosis of filteredDiagnoses) {
          await storage.updateDiagnosis(diagnosis.id, diagnosis);
        }
        try { await (await import('@/lib/sync')).default.enqueueDelete('diagnoses', deleteTargetId); } catch (e) { console.warn('enqueue diagnosis delete failed', e); }
      }

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting diagnosis:', error);
      alert('Failed to delete diagnosis. Please try again.');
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
        Alert.alert('Success', `${asset.name || 'File'} uploaded and saved to database`);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick or process document');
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
        const addDate = (d: any) => {
          if (!d || !d.date) return;
          try {
            const dd = new Date(d.date);
            if (!isNaN(dd.getTime())) dates.add(dd.toISOString().split('T')[0]);
          } catch (e) {}
        };

        ds.forEach(addDate);
        ps.forEach(addDate);
        rs.forEach(addDate);
        vs.forEach(addDate);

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
    setIsGeneratingReport(true);
    try {
      const sel = selectedDate;

      const matchesDate = (d?: string) => {
        if (!sel || sel === 'ALL') return true;
        if (!d) return false;
        try {
          return new Date(d).toISOString().split('T')[0] === sel;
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
            showDiagnosisModal={showDiagnosisModal}
            closeDiagnosisModal={() => {
              setShowDiagnosisModal(false);
              resetDiagnosisForm();
            }}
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
            vitalsWeight={vitalsWeight}
            setVitalsWeight={setVitalsWeight}
            vitalsRr={vitalsRr}
            setVitalsRr={setVitalsRr}
            vitalsRespiration={vitalsRespiration}
            setVitalsRespiration={setVitalsRespiration}
            differentials={differentials}
            setDifferentials={setDifferentials}
            diagnosticCertainty={diagnosticCertainty}
            setDiagnosticCertainty={setDiagnosticCertainty}
            staffList={staffList}
            insets={insets}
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
    { key: 'overview', label: 'Info', icon: 'info' },
    { key: 'diagnosis', label: 'Diagnosis', icon: 'activity' },
    { key: 'rx', label: 'Prescriptions', icon: 'file-text' },
    { key: 'procedures', label: 'Procedures', icon: 'tool' },
    { key: 'vaccinations', label: 'Vaccinations', icon: 'shield' },
    { key: 'appointments', label: 'Appointments', icon: 'calendar' },
    { key: 'billing', label: 'Billing', icon: 'credit-card' },
  ];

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
      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ marginRight: Spacing.md }}>
          {pet.photoUrl ? (
            <Image source={{ uri: pet.photoUrl }} style={styles.avatar} />
          ) : (
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: theme.primaryLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
              ]}
            >
              <ThemedText type="h3" style={{ color: theme.primary }}>
                {getInitials(pet.name)}
              </ThemedText>
            </View>
          )}

          {/* CAMERA BUTTON */}
          <Pressable
            onPress={handleEditPhoto}
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: theme.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Feather name="camera" size={14} color="#fff" />
          </Pressable>
        </View>

        <View>
          <ThemedText type="h3">{pet.name}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {pet.breed} • {pet.age}
          </ThemedText>
        </View>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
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

      {/* TABS */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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

      {/* CONTENT */}
      <View style={{ marginTop: Spacing.lg }}>{renderTabContent()}</View>

      {/* DELETE CONFIRMATION MODAL */}
      {/* PRINT / EXPORT MODAL */}
      <Modal visible={showPrintModal} animationType="slide" transparent={true} onRequestClose={() => setShowPrintModal(false)}>
        <View style={styles.printModalContainer}>
          <View style={[styles.modalInner, { backgroundColor: theme.backgroundRoot }]}>
            <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>Export Client Report</ThemedText>

            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: 6 }}>Select a date (only dates with data shown)</ThemedText>
            <View style={{ marginBottom: Spacing.md }}>
              <Pressable
                onPress={() => setShowDateDropdown((s) => !s)}
                style={{ borderWidth: 1, borderColor: theme.border, padding: Spacing.sm, borderRadius: BorderRadius.md }}
              >
                <ThemedText type="body">{selectedDate === 'ALL' ? 'All records' : selectedDate}</ThemedText>
              </Pressable>

              {showDateDropdown && (
                <View style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, marginTop: Spacing.sm, maxHeight: 160, backgroundColor: theme.backgroundDefault }}>
                  <Pressable onPress={() => { setSelectedDate('ALL'); setShowDateDropdown(false); }} style={{ padding: Spacing.sm }}>
                    <ThemedText type="body" style={{ color: selectedDate === 'ALL' ? theme.primary : theme.text }}>All records</ThemedText>
                  </Pressable>
                  {availableDates.length === 0 && (
                    <View style={{ padding: Spacing.sm }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>No dated records available</ThemedText>
                    </View>
                  )}
                  {availableDates.map((d) => (
                    <Pressable key={d} onPress={() => { setSelectedDate(d); setShowDateDropdown(false); }} style={{ padding: Spacing.sm }}>
                      <ThemedText type="body" style={{ color: selectedDate === d ? theme.primary : theme.text }}>{d}</ThemedText>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: 6 }}>Include sections</ThemedText>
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

            <View style={{ flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg }}>
              <Pressable onPress={() => setShowPrintModal(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text }}>Cancel</ThemedText>
              </Pressable>

              <Pressable onPress={onConfirmPrint} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.primary, alignItems: 'center' }}>
                {isPrinting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Generate Report</ThemedText>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* DEBUG MODAL - Show built record */}
      <Modal visible={showDebugModal} animationType="slide" transparent={true} onRequestClose={() => setShowDebugModal(false)}>
        <View style={styles.printModalContainer}>
          <View style={[styles.modalInner, { backgroundColor: theme.backgroundRoot, maxHeight: '95%' }]}>
            <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>Debug: Built Record</ThemedText>
            <ScrollView>
              <ThemedText type="small" style={{ color: theme.text, fontFamily: 'monospace', fontSize: 10 }}>
                {JSON.stringify(debugRecord, null, 2)}
              </ThemedText>
            </ScrollView>
            <Pressable onPress={() => setShowDebugModal(false)} style={{ paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.primary, alignItems: 'center', marginTop: Spacing.md }}>
              <ThemedText type="body" style={{ color: '#fff' }}>Close</ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* REPORT PREVIEW MODAL */}
      <Modal visible={showReportPreview} animationType="slide" transparent={false} onRequestClose={() => setShowReportPreview(false)}>
        <View style={{ flex: 1, backgroundColor: theme.backgroundRoot, paddingTop: insets.top }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1, borderBottomColor: '#00000010' }}>
            <ThemedText type="h3">Report Preview</ThemedText>
            <Pressable onPress={() => setShowReportPreview(false)}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
          </View>

          {/* Report Content - Scrollable WebView-like display */}
          {reportHtml ? (
            <ScrollView style={{ flex: 1, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md }} contentContainerStyle={{ paddingBottom: Spacing.xl }}>
              <View style={{ backgroundColor: '#fff', borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg, marginTop: Spacing.md }}>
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
          <View style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg, paddingBottom: insets.bottom + Spacing.lg, backgroundColor: theme.backgroundRoot, borderTopWidth: 1, borderTopColor: '#00000010', flexDirection: 'row', gap: Spacing.md }}>
            <Pressable 
              onPress={() => setShowReportPreview(false)} 
              style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}
            >
              <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Close</ThemedText>
            </Pressable>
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
              style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.primary, alignItems: 'center', opacity: isPrinting ? 0.6 : 1 }}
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
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84, elevation: 5 }}>
            <View style={{ marginBottom: Spacing.lg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.dangerLight, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md }}>
                <Feather name="trash-2" size={24} color={theme.danger} />
              </View>
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Diagnosis?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This diagnosis record will be permanently removed.</ThemedText>
            </View>

            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteDiagnosis} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.lg,
    marginRight: Spacing.md,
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
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: Spacing.lg,
  },
  modalInner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    width: '100%',
    maxHeight: '85%'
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
