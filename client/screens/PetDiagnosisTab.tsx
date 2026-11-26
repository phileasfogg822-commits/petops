import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Platform, useWindowDimensions, Image } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { TimeInput12Hour } from '@/components/TimeInput12Hour';
import { DateInput } from '@/components/DateInput';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { format24To12 } from '@/lib/timeFormat';
import type { Diagnosis, DiagnosisAttachment } from '@/types';

type Props = {
  diagnoses: Diagnosis[];
  openAddDiagnosis: () => void;
  openEditDiagnosis: (d: Diagnosis) => void;
  handlePrintDiagnosis: (d: Diagnosis) => void;
  handleDeleteDiagnosis: (id: string) => void;
  editingDiagnosis: Diagnosis | null;
  diagnosisDate: string;
  setDiagnosisDate: (s: string) => void;
  diagnosisTime: string;
  setDiagnosisTime: (s: string) => void;
  diagnosisText: string;
  setDiagnosisText: (s: string) => void;
  issueType: 'Acute' | 'Chronic' | 'Follow-up';
  setIssueType: (t: 'Acute' | 'Chronic' | 'Follow-up') => void;
  diagnosedBy: string;
  setDiagnosedBy: (s: string) => void;
  diagnosisNotes: string;
  setDiagnosisNotes: (s: string) => void;
  diagnosisAttachments: DiagnosisAttachment[];
  handleAddAttachment: () => void;
  handleRemoveAttachment: (id: string) => void;
  handleSaveDiagnosis: () => void;
  visitType: 'Consult' | 'Follow-up' | 'Emergency' | 'Telemedicine' | 'Other';
  setVisitType: (t: 'Consult' | 'Follow-up' | 'Emergency' | 'Telemedicine' | 'Other') => void;
  reasonForVisit: string;
  setReasonForVisit: (s: string) => void;
  subjectiveOwnerReported: string;
  setSubjectiveOwnerReported: (s: string) => void;
  subjectiveDuration: string;
  setSubjectiveDuration: (s: string) => void;
  subjectiveBehavior: string;
  setSubjectiveBehavior: (s: string) => void;
  subjectiveAppetite: string;
  setSubjectiveAppetite: (s: string) => void;
  objectiveExamNotes: string;
  setObjectiveExamNotes: (s: string) => void;
  objectiveVitals: string;
  setObjectiveVitals: (s: string) => void;
  objectiveObservable: string;
  setObjectiveObservable: (s: string) => void;
  vitalsHr: string;
  setVitalsHr: (s: string) => void;
  vitalsCrt: string;
  setVitalsCrt: (s: string) => void;
  vitalsTemp: string;
  setVitalsTemp: (s: string) => void;
  vitalsMm: string;
  setVitalsMm: (s: string) => void;
  vitalsTeeth: string;
  setVitalsTeeth: (s: string) => void;
  vitalsWeight: string;
  setVitalsWeight: (s: string) => void;
  vitalsRr: string;
  setVitalsRr: (s: string) => void;
  vitalsRespiration: string;
  setVitalsRespiration: (s: string) => void;
  differentials: string[];
  setDifferentials: (d: string[]) => void;
  newDifferential: string;
  setNewDifferential: (s: string) => void;
  diagnosticCertainty: 'low' | 'medium' | 'high' | string;
  setDiagnosticCertainty: (s: 'low' | 'medium' | 'high' | string) => void;
  staffList: string[];
  pet?: any;
  onUpdateDiagnosis?: (d: Diagnosis) => Promise<void>;
};

export default function PetDiagnosisTab(props: Props) {
  const { theme } = useTheme();
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<Diagnosis | null>(null);
  const {
    diagnoses,
    openAddDiagnosis,
    openEditDiagnosis,
    handlePrintDiagnosis,
    handleDeleteDiagnosis,
    editingDiagnosis,
    diagnosisDate,
    setDiagnosisDate,
    diagnosisTime,
    setDiagnosisTime,
    diagnosisText,
    setDiagnosisText,
    issueType,
    setIssueType,
    diagnosedBy,
    setDiagnosedBy,
    diagnosisNotes,
    setDiagnosisNotes,
    diagnosisAttachments,
    handleAddAttachment,
    handleRemoveAttachment,
    handleSaveDiagnosis,
    visitType,
    setVisitType,
    reasonForVisit,
    setReasonForVisit,
    subjectiveOwnerReported,
    setSubjectiveOwnerReported,
    subjectiveDuration,
    setSubjectiveDuration,
    subjectiveBehavior,
    setSubjectiveBehavior,
    subjectiveAppetite,
    setSubjectiveAppetite,
    objectiveExamNotes,
    setObjectiveExamNotes,
    objectiveVitals,
    setObjectiveVitals,
    objectiveObservable,
    setObjectiveObservable,
    vitalsHr,
    setVitalsHr,
    vitalsCrt,
    setVitalsCrt,
    vitalsTemp,
    setVitalsTemp,
    vitalsMm,
    setVitalsMm,
    vitalsTeeth,
    setVitalsTeeth,
    vitalsWeight,
    setVitalsWeight,
    vitalsRr,
    setVitalsRr,
    vitalsRespiration,
    setVitalsRespiration,
    differentials,
    setDifferentials,
    newDifferential,
    setNewDifferential,
    diagnosticCertainty,
    setDiagnosticCertainty,
    staffList,
    pet,
    onUpdateDiagnosis,
  } = props;
  const [staffQuery, setStaffQuery] = useState(diagnosedBy || '');
  const [showVisitTypeOptions, setShowVisitTypeOptions] = useState(false);
  const [showIssueTypeOptions, setShowIssueTypeOptions] = useState(false);
  const [showCertaintyOptions, setShowCertaintyOptions] = useState(false);

  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const columns = width >= 900 ? 3 : width >= 600 ? 2 : 1;
  const itemWidth = `${Math.floor(100 / columns)}%` as const;

  const openAttachment = async (uri?: string) => {
    if (!uri) return;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        // Convert data URI to Blob for proper display
        if (uri.startsWith('data:')) {
          const response = await fetch(uri);
          const blob = await response.blob();
          const blobUrl = URL.createObjectURL(blob);
          window.open(blobUrl, '_blank');
          setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
        } else {
          window.open(uri, '_blank');
        }
      } catch (error) {
        console.error('Failed to open attachment:', error);
        // Fallback to direct URI if blob conversion fails
        window.open(uri, '_blank');
      }
    }
  };

  const vitalsFields = [
    { label: 'HR', value: vitalsHr, onChange: setVitalsHr },
    { label: 'CRT', value: vitalsCrt, onChange: setVitalsCrt },
    { label: 'Temp', value: vitalsTemp, onChange: setVitalsTemp },
    { label: 'MM', value: vitalsMm, onChange: setVitalsMm },
    { label: 'Teeth', value: vitalsTeeth, onChange: setVitalsTeeth },
    { label: 'Weight', value: vitalsWeight, onChange: setVitalsWeight },
    { label: 'RR', value: vitalsRr, onChange: setVitalsRr },
    { label: 'Respiration', value: vitalsRespiration, onChange: setVitalsRespiration },
  ];

  const staffMatches = staffQuery.trim().length >= 2
    ? staffList
        .filter((s) => s.toLowerCase().includes(staffQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  useEffect(() => {
    if (diagnosedBy !== staffQuery) {
      setStaffQuery(diagnosedBy || '');
    }
  }, [diagnosedBy]);

  useEffect(() => {
    if (editingDiagnosis) return;
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    if (!diagnosisDate) {
      setDiagnosisDate(now.toISOString().slice(0, 10));
    }
    if (!diagnosisTime) {
      setDiagnosisTime(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
    }
  }, [editingDiagnosis, diagnosisDate, diagnosisTime, setDiagnosisDate, setDiagnosisTime]);

  return (
    <View style={{ marginTop: Spacing.lg, paddingHorizontal: Spacing.md }}>
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: Spacing.lg, alignItems: 'flex-start' }}>
        {/* LEFT COLUMN - ADD / EDIT FORM */}
        <ScrollView style={{ flex: 1, minWidth: isWide ? 280 : undefined, width: isWide ? undefined : '100%' }} contentContainerStyle={{ paddingBottom: Spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
            <ThemedText type="h3">{editingDiagnosis ? 'Edit Diagnosis' : 'Add Diagnosis'}</ThemedText>
            <Pressable
              onPress={() => {
                openAddDiagnosis();
                setSelectedDiagnosis(null);
              }}
            >
              <ThemedText type="small" style={{ color: theme.primary }}>Clear Form</ThemedText>
            </Pressable>
          </View>

              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Diagnosis Date *{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                <View
                  style={{
                    flexDirection: width >= 720 ? 'row' : 'column',
                    gap: Spacing.sm,
                    alignItems: width >= 720 ? 'center' : 'stretch',
                  }}
                >
                  <DateInput
                    value={diagnosisDate}
                    onChangeText={setDiagnosisDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={theme.textSecondary}
                    style={{
                      width: '100%',
                      maxWidth: width >= 720 ? 220 : undefined,
                      minWidth: width >= 720 ? 180 : undefined,
                      borderWidth: 1,
                      borderRadius: BorderRadius.md,
                      paddingHorizontal: Spacing.md,
                      paddingVertical: Spacing.sm,
                    }}
                  />
                  <View style={{ flex: 1, width: '100%', minWidth: width >= 720 ? 240 : undefined }}>
                    <TimeInput12Hour value={diagnosisTime} onChange={setDiagnosisTime} />
                  </View>
                </View>
              </View>

              {/* Visit Context */}
              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>
                        Visit Type{' '}
                      </ThemedText>
                      <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                      </ThemedText>
                    </View>
                    <Pressable onPress={() => setShowVisitTypeOptions((prev) => !prev)}>
                      <ThemedTextInput
                        value={visitType}
                        editable={false}
                        placeholder="Select"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }}
                      />
                    </Pressable>
                    {showVisitTypeOptions && (
                      <View style={{ marginTop: Spacing.xs, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                        {(['Consult', 'Follow-up', 'Emergency', 'Telemedicine', 'Other'] as const).map((vt) => (
                          <Pressable
                            key={vt}
                            onPress={() => {
                              setVisitType(vt);
                              setShowVisitTypeOptions(false);
                            }}
                            style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                          >
                            <ThemedText type="small" style={{ color: theme.text }}>{vt}</ThemedText>
                          </Pressable>
                        ))}
                      </View>
                    )}
                  </View>

                  <View style={{ flex: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>
                        Reason for Visit{' '}
                      </ThemedText>
                      <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                      </ThemedText>
                    </View>
                    <ThemedTextInput
                      value={reasonForVisit}
                      onChangeText={setReasonForVisit}
                      placeholder="Reason for visit / chief complaint"
                      placeholderTextColor={theme.textSecondary}
                      style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }}
                    />
                  </View>
                </View>
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Diagnosed By *{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                <ThemedTextInput
                  value={staffQuery}
                  onChangeText={(text) => {
                    setStaffQuery(text);
                    setDiagnosedBy(text);
                  }}
                  placeholder="Search staff name"
                  placeholderTextColor={theme.textSecondary}
                  style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }}
                />
                {staffMatches.length > 0 && (
                  <View style={{ marginTop: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                    {staffMatches.map((name) => (
                      <Pressable
                        key={name}
                        onPress={() => {
                          setDiagnosedBy(name);
                          setStaffQuery(name);
                        }}
                        style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                      >
                        <ThemedText type="small" style={{ color: theme.text }}>{name}</ThemedText>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Issue Type *{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                <Pressable onPress={() => setShowIssueTypeOptions((prev) => !prev)}>
                  <ThemedTextInput
                    value={issueType}
                    editable={false}
                    placeholder="Select"
                    placeholderTextColor={theme.textSecondary}
                    style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }}
                  />
                </Pressable>
                {showIssueTypeOptions && (
                  <View style={{ marginTop: Spacing.xs, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                    {(['Acute', 'Chronic', 'Follow-up'] as const).map((type) => (
                      <Pressable
                        key={type}
                        onPress={() => {
                          setIssueType(type);
                          setShowIssueTypeOptions(false);
                        }}
                        style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                      >
                        <ThemedText type="small" style={{ color: theme.text }}>{type}</ThemedText>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Diagnostic Certainty{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                <Pressable onPress={() => setShowCertaintyOptions((prev) => !prev)}>
                  <ThemedTextInput
                    value={String(diagnosticCertainty || '')}
                    editable={false}
                    placeholder="Select"
                    placeholderTextColor={theme.textSecondary}
                    style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, textTransform: 'capitalize' }}
                  />
                </Pressable>
                {showCertaintyOptions && (
                  <View style={{ marginTop: Spacing.xs, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                    {(['low', 'medium', 'high'] as const).map((level) => (
                      <Pressable
                        key={level}
                        onPress={() => {
                          setDiagnosticCertainty(level);
                          setShowCertaintyOptions(false);
                        }}
                        style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                      >
                        <ThemedText type="small" style={{ color: theme.text, textTransform: 'capitalize' }}>{level}</ThemedText>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>

              {/* Subjective Findings */}
              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>History</ThemedText>
                <ThemedTextInput value={subjectiveOwnerReported} onChangeText={setSubjectiveOwnerReported} placeholder="Owner reported symptoms" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, minHeight: 60 }} />
                <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
                  <ThemedTextInput value={subjectiveDuration} onChangeText={setSubjectiveDuration} placeholder="Duration" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, flex: 1 }} />
                  <ThemedTextInput value={subjectiveBehavior} onChangeText={setSubjectiveBehavior} placeholder="Behavioral changes" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, flex: 1 }} />
                </View>
                <ThemedTextInput value={subjectiveAppetite} onChangeText={setSubjectiveAppetite} placeholder="Appetite / activity notes" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, marginTop: Spacing.sm }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Diagnosis *{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                <ThemedTextInput value={diagnosisText} onChangeText={setDiagnosisText} placeholder="Enter diagnosis" placeholderTextColor={theme.textSecondary} multiline style={{ height: 100, borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Notes (optional){' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                <ThemedTextInput value={diagnosisNotes} onChangeText={setDiagnosisNotes} placeholder="Additional notes" placeholderTextColor={theme.textSecondary} multiline style={{ height: 80, borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }} />
              </View>

              {/* Objective Findings */}
              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Objective (Exam & Vitals)</ThemedText>
                <ThemedTextInput value={objectiveExamNotes} onChangeText={setObjectiveExamNotes} placeholder="Physical exam notes" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, minHeight: 60 }} />
                <View style={{ marginTop: Spacing.sm, padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>Vitals / Observations</ThemedText>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -Spacing.xs }}>
                    {vitalsFields.map((field) => (
                      <View key={field.label} style={{ width: itemWidth, minWidth: 140, paddingHorizontal: Spacing.xs, marginBottom: Spacing.sm }}>
                        <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>{field.label}</ThemedText>
                        <ThemedTextInput
                          value={field.value}
                          onChangeText={field.onChange}
                          placeholder={field.label}
                          placeholderTextColor={theme.textSecondary}
                          style={{ borderWidth: 1, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundTertiary, paddingHorizontal: Spacing.md, paddingVertical: 6 }}
                        />
                      </View>
                    ))}
                  </View>
                </View>
                <ThemedTextInput value={objectiveVitals} onChangeText={setObjectiveVitals} placeholder="Additional vitals notes (optional)" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, marginTop: Spacing.sm, minHeight: 60 }} />
                <ThemedTextInput value={objectiveObservable} onChangeText={setObjectiveObservable} placeholder="Observable clinical signs" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, marginTop: Spacing.sm }} />
              </View>

              {/* Differential diagnoses */}
              <View style={{ marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Differential Diagnoses{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                {differentials.map((d, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.backgroundSecondary, padding: Spacing.sm, borderRadius: BorderRadius.sm, marginTop: Spacing.xs }}>
                    <ThemedText type="small" style={{ flex: 1 }}>{d}</ThemedText>
                    <Pressable onPress={() => setDifferentials(differentials.filter((_, idx) => idx !== i))} style={{ marginLeft: Spacing.sm }}>
                      <Feather name="x" size={14} color={theme.danger} />
                    </Pressable>
                  </View>
                ))}
                <View style={{ flexDirection: 'row', marginTop: Spacing.sm }}>
                  <ThemedTextInput
                    value={newDifferential}
                    onChangeText={setNewDifferential}
                    placeholder="Add differential"
                    placeholderTextColor={theme.textSecondary}
                    style={{ borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, flex: 1 }}
                    onSubmitEditing={() => {
                      const text = newDifferential.trim();
                      if (!text) return;
                      setDifferentials([...differentials, text]);
                      setNewDifferential('');
                    }}
                  />
                </View>
              </View>

              <View style={{ marginBottom: Spacing.lg }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Attachments</ThemedText>
                <Button onPress={handleAddAttachment} style={{ marginBottom: Spacing.sm }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Feather name="paperclip" size={16} color={theme.buttonText} style={{ marginRight: 6 }} />
                    <ThemedText type="body" style={{ color: theme.buttonText }}>Add Attachment</ThemedText>
                  </View>
                </Button>

                {diagnosisAttachments.map((attachment) => (
                  <View key={attachment.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm, marginTop: Spacing.xs }}>
                    <Pressable onPress={() => void openAttachment(attachment.uri)} style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      {attachment.type === 'image' && attachment.uri ? (
                        <Image source={{ uri: attachment.uri }} style={{ width: 150, height: 150, borderRadius: 6, marginRight: Spacing.xs }} />
                      ) : (
                        <Feather name="file" size={16} color={theme.textSecondary} style={{ marginRight: Spacing.xs }} />
                      )}
                      <ThemedText type="small" style={{ color: theme.text, flex: 1 }} numberOfLines={1}>{attachment.name}</ThemedText>
                    </Pressable>
                    <Pressable onPress={() => handleRemoveAttachment(attachment.id)} style={{ marginLeft: Spacing.sm }}>
                      <Feather name="x" size={16} color={theme.danger} />
                    </Pressable>
                  </View>
                ))}
              </View>

              <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                <Button onPress={handleSaveDiagnosis} style={{ flex: 1 }}><ThemedText type="body" style={{ color: theme.buttonText }}>{editingDiagnosis ? 'Update' : 'Save'}</ThemedText></Button>
              </View>
        </ScrollView>

        {/* RIGHT COLUMN - HISTORY + DETAILS */}
        <ScrollView style={{ flex: 1, minWidth: isWide ? 280 : undefined, width: isWide ? undefined : '100%' }} contentContainerStyle={{ paddingBottom: Spacing.lg }}>
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="h3">History</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Click a record to view details inline
            </ThemedText>
          </View>

          {diagnoses.length === 0 ? (
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing['4xl'] }}>
              <Feather name="activity" size={40} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                No diagnosis records yet
              </ThemedText>
            </View>
          ) : (
            diagnoses.map((diagnosis) => {
              const isSelected = selectedDiagnosis?.id === diagnosis.id;

              return (
                <Pressable
                  key={diagnosis.id}
                  onPress={() => setSelectedDiagnosis(diagnosis)}
                  style={{
                    borderRadius: BorderRadius.lg,
                    padding: Spacing.lg,
                    marginBottom: Spacing.lg,
                    backgroundColor: theme.backgroundDefault,
                    borderWidth: isSelected ? 1 : 0,
                    borderColor: isSelected ? theme.primary : 'transparent',
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <ThemedText type="body" style={{ fontWeight: '600', marginRight: Spacing.sm, flex: 1 }}>
                          {diagnosis.reasonForVisit || diagnosis.diagnosis}
                        </ThemedText>
                        {diagnosis.visitType && (
                          <View style={{ paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.xs, backgroundColor: theme.backgroundSecondary }}>
                            <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                              {diagnosis.visitType}
                            </ThemedText>
                          </View>
                        )}
                      </View>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>
                        {diagnosis.date ? new Date(diagnosis.date).toLocaleDateString() : '—'}{diagnosis.time ? ` • ${format24To12(diagnosis.time)}` : ''} • Diagnosed by: {diagnosis.diagnosedBy}
                      </ThemedText>
                    </View>
                  </View>

                  {diagnosis.notes && (
                    <View style={{ marginTop: Spacing.sm, padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>{diagnosis.notes}</ThemedText>
                    </View>
                  )}

                  <View style={{ flexDirection: 'row', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border }}>
                    <Pressable onPress={() => setSelectedDiagnosis(diagnosis)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
                      <Feather name="eye" size={14} color={theme.primary} />
                      <ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText>
                    </Pressable>
                    <Pressable onPress={() => openEditDiagnosis(diagnosis)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
                      <Feather name="edit-2" size={14} color={theme.primary} />
                      <ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Edit</ThemedText>
                    </Pressable>
                    <Pressable onPress={() => handleDeleteDiagnosis(diagnosis.id)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Feather name="trash-2" size={14} color={theme.danger} />
                      <ThemedText type="small" style={{ color: theme.danger, marginLeft: 6 }}>Delete</ThemedText>
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          )}

          {selectedDiagnosis && (
            <View style={{ marginTop: Spacing.lg, padding: Spacing.lg, borderRadius: BorderRadius.lg, backgroundColor: theme.backgroundDefault }}>
              <ScrollView style={{ maxHeight: 400 }}>
              <View>
                <ThemedText type="h4" style={{ marginBottom: Spacing.xs }}>{selectedDiagnosis.diagnosis}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
                  {selectedDiagnosis.date ? new Date(selectedDiagnosis.date).toLocaleDateString() : '—'}{selectedDiagnosis.time ? ` • ${format24To12(selectedDiagnosis.time)}` : ''} • Diagnosed by: {selectedDiagnosis.diagnosedBy}
                </ThemedText>

                {!!selectedDiagnosis.reasonForVisit && (
                  <View style={{ marginBottom: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Reason for visit</ThemedText>
                    <ThemedText type="body">{selectedDiagnosis.reasonForVisit}</ThemedText>
                  </View>
                )}

                {(selectedDiagnosis.subjective || selectedDiagnosis.objective) && (
                  <View style={{ marginBottom: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Subjective</ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      {selectedDiagnosis.subjective?.ownerReported ? `Owner: ${selectedDiagnosis.subjective.ownerReported}\n` : ''}
                      {selectedDiagnosis.subjective?.duration ? `Duration: ${selectedDiagnosis.subjective.duration}\n` : ''}
                      {selectedDiagnosis.subjective?.behavioralChanges ? `Behavior: ${selectedDiagnosis.subjective.behavioralChanges}\n` : ''}
                      {selectedDiagnosis.subjective?.appetiteActivity ? `Appetite/Activity: ${selectedDiagnosis.subjective.appetiteActivity}` : ''}
                    </ThemedText>
                  </View>
                )}

                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Objective</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {selectedDiagnosis.objective?.examNotes ? `Exam: ${selectedDiagnosis.objective.examNotes}\n` : ''}
                    {selectedDiagnosis.objective?.vitals ? `Vitals: ${selectedDiagnosis.objective.vitals}\n` : ''}
                    {selectedDiagnosis.objective?.observableSigns ? `Signs: ${selectedDiagnosis.objective.observableSigns}` : ''}
                  </ThemedText>
                </View>

                {!!selectedDiagnosis.notes && (
                  <View style={{ marginBottom: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Notes</ThemedText>
                    <ThemedText type="body">{selectedDiagnosis.notes}</ThemedText>
                  </View>
                )}

                {Array.isArray(selectedDiagnosis.differentials) && selectedDiagnosis.differentials.length > 0 && (
                  <View style={{ marginBottom: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Differentials</ThemedText>
                    <ThemedText type="body">{selectedDiagnosis.differentials.join(', ')}</ThemedText>
                  </View>
                )}

                {Array.isArray(selectedDiagnosis.attachments) && selectedDiagnosis.attachments.length > 0 && (
                  <View>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Attachments</ThemedText>
                    {selectedDiagnosis.attachments.map((attachment) => (
                      <Pressable
                        key={attachment.id}
                        onPress={() => void openAttachment(attachment.uri)}
                        style={{ flexDirection: 'row', alignItems: 'center', padding: Spacing.xs, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.xs, marginTop: Spacing.xs }}
                      >
                        {attachment.type === 'image' && attachment.uri ? (
                          <Image source={{ uri: attachment.uri }} style={{ width: 150, height: 150, borderRadius: 6, marginRight: Spacing.xs }} />
                        ) : (
                          <Feather name="file" size={14} color={theme.textSecondary} style={{ marginRight: Spacing.xs }} />
                        )}
                        <ThemedText type="small" style={{ color: theme.textSecondary, flex: 1 }}>{attachment.name}</ThemedText>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
              </ScrollView>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}
