import React from 'react';
import { View, ScrollView, Modal, Pressable, TextInput, Platform, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { ViewRecordModal } from '@/components/ViewRecordModal';
import { createDiagnosisContent } from '@/lib/professionalPrintTemplate';
import { storage } from '@/lib/storage';
import type { Diagnosis, DiagnosisAttachment } from '@/types';
import { useState } from 'react';

type Props = {
  diagnoses: Diagnosis[];
  openAddDiagnosis: () => void;
  openEditDiagnosis: (d: Diagnosis) => void;
  handlePrintDiagnosis: (d: Diagnosis) => void;
  handleDeleteDiagnosis: (id: string) => void;
  showDiagnosisModal: boolean;
  closeDiagnosisModal: () => void;
  editingDiagnosis: Diagnosis | null;
  diagnosisDate: string;
  setDiagnosisDate: (s: string) => void;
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
  differentials: string[];
  setDifferentials: (d: string[]) => void;
  diagnosticCertainty: 'low' | 'medium' | 'high' | string;
  setDiagnosticCertainty: (s: 'low' | 'medium' | 'high' | string) => void;
  staffList: string[];
  insets: { bottom: number };
  pet?: any;
  onUpdateDiagnosis?: (d: Diagnosis) => Promise<void>;
};

export default function PetDiagnosisTab(props: Props) {
  const { theme } = useTheme();
  const [viewDiagnosis, setViewDiagnosis] = useState<Diagnosis | null>(null);
  const {
    diagnoses,
    openAddDiagnosis,
    openEditDiagnosis,
    handlePrintDiagnosis,
    handleDeleteDiagnosis,
    showDiagnosisModal,
    closeDiagnosisModal,
    editingDiagnosis,
    diagnosisDate,
    setDiagnosisDate,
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
    differentials,
    setDifferentials,
    diagnosticCertainty,
    setDiagnosticCertainty,
    staffList,
    insets,
    pet,
    onUpdateDiagnosis,
  } = props;

  return (
    <View style={{ marginTop: Spacing.lg }}>
      <Button onPress={openAddDiagnosis} style={{ marginBottom: Spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Feather name="plus" size={16} color={theme.buttonText} style={{ marginRight: 6 }} />
          <ThemedText type="body" style={{ color: theme.buttonText }}>
            Add Diagnosis
          </ThemedText>
        </View>
      </Button>

      {diagnoses.length === 0 ? (
        <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing['5xl'] }}>
          <Feather name="activity" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            No diagnosis records yet
          </ThemedText>
        </View>
      ) : (
        diagnoses.map((diagnosis) => (
          <View key={diagnosis.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <ThemedText type="body" style={{ fontWeight: '600', marginRight: Spacing.sm }}>
                    {diagnosis.diagnosis}
                  </ThemedText>
                  <View style={{ paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.xs, backgroundColor: diagnosis.issueType === 'Acute' ? theme.dangerLight : diagnosis.issueType === 'Chronic' ? theme.warningLight : theme.primaryLight }}>
                    <ThemedText type="small" style={{ color: diagnosis.issueType === 'Acute' ? theme.danger : diagnosis.issueType === 'Chronic' ? theme.warning : theme.primary, fontWeight: '600' }}>
                      {diagnosis.issueType}
                    </ThemedText>
                  </View>
                </View>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {new Date(diagnosis.date).toLocaleDateString()} • Diagnosed by: {diagnosis.diagnosedBy}
                </ThemedText>
              </View>
            </View>

            {diagnosis.notes && (
              <View style={{ marginTop: Spacing.sm, padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>{diagnosis.notes}</ThemedText>
              </View>
            )}

            {diagnosis.attachments && diagnosis.attachments.length > 0 && (
              <View style={{ marginTop: Spacing.sm }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Attachments:</ThemedText>
                {diagnosis.attachments.map((attachment) => (
                  <View key={attachment.id} style={{ flexDirection: 'row', alignItems: 'center', padding: Spacing.xs, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.xs, marginTop: Spacing.xs }}>
                    <Feather name={attachment.type === 'image' ? 'image' : 'file'} size={14} color={theme.textSecondary} style={{ marginRight: Spacing.xs }} />
                    <ThemedText type="small" style={{ color: theme.textSecondary, flex: 1 }}>{attachment.name}</ThemedText>
                  </View>
                ))}
              </View>
            )}

            <View style={{ flexDirection: 'row', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border }}>
              <Pressable onPress={() => setViewDiagnosis(diagnosis)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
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
          </View>
        ))
      )}

      <Modal visible={showDiagnosisModal} animationType="slide" transparent={true} onRequestClose={closeDiagnosisModal}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={closeDiagnosisModal} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '90%', paddingBottom: insets.bottom }}>
            <ScrollView style={{ maxHeight: '90%' }} contentContainerStyle={{ padding: Spacing.lg }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg }}>
                <ThemedText type="h3">{editingDiagnosis ? 'Edit Diagnosis' : 'Add Diagnosis'}</ThemedText>
                <Pressable onPress={closeDiagnosisModal}><Feather name="x" size={24} color={theme.text} /></Pressable>
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Diagnosis Date *</ThemedText>
                <TextInput value={diagnosisDate} onChangeText={setDiagnosisDate} placeholder="YYYY-MM-DD" placeholderTextColor={theme.textSecondary} {...(Platform.OS === 'web' && { type: 'date' })} style={{ borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundDefault, color: theme.text, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }} />
              </View>

              {/* Visit Context */}
              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Visit Type</ThemedText>
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  {(['Consult','Follow-up','Emergency','Telemedicine','Other'] as const).map((vt) => (
                    <Pressable key={vt} onPress={() => setVisitType(vt)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: visitType === vt ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                      <ThemedText type="small" style={{ color: visitType === vt ? theme.buttonText : theme.text }}>{vt}</ThemedText>
                    </Pressable>
                  ))}
                </View>
                <TextInput value={reasonForVisit} onChangeText={setReasonForVisit} placeholder="Reason for visit / chief complaint" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginTop: Spacing.sm }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Diagnosed By *</ThemedText>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.sm }}>
                    {staffList.map((s) => (
                      <Pressable key={s} onPress={() => setDiagnosedBy(s)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, marginRight: Spacing.sm, backgroundColor: diagnosedBy === s ? theme.primary : theme.backgroundSecondary }}>
                        <ThemedText type="small" style={{ color: diagnosedBy === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                      </Pressable>
                    ))}
                  </ScrollView>
                  {diagnosedBy && <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {diagnosedBy}</ThemedText>}
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Issue Type *</ThemedText>
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  {(['Acute', 'Chronic', 'Follow-up'] as const).map((type) => (
                    <Pressable key={type} onPress={() => setIssueType(type)} style={{ flex: 1, padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: issueType === type ? theme.primary : theme.backgroundSecondary, alignItems: 'center' }}>
                      <ThemedText type="small" style={{ color: issueType === type ? theme.buttonText : theme.text, fontWeight: issueType === type ? '600' : '400' }}>{type}</ThemedText>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Subjective Findings */}
              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Subjective (Owner-reported)</ThemedText>
                <TextInput value={subjectiveOwnerReported} onChangeText={setSubjectiveOwnerReported} placeholder="Owner reported symptoms" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 60 }} />
                <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
                  <TextInput value={subjectiveDuration} onChangeText={setSubjectiveDuration} placeholder="Duration" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, flex: 1 }} />
                  <TextInput value={subjectiveBehavior} onChangeText={setSubjectiveBehavior} placeholder="Behavioral changes" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, flex: 1 }} />
                </View>
                <TextInput value={subjectiveAppetite} onChangeText={setSubjectiveAppetite} placeholder="Appetite / activity notes" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginTop: Spacing.sm }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Diagnosis *</ThemedText>
                <TextInput value={diagnosisText} onChangeText={setDiagnosisText} placeholder="Enter diagnosis" placeholderTextColor={theme.textSecondary} multiline style={{ height: 100, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundDefault, color: theme.text, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Notes (optional)</ThemedText>
                <TextInput value={diagnosisNotes} onChangeText={setDiagnosisNotes} placeholder="Additional notes" placeholderTextColor={theme.textSecondary} multiline style={{ height: 80, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundDefault, color: theme.text, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }} />
              </View>

              {/* Objective Findings */}
              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Objective (Exam & Vitals)</ThemedText>
                <TextInput value={objectiveExamNotes} onChangeText={setObjectiveExamNotes} placeholder="Physical exam notes" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 60 }} />
                <TextInput value={objectiveVitals} onChangeText={setObjectiveVitals} placeholder="Vitals / observations" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginTop: Spacing.sm }} />
                <TextInput value={objectiveObservable} onChangeText={setObjectiveObservable} placeholder="Observable clinical signs" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginTop: Spacing.sm }} />
              </View>

              {/* Differential diagnoses */}
              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Differential Diagnoses</ThemedText>
                {differentials.map((d, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.backgroundSecondary, padding: Spacing.sm, borderRadius: BorderRadius.sm, marginTop: Spacing.xs }}>
                    <ThemedText type="small" style={{ flex: 1 }}>{d}</ThemedText>
                    <Pressable onPress={() => setDifferentials(differentials.filter((_, idx) => idx !== i))} style={{ marginLeft: Spacing.sm }}>
                      <Feather name="x" size={14} color={theme.danger} />
                    </Pressable>
                  </View>
                ))}
                <View style={{ flexDirection: 'row', marginTop: Spacing.sm }}>
                  <TextInput placeholder="Add differential" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, flex: 1 }} onSubmitEditing={(e) => { const text = (e.nativeEvent.text || '').trim(); if (text) setDifferentials([...differentials, text]); }} />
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
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      <Feather name={attachment.type === 'image' ? 'image' : 'file'} size={16} color={theme.textSecondary} style={{ marginRight: Spacing.xs }} />
                      <ThemedText type="small" style={{ color: theme.text, flex: 1 }} numberOfLines={1}>{attachment.name}</ThemedText>
                    </View>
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
          </View>
        </View>
      </Modal>

      {/* VIEW DIAGNOSIS - USING PROFESSIONAL MODAL */}
      {viewDiagnosis && (
      <ViewRecordModal
        visible={!!viewDiagnosis}
        title="Diagnosis Details"
        recordType="diagnosis"
        record={viewDiagnosis || {}}
        petDetails={{
          name: pet?.name || '—',
          age: pet?.age || '—',
          breed: pet?.breed || '—',
          type: pet?.type || '—',
        }}
        ownerDetails={{
          name: pet?.owner || '—',
          contact: pet?.contact || '—',
        }}
        doctorName={viewDiagnosis?.diagnosedBy || diagnosedBy || staffList[0] || 'Veterinarian'}
        editableFields={[
          { label: 'Diagnosis Date', key: 'date', type: 'date' },
          { label: 'Diagnosis', key: 'diagnosis', type: 'textarea' },
          { label: 'Issue Type', key: 'issueType' },
          { label: 'Diagnosed By', key: 'diagnosedBy' },
          { label: 'Visit Type', key: 'visitType' },
          { label: 'Reason for Visit', key: 'reasonForVisit', type: 'textarea' },
          { label: 'Subjective Findings', key: 'subjectiveFindings', type: 'textarea' },
          { label: 'Objective Findings', key: 'objectiveFindings', type: 'textarea' },
          { label: 'Differentials', key: 'differentials', type: 'textarea' },
          { label: 'Notes', key: 'notes', type: 'textarea' },
        ]}
        printContentGenerator={createDiagnosisContent}
        onClose={() => setViewDiagnosis(null)}
        onUpdate={async (updatedRecord) => {
          try {
            await storage.updateDiagnosis(updatedRecord.id, updatedRecord);
            Alert.alert('Success', 'Diagnosis updated successfully');
            setViewDiagnosis(null);
            if (onUpdateDiagnosis) {
              await onUpdateDiagnosis(updatedRecord);
            }
          } catch (error) {
            Alert.alert('Error', 'Failed to update diagnosis');
            console.error(error);
          }
        }}
      />
      )}
    </View>
  );
}
