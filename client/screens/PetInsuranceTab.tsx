import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Image, Platform, Pressable, ScrollView, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';

import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { BorderRadius, Spacing } from '@/constants/theme';
import { storage } from '@/lib/storage';
import { getApiUrl } from '@/lib/query-client';
import { getFileTypeFromBase64, uriToBase64 } from '@/lib/imageUtils';
import { buildBillReportHtml } from '@/lib/reportBuilderBilling';
import { formatCents, formatPercent, toCents, toPctHundredths } from '@/lib/money';
import type { InsuranceAttachment, InsurancePolicy, InsuranceClaim } from '@/types';
import { Feather } from '@expo/vector-icons';

type Props = { petId: string };

const EMPTY_POLICY: Partial<InsurancePolicy> = {
  providerName: '',
  policyNumber: '',
  coverageType: '',
  startDate: '',
  endDate: '',
  claimContactEmail: '',
  notes: '',
  activeStatus: true,
};

export default function PetInsuranceTab({ petId }: Props) {
  const { theme } = useTheme();
  const [policies, setPolicies] = useState<InsurancePolicy[]>([]);
  const [claims, setClaims] = useState<InsuranceClaim[]>([]);
  const [editingPolicy, setEditingPolicy] =
    useState<Partial<InsurancePolicy>>(EMPTY_POLICY);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [documents, setDocuments] = useState<InsuranceAttachment[]>([]);
  // Raw decimal text typed into the money/percent fields. editingPolicy
  // holds INTEGER cents (deductible/annual limit) and INTEGER hundredths
  // (co-pay); the draft is what the user sees while typing.
  const [moneyDrafts, setMoneyDrafts] = useState<Record<string, string>>({});
  const draftMoney = (key: string, cents: number | undefined) =>
    cents === undefined ? (moneyDrafts[key] ?? '') : (moneyDrafts[key] ?? formatCents(cents));
  const commitMoneyDraft = (key: string, text: string, commit: (cents: number | undefined) => void) => {
    setMoneyDrafts((prev) => ({ ...prev, [key]: text }));
    commit(text ? toCents(text) : undefined);
  };
  const draftPercent = (key: string, hundredths: number | undefined) =>
    hundredths === undefined ? (moneyDrafts[key] ?? '') : (moneyDrafts[key] ?? formatPercent(hundredths));
  const commitPercentDraft = (key: string, text: string, commit: (hundredths: number | undefined) => void) => {
    setMoneyDrafts((prev) => ({ ...prev, [key]: text }));
    commit(text ? toPctHundredths(text) : undefined);
  };

  const activePolicy = useMemo(
    () => policies.find((policy) => policy.activeStatus) || null,
    [policies],
  );

  const loadData = useCallback(async () => {
    const [policyRows, claimRows] = await Promise.all([
      storage.getInsurancePolicies(petId),
      storage.getInsuranceClaims(petId),
    ]);
    setPolicies(policyRows || []);
    setClaims(claimRows || []);
    const selectedPolicy =
      (policyRows || []).find((policy) => policy.activeStatus) || policyRows?.[0];

    if (selectedPolicy) {
      setEditingPolicy(selectedPolicy);
      setMoneyDrafts({});
      setEditMode(false);
      if (selectedPolicy.attachments?.length) {
        setDocuments(selectedPolicy.attachments);
      } else if (selectedPolicy.policyDocumentUrl) {
        const fallbackDoc: InsuranceAttachment = {
          id: selectedPolicy.policyDocumentUrl,
          type: 'document',
          name: selectedPolicy.policyDocumentUrl.split('/').pop() || 'Policy Document',
          uri: selectedPolicy.policyDocumentUrl,
        };
        setDocuments([fallbackDoc]);
      } else {
        setDocuments([]);
      }
    } else {
      setEditingPolicy({ ...EMPTY_POLICY, petId, activeStatus: true });
      setEditMode(true);
      setDocuments([]);
    }
  }, [petId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const savePolicy = async () => {
    if (!editingPolicy.providerName?.trim() || !editingPolicy.policyNumber?.trim()) {
      Alert.alert('Missing fields', 'Provider and policy number are required.');
      return;
    }
    try {
      setSaving(true);
      const saved = await storage.saveInsurancePolicy({
        ...editingPolicy,
        petId,
        providerName: editingPolicy.providerName.trim(),
        policyNumber: editingPolicy.policyNumber.trim(),
        attachments: documents.length > 0 ? documents : undefined,
        policyDocumentUrl:
          documents.length > 0
            ? documents[documents.length - 1]?.uri
            : editingPolicy.policyDocumentUrl,
      } as any);
      if (saved) {
        await loadData();
        setEditingPolicy(saved);
        setEditMode(false);
        Alert.alert('Success', 'Insurance policy saved successfully.');
      }
    } catch (error) {
      console.error('Failed to save insurance policy:', error);
      Alert.alert('Error', 'Could not save insurance policy.');
    } finally {
      setSaving(false);
    }
  };

  const uploadDocument = async () => {
    if (!editingPolicy.id) {
      Alert.alert(
        'Save policy first',
        'Please save insurance details before uploading document.',
      );
      return;
    }

    const picked = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
    });

    if (picked.canceled || !picked.assets?.[0]) return;

    try {
      const asset = picked.assets[0];
      const base64 = await uriToBase64(asset.uri);
      const fileType = getFileTypeFromBase64(base64);
      const attachment: InsuranceAttachment = {
        id: Date.now().toString(),
        type: fileType,
        uri: base64,
        name: asset.name || 'attachment',
      };
      setDocuments((prev) => [...prev, attachment]);
    } catch (error) {
      console.error('Failed to upload insurance document:', error);
      Alert.alert('Upload failed', 'Could not process attachment.');
    }
  };

  const openAttachment = async (doc: InsuranceAttachment) => {
    try {
      const url = doc.uri.startsWith('http')
        ? doc.uri
        : doc.uri.startsWith('data:')
          ? doc.uri
          : `${getApiUrl()}${doc.uri}`;
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        try {
          if (url.startsWith('data:')) {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            window.open(blobUrl, '_blank');
            setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
          } else {
            window.open(url, '_blank');
          }
        } catch (error) {
          console.error('Failed to open attachment:', error);
          window.open(url, '_blank');
        }
      } else {
        Alert.alert('Document', `File: ${doc.name}`);
      }
    } catch (error) {
      console.error('Failed to open document:', error);
      Alert.alert('Error', 'Unable to open this document.');
    }
  };

  const deleteDocument = async (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  const printPolicy = async () => {
    const policy = editingPolicy.id ? editingPolicy : activePolicy;
    if (!policy) {
      Alert.alert('No policy', 'No insurance policy available to print.');
      return;
    }

    try {
      // Fetch all related data including bills
      const [pet, clinic, bills] = await Promise.all([
        storage.getPet(petId).catch(() => null),
        storage.getDoctor().catch(() => null),
        storage.getBills(petId).catch(() => []),
      ]);

      // If there are bills, print the first bill with insurance info added
      if (bills && bills.length > 0) {
        const billToPrint = bills[0];
        const html = buildBillReportHtml(
          {
            patient: pet || {},
            clinic: clinic || {},
            bill: {
              ...billToPrint,
              insuranceProvider: policy.providerName,
              insurancePolicyNumber: policy.policyNumber,
            },
          },
          'invoice',
        );
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
        return;
      }

      // Fallback: create a simple report if no bills exist
      let html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8" />
          <title>Insurance Policy Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
            .header { text-align: center; border-bottom: 2px solid #007AFF; padding-bottom: 16px; margin-bottom: 20px; }
            .header h1 { margin: 0; color: #007AFF; }
            .section { margin: 20px 0; }
            .section h2 { border-bottom: 1px solid #ddd; padding-bottom: 8px; color: #333; }
            table { width: 100%; border-collapse: collapse; }
            table td { padding: 8px; border-bottom: 1px solid #eee; }
            table td:first-child { font-weight: bold; width: 30%; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Insurance Policy Report</h1>
            <p>Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div class="section">
            <h2>Pet Information</h2>
            <table>
              <tr><td>Pet Name:</td><td>${pet?.name || 'N/A'}</td></tr>
              <tr><td>Species:</td><td>${pet?.species || 'N/A'}</td></tr>
            </table>
          </div>

          <div class="section">
            <h2>Insurance Details</h2>
            <table>
              <tr><td>Provider:</td><td>${policy.providerName || 'N/A'}</td></tr>
              <tr><td>Policy Number:</td><td>${policy.policyNumber || 'N/A'}</td></tr>
              <tr><td>Coverage Type:</td><td>${policy.coverageType || 'N/A'}</td></tr>
              <tr><td>Start Date:</td><td>${policy.startDate || 'N/A'}</td></tr>
              <tr><td>End Date:</td><td>${policy.endDate || 'N/A'}</td></tr>
              <tr><td>Claim Contact:</td><td>${policy.claimContactEmail || 'N/A'}</td></tr>
              <tr><td>Deductible:</td><td>£ ${policy.deductibleAmount !== undefined ? formatCents(policy.deductibleAmount) : 'N/A'}</td></tr>
              <tr><td>Annual Limit:</td><td>£ ${policy.annualLimit !== undefined ? formatCents(policy.annualLimit) : 'N/A'}</td></tr>
            </table>
          </div>

          <div class="section">
            <h2>Policy Notes</h2>
            <p>${(policy.notes || 'No notes recorded').replace(/\n/g, '<br>')}</p>
          </div>
        </body>
        </html>
      `;

      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (error) {
      console.error('Print failed:', error);
      Alert.alert('Print Error', 'Could not print insurance policy report.');
    }
  };

  return (
    <ScrollView style={{ marginTop: Spacing.lg, paddingHorizontal: Spacing.md }}>
      {!activePolicy ? (
        <View
          style={{
            borderRadius: BorderRadius.md,
            backgroundColor: theme.backgroundSecondary,
            padding: Spacing.md,
            marginBottom: Spacing.md,
          }}
        >
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            No insurance policy recorded for this pet.
          </ThemedText>
        </View>
      ) : null}

      <View style={{ gap: Spacing.sm }}>
        <ThemedText type="h4">Insurance</ThemedText>

        <ThemedTextInput
          placeholder="Insurance Provider"
          value={editingPolicy.providerName || ''}
          onChangeText={(text) =>
            setEditingPolicy((prev) => ({ ...prev, providerName: text }))
          }
          editable={editMode}
        />
        <ThemedTextInput
          placeholder="Policy Number"
          value={editingPolicy.policyNumber || ''}
          onChangeText={(text) =>
            setEditingPolicy((prev) => ({ ...prev, policyNumber: text }))
          }
          editable={editMode}
        />
        <ThemedTextInput
          placeholder="Coverage Type (Lifetime / Annual / Accident Only)"
          value={editingPolicy.coverageType || ''}
          onChangeText={(text) =>
            setEditingPolicy((prev) => ({ ...prev, coverageType: text }))
          }
          editable={editMode}
        />
        <ThemedTextInput
          placeholder="Policy Start Date (YYYY-MM-DD)"
          value={editingPolicy.startDate || ''}
          onChangeText={(text) =>
            setEditingPolicy((prev) => ({ ...prev, startDate: text }))
          }
          editable={editMode}
        />
        <ThemedTextInput
          placeholder="Policy End Date (YYYY-MM-DD)"
          value={editingPolicy.endDate || ''}
          onChangeText={(text) =>
            setEditingPolicy((prev) => ({ ...prev, endDate: text }))
          }
          editable={editMode}
        />
        <ThemedTextInput
          placeholder="Claim Contact Email"
          value={editingPolicy.claimContactEmail || ''}
          onChangeText={(text) =>
            setEditingPolicy((prev) => ({ ...prev, claimContactEmail: text }))
          }
          editable={editMode}
        />
        <ThemedTextInput
          placeholder="Deductible Amount (£)"
          value={draftMoney('deductible', editingPolicy.deductibleAmount)}
          onChangeText={(text) =>
            commitMoneyDraft('deductible', text, (deductibleAmount) =>
              setEditingPolicy((prev) => ({ ...prev, deductibleAmount })),
            )
          }
          editable={editMode}
          keyboardType="decimal-pad"
        />
        <ThemedTextInput
          placeholder="Annual Limit (£)"
          value={draftMoney('annual-limit', editingPolicy.annualLimit)}
          onChangeText={(text) =>
            commitMoneyDraft('annual-limit', text, (annualLimit) =>
              setEditingPolicy((prev) => ({ ...prev, annualLimit })),
            )
          }
          editable={editMode}
          keyboardType="decimal-pad"
        />
        <ThemedTextInput
          placeholder="Co-pay Percentage (%)"
          value={draftPercent('copay', editingPolicy.coPayPercentage)}
          onChangeText={(text) =>
            commitPercentDraft('copay', text, (coPayPercentage) =>
              setEditingPolicy((prev) => ({ ...prev, coPayPercentage })),
            )
          }
          editable={editMode}
          keyboardType="decimal-pad"
        />
        <ThemedTextInput
          placeholder="Policy Notes"
          multiline
          value={editingPolicy.notes || ''}
          onChangeText={(text) => setEditingPolicy((prev) => ({ ...prev, notes: text }))}
          style={{ minHeight: 96, textAlignVertical: 'top' }}
          editable={editMode}
        />

        {/* Edit/Save Button Toggle */}
        <Button
          onPress={editMode ? savePolicy : () => setEditMode(true)}
          disabled={saving}
        >
          {saving
            ? 'Saving...'
            : editMode
              ? 'Save Insurance Details'
              : 'Edit Insurance Details'}
        </Button>

        {/* Documents Section */}
        <View style={{ marginTop: Spacing.lg }}>
          <ThemedText
            type="small"
            style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}
          >
            Attachments
          </ThemedText>

          <Button onPress={uploadDocument} style={{ marginBottom: Spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Feather
                name="paperclip"
                size={16}
                color={theme.buttonText}
                style={{ marginRight: 6 }}
              />
              <ThemedText type="body" style={{ color: theme.buttonText }}>
                Add Attachment
              </ThemedText>
            </View>
          </Button>

          {documents.length === 0 ? (
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              No attachments uploaded yet.
            </ThemedText>
          ) : (
            <View style={{ marginBottom: Spacing.md }}>
              {documents.map((doc) => (
                <View
                  key={doc.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: Spacing.sm,
                    backgroundColor: theme.backgroundSecondary,
                    borderRadius: BorderRadius.sm,
                    marginTop: Spacing.xs,
                  }}
                >
                  <Pressable
                    onPress={() => void openAttachment(doc)}
                    style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
                  >
                    {doc.type === 'image' && doc.uri ? (
                      <Image
                        source={{ uri: doc.uri }}
                        style={{
                          width: 150,
                          height: 150,
                          borderRadius: 6,
                          marginRight: Spacing.xs,
                        }}
                      />
                    ) : (
                      <Feather
                        name="file"
                        size={16}
                        color={theme.textSecondary}
                        style={{ marginRight: Spacing.xs }}
                      />
                    )}
                    <ThemedText
                      type="small"
                      style={{ color: theme.text, flex: 1 }}
                      numberOfLines={1}
                    >
                      {doc.name}
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    onPress={() => void deleteDocument(doc.id)}
                    style={{ marginLeft: Spacing.sm }}
                  >
                    <Feather name="x" size={16} color={theme.danger} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={{ flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' }}>
          <Pressable
            onPress={printPolicy}
            style={{
              backgroundColor: theme.backgroundSecondary,
              borderRadius: BorderRadius.md,
              paddingHorizontal: Spacing.md,
              paddingVertical: Spacing.sm,
            }}
          >
            <ThemedText type="small">Print Policy</ThemedText>
          </Pressable>
        </View>
      </View>

      <View style={{ marginTop: Spacing.xl }}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.sm }}>
          Claim History
        </ThemedText>
        {claims.length === 0 ? (
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            No insurance claims submitted yet.
          </ThemedText>
        ) : (
          claims.map((claim) => (
            <View
              key={claim.id}
              style={{
                backgroundColor: theme.backgroundDefault,
                borderRadius: BorderRadius.md,
                borderWidth: 1,
                borderColor: theme.border,
                padding: Spacing.md,
                marginBottom: Spacing.sm,
              }}
            >
              <ThemedText type="body" style={{ fontWeight: '600' }}>
                Claim #{claim.id.slice(0, 8)}
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary, marginTop: 2 }}
              >
                Status: {claim.claimStatus || 'Draft'}
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary, marginTop: 2 }}
              >
                Amount: {formatCents(claim.claimAmount || 0)}
              </ThemedText>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
