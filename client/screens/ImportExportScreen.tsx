import React, { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { BorderRadius, Spacing } from "@/constants/theme";
import { getApiUrl } from "@/lib/query-client";

/**
 * Import / Export (Phase B Step 3, plan §6) — admin-only screen under
 * the Profile tab (next to Users & Roles). The server enforces
 * admin-only + non-demo on every one of these calls; this screen is
 * the cosmetic mirror. Demo sessions never see it.
 *
 *  A. Full backup — download the SQLite file copy; restore from one.
 *     Restoring replaces the whole database file, so the admin signs
 *     in again afterwards.
 *  B. Full data export — versioned JSON bundle of the whole clinic;
 *     import restores it (upsert-by-id, clinic rewritten to this one).
 *  C. Per-entity CSV — template download + file import per list.
 *     Imports are validate-first, all-or-nothing: a file with any bad
 *     row imports nothing, and every bad row is listed with its row
 *     number and reason. Money in CSVs is decimal text (1250.00);
 *     dates are ISO (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS).
 */
const ENTITIES: Array<{ key: string; label: string; hint: string }> = [
  { key: "staff", label: "Staff", hint: "Import staff before patients — patients reference staff by name." },
  { key: "inventory", label: "Products / Inventory", hint: "Price is decimal text, e.g. 450.00." },
  { key: "patients", label: "Patients (pets)", hint: "assignedStaffId takes a staff name or id." },
  { key: "appointments", label: "Appointments", hint: "patientId takes an id or “petName|ownerPhone”." },
  { key: "prescriptions", label: "Prescriptions", hint: "medications is one JSON cell, e.g. [{\"name\":\"Amoxicillin\"}]." },
  { key: "vaccinations", label: "Vaccinations", hint: "cost / adminFee / total are decimal text." },
  { key: "dewormings", label: "Dewormings", hint: "" },
  { key: "diagnoses", label: "Diagnoses", hint: "subjective / objective / differentials are JSON cells." },
  { key: "procedures", label: "Procedures", hint: "" },
  { key: "reminders", label: "Reminders", hint: "" },
  { key: "bills", label: "Bills (+ lines)", hint: "One file: rowType bill for headers, line for lines. Lines reference the bill id." },
  { key: "walkin_invoices", label: "Walk-in invoices (+ lines)", hint: "rowType invoice for headers, line for lines." },
  { key: "walkin_estimates", label: "Walk-in estimates (+ lines)", hint: "rowType estimate for headers, line for lines." },
  { key: "estimates", label: "Patient estimates", hint: "Header only — no line items table exists for patient estimates." },
  { key: "pet_insurance", label: "Pet insurance", hint: "petId takes an id or “petName|ownerPhone”." },
  { key: "home_announcements", label: "Home announcements", hint: "" },
  { key: "broadcasts", label: "Broadcasts", hint: "startDate is required." },
];

interface ImportReport {
  imported?: number;
  skipped?: Array<{ row?: number; table?: string; reason: string }>;
  failed?: Array<{ row?: number; table?: string; column?: string; reason: string }>;
  tables?: Array<{ table: string; inserted: number; updated: number; skipped: number; remapped?: number }>;
  warnings?: string[];
  message?: string;
}

export default function ImportExportScreen() {
  const { theme } = useTheme();
  const { authToken, doctor, logout } = useAuth();
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);
  const [reportTitle, setReportTitle] = useState<string>("");

  if (doctor?.role !== "admin" || doctor?.isDemo) {
    return (
      <View style={[styles.root, { backgroundColor: theme.backgroundRoot, padding: Spacing.lg }]}>
        <ThemedText type="h4">Import &amp; Export</ThemedText>
        <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
          Only the clinic admin can export or import data. You are signed in as{" "}
          {doctor?.name || "a user"} ({doctor?.role || "unknown role"}
          {doctor?.isDemo ? " · demo" : ""}).
        </ThemedText>
      </View>
    );
  }

  const apiBase = `${getApiUrl()}/api`;

  async function authedFetch(path: string, init?: RequestInit): Promise<Response> {
    return fetch(`${apiBase}${path}`, {
      ...init,
      headers: {
        ...(init?.headers ?? {}),
        Authorization: `Bearer ${authToken}`,
      },
    });
  }

  /** Download a server file (backup / export / template / CSV) in the browser. */
  async function downloadFile(path: string, filename: string, busyKey: string) {
    if (Platform.OS !== "web") {
      Alert.alert("Not supported", "File downloads are available on the desktop app (web).");
      return;
    }
    setBusy(busyKey);
    setNotice(null);
    try {
      const res = await authedFetch(path);
      if (!res.ok) {
        const data = await res.json().catch(() => ({} as any));
        throw new Error(data?.error || `Download failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setNotice(`Downloaded ${filename}.`);
    } catch (error: any) {
      Alert.alert("Download failed", error?.message || "Please try again.");
    } finally {
      setBusy(null);
    }
  }

  /** Pick a file in the browser and read it as text (CSV/JSON) or base64 (backup). */
  function pickFile(accept: string, asBase64: boolean): Promise<string | null> {
    if (Platform.OS !== "web") {
      Alert.alert("Not supported", "File picking is available on the desktop app (web).");
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = accept;
      input.onchange = (e: any) => {
        const file = e.target.files && e.target.files[0];
        if (!file) {
          resolve(null);
          return;
        }
        const reader = new FileReader();
        reader.onload = (ev: any) => {
          const result = ev.target.result as string;
          resolve(asBase64 ? result.split(",")[1] || "" : result);
        };
        reader.onerror = () => resolve(null);
        if (asBase64) reader.readAsDataURL(file);
        else reader.readAsText(file);
      };
      input.click();
    });
  }

  async function postJson(path: string, body: unknown, busyKey: string) {
    setBusy(busyKey);
    setNotice(null);
    try {
      const res = await authedFetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({} as any));
      return { ok: res.ok, status: res.status, data };
    } finally {
      setBusy(null);
    }
  }

  const handleFullExport = () =>
    downloadFile("/export", `petops-export-${new Date().toISOString().slice(0, 10)}.petops.json`, "full-export");

  const handleBackupDownload = () =>
    downloadFile("/backup/download", `petops-backup-${new Date().toISOString().slice(0, 10)}.petopsbackup`, "backup");

  const handleRestore = async () => {
    const fileData = await pickFile(".petopsbackup,.db,application/octet-stream", true);
    if (!fileData) return;
    const { ok, data } = await postJson("/restore", { fileData }, "restore");
    if (!ok) {
      Alert.alert("Restore failed", data?.error || "The backup file could not be restored. Your current data is untouched.");
      return;
    }
    Alert.alert(
      "Backup restored",
      "The database was replaced from the backup. Please sign in again.",
      [{ text: "OK", onPress: () => logout() }],
    );
  };

  const handleFullImport = async () => {
    const text = await pickFile(".json,application/json", false);
    if (!text) return;
    let bundle: unknown;
    try {
      bundle = JSON.parse(text);
    } catch {
      Alert.alert("Import failed", "That file is not valid JSON.");
      return;
    }
    const { ok, data } = await postJson("/import", { bundle }, "full-import");
    setReportTitle("Full data import");
    setReport(data as ImportReport);
    if (!ok) {
      Alert.alert("Import rejected — nothing was imported", (data as any)?.error || "The file failed validation.");
    } else {
      setNotice("Full data import complete.");
    }
  };

  const handleTemplate = (entity: string, label: string) =>
    downloadFile(`/import/templates/${entity}`, `${entity}-template.csv`, `template-${entity}`);

  const handleEntityExport = (entity: string, label: string) =>
    downloadFile(`/export/${entity}`, `${entity}.csv`, `export-${entity}`);

  const handleEntityImport = async (entity: string, label: string) => {
    const csvText = await pickFile(".csv,text/csv", false);
    if (!csvText) return;
    const { ok, data } = await postJson(`/import/${entity}`, { csvText }, `import-${entity}`);
    setReportTitle(`${label} — CSV import`);
    setReport(data as ImportReport);
    if (!ok) {
      const failed = (data as ImportReport)?.failed?.length ?? 0;
      Alert.alert(
        "Import rejected — nothing was imported",
        failed > 0
          ? `${failed} row(s) failed validation. See the report below, fix the file and try again.`
          : (data as any)?.error || "The file failed validation.",
      );
    } else {
      setNotice(`${label}: imported ${(data as ImportReport)?.imported ?? 0} row(s).`);
    }
  };

  const renderReport = () => {
    if (!report) return null;
    const failed = report.failed ?? [];
    const skipped = report.skipped ?? [];
    const tables = report.tables ?? [];
    return (
      <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4">{reportTitle}</ThemedText>
        {report.message ? (
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
            {report.message}
          </ThemedText>
        ) : null}
        {report.imported !== undefined ? (
          <ThemedText type="body" style={{ marginTop: Spacing.xs }}>
            Imported: {report.imported} row(s)
            {skipped.length ? ` · Skipped: ${skipped.length}` : ""}
            {failed.length ? ` · Failed: ${failed.length}` : ""}
          </ThemedText>
        ) : null}
        {tables.length > 0 ? (
          <View style={{ marginTop: Spacing.sm }}>
            {tables
              .filter((t) => t.inserted + t.updated > 0)
              .map((t) => (
                <ThemedText key={t.table} type="small" style={{ color: theme.textSecondary }}>
                  {t.table}: +{t.inserted} new, {t.updated} updated
                  {t.remapped ? `, ${t.remapped} id(s) remapped` : ""}
                </ThemedText>
              ))}
          </View>
        ) : null}
        {report.warnings?.length ? (
          <View style={{ marginTop: Spacing.sm }}>
            {report.warnings.map((w, i) => (
              <ThemedText key={i} type="small" style={{ color: theme.textSecondary }}>
                Note: {w}
              </ThemedText>
            ))}
          </View>
        ) : null}
        {skipped.length > 0 ? (
          <View style={{ marginTop: Spacing.sm }}>
            <ThemedText type="body">Skipped rows</ThemedText>
            {skipped.slice(0, 50).map((s, i) => (
              <ThemedText key={i} type="small" style={{ color: theme.textSecondary }}>
                {s.row ? `Row ${s.row}: ` : ""}
                {s.reason}
              </ThemedText>
            ))}
          </View>
        ) : null}
        {failed.length > 0 ? (
          <View style={{ marginTop: Spacing.sm }}>
            <ThemedText type="body">Failed rows — fix these and retry</ThemedText>
            {failed.slice(0, 100).map((f, i) => (
              <ThemedText key={i} type="small" style={{ color: theme.textSecondary }}>
                {f.table ? `[${f.table}] ` : ""}
                {f.row ? `Row ${f.row}` : "File"}
                {f.column ? ` (${f.column})` : ""}: {f.reason}
              </ThemedText>
            ))}
            {failed.length > 100 ? (
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                …and {failed.length - 100} more
              </ThemedText>
            ) : null}
          </View>
        ) : null}
      </View>
    );
  };

  const section = (icon: string, title: string, body: string) => (
    <View>
      <View style={styles.sectionHead}>
        <Feather name={icon as any} size={16} color={theme.primary} />
        <ThemedText type="h4" style={{ marginLeft: Spacing.sm }}>
          {title}
        </ThemedText>
      </View>
      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
        {body}
      </ThemedText>
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.md }}
    >
      <ThemedText type="h3">Import &amp; Export</ThemedText>
      <ThemedText type="small" style={{ color: theme.textSecondary }}>
        Admin only. Exports and imports always cover this clinic only — demo data can never be
        exported or imported, and an import never touches another clinic.
      </ThemedText>
      {notice ? (
        <ThemedText type="body" style={{ color: theme.primary }}>
          {notice}
        </ThemedText>
      ) : null}

      <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.backgroundDefault }]}>
        {section(
          "database",
          "Full backup",
          "Downloads an exact copy of the clinic database file. Restoring replaces the whole database — keep the .petopsbackup file safe, and sign in again after a restore.",
        )}
        <View style={styles.row}>
          <Button onPress={handleBackupDownload} disabled={busy !== null}>
            {busy === "backup" ? "Preparing…" : "Download backup"}
          </Button>
          <Button onPress={handleRestore} disabled={busy !== null}>
            {busy === "restore" ? "Restoring…" : "Restore backup…"}
          </Button>
        </View>
      </View>

      <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.backgroundDefault }]}>
        {section(
          "download",
          "Full data export / import",
          "A versioned JSON bundle of the whole clinic (patients, bills, inventory, appointments and more). Import validates the bundle first — a bad file imports nothing — and rewrites it to this clinic.",
        )}
        <View style={styles.row}>
          <Button onPress={handleFullExport} disabled={busy !== null}>
            {busy === "full-export" ? "Preparing…" : "Download full export"}
          </Button>
          <Button onPress={handleFullImport} disabled={busy !== null}>
            {busy === "full-import" ? "Importing…" : "Import full export…"}
          </Button>
        </View>
      </View>

      <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.backgroundDefault }]}>
        {section(
          "file-text",
          "Per-list CSV import",
          "Download a template, fill it in (money as 1250.00, dates as YYYY-MM-DD), then import. The whole file is checked first: any bad row rejects the file and nothing is imported. Rows whose id already exists are skipped, never overwritten.",
        )}
        {ENTITIES.map((e) => (
          <View
            key={e.key}
            style={[styles.entityRow, { borderTopColor: theme.border }]}
          >
            <View style={{ flex: 1 }}>
              <ThemedText type="body">{e.label}</ThemedText>
              {e.hint ? (
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {e.hint}
                </ThemedText>
              ) : null}
            </View>
            <View style={styles.entityButtons}>
              <Pressable
                onPress={() => handleTemplate(e.key, e.label)}
                disabled={busy !== null}
                style={[styles.smallButton, { borderColor: theme.border }]}
              >
                <ThemedText type="small">Template</ThemedText>
              </Pressable>
              <Pressable
                onPress={() => handleEntityExport(e.key, e.label)}
                disabled={busy !== null}
                style={[styles.smallButton, { borderColor: theme.border }]}
              >
                <ThemedText type="small">Export</ThemedText>
              </Pressable>
              <Pressable
                onPress={() => handleEntityImport(e.key, e.label)}
                disabled={busy !== null}
                style={[styles.smallButton, { borderColor: theme.border, backgroundColor: theme.primaryLight }]}
              >
                <ThemedText type="small">Import…</ThemedText>
              </Pressable>
            </View>
          </View>
        ))}
      </View>

      {renderReport()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  entityRow: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  entityButtons: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  smallButton: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
});
