import React, { useEffect, useState, useCallback } from "react";
import { View, StyleSheet, FlatList, Pressable, Modal, RefreshControl, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "@react-navigation/native";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { ReminderCard } from "@/components/ReminderCard";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import type { Reminder } from "@/types";

export default function RemindersScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [archivedReminders, setArchivedReminders] = useState<Reminder[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [viewingReminder, setViewingReminder] = useState<Reminder | null>(null);
  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");

  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState(new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("");
  const [details, setDetails] = useState("");
  const [tasks, setTasks] = useState<string[]>([]);
  const [taskInput, setTaskInput] = useState("");
  const [staff, setStaff] = useState<string[]>([]);
  const [responsibleStaff, setResponsibleStaff] = useState("");

  const load = async () => {
    const [list, archived] = await Promise.all([
      storage.getReminders(),
      storage.getArchivedReminders(),
    ]);
    const sorted = [...list].sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return aTime - bTime;
    });
    const archivedSorted = [...archived].sort((a, b) => {
      const aTime = new Date(a.dueDate).getTime();
      const bTime = new Date(b.dueDate).getTime();
      return aTime - bTime;
    });
    setReminders(sorted);
    setArchivedReminders(archivedSorted);
  };

  const loadStaff = async () => {
    const s = await storage.getStaff();
    const names = Array.isArray(s) ? s.map((x: any) => typeof x === "string" ? x : x.name) : [];
    const list = names.length ? names : ["Dr. Sarah Johnson", "Dr. Michael Chen"];
    setStaff(list);
    setResponsibleStaff(list[0] || "");
  };

  useEffect(() => {
    load();
    loadStaff();
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const resetForm = () => {
    setTitle("");
    setDueDate(new Date().toISOString().split("T")[0]);
    setTime("");
    setDetails("");
    setTasks([]);
    setTaskInput("");
  };

  const addTask = () => {
    const t = taskInput.trim();
    if (!t) return;
    setTasks((prev) => [...prev, t]);
    setTaskInput("");
  };

  const removeTask = (index: number) => {
    setTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    const dateTime = time ? `${dueDate}T${time}:00` : dueDate;
    const reminder: Reminder = {
      id: Date.now().toString(),
      petId: "general",
      type: "task",
      title: title.trim(),
      dueDate: dateTime,
      completed: false,
      notificationsEnabled: true,
      responsibleStaff,
      time,
      details: details.trim(),
      tasks,
    };
    await storage.addReminder(reminder);
    await load();
    resetForm();
    setShowModal(false);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <ThemedText type="h3">Reminders</ThemedText>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowModal(true);
          }}
          style={[styles.addButton, { backgroundColor: theme.primary }]}
        >
          <Feather name="plus" size={16} color={theme.buttonText} />
          <ThemedText type="small" style={{ color: theme.buttonText, marginLeft: 6 }}>Add</ThemedText>
        </Pressable>
      </View>

      <View style={styles.tabs}>
        <Pressable
          onPress={() => setActiveTab("active")}
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === "active" ? theme.primary : theme.backgroundDefault,
              borderColor: activeTab === "active" ? theme.primary : theme.border,
            },
          ]}
        >
          <ThemedText type="small" style={{ color: activeTab === "active" ? theme.buttonText : theme.textSecondary }}>
            Active
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab("archived")}
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === "archived" ? theme.primary : theme.backgroundDefault,
              borderColor: activeTab === "archived" ? theme.primary : theme.border,
            },
          ]}
        >
          <ThemedText type="small" style={{ color: activeTab === "archived" ? theme.buttonText : theme.textSecondary }}>
            Archived
          </ThemedText>
        </Pressable>
      </View>

      <FlatList
        data={activeTab === "active" ? reminders : archivedReminders}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
        renderItem={({ item }) => {
          if (activeTab === "archived") {
            return (
              <View style={[styles.archivedCard, { backgroundColor: theme.backgroundDefault }]}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="body" style={{ fontWeight: "600" }}>{item.title}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>
                    Due: {item.dueDate}
                  </ThemedText>
                </View>
                <Pressable
                  onPress={async () => {
                    await storage.restoreArchivedReminder(item.id);
                    await load();
                  }}
                  style={[styles.restoreButton, { backgroundColor: theme.primary }]}
                >
                  <Feather name="rotate-ccw" size={14} color={theme.buttonText} />
                  <ThemedText type="small" style={{ color: theme.buttonText, marginLeft: 6 }}>Restore</ThemedText>
                </Pressable>
              </View>
            );
          }

          return (
            <ReminderCard
              reminder={item}
              onComplete={async () => {
                await storage.updateReminder(item.id, { ...item, completed: true });
                await load();
              }}
              onView={() => setViewingReminder(item)}
              onPostpone={async () => {
                const d = new Date(item.dueDate);
                if (!isNaN(d.getTime())) {
                  d.setDate(d.getDate() + 1);
                  await storage.updateReminder(item.id, { ...item, dueDate: d.toISOString().split("T")[0] });
                  await load();
                }
              }}
              onEdit={() => {
                setTitle(item.title || "");
                setDueDate(item.dueDate || new Date().toISOString().split("T")[0]);
                setTime(item.time || "");
                setDetails(item.details || "");
                setTasks(item.tasks || []);
                setShowModal(true);
              }}
              onArchive={async () => {
                await storage.deleteReminder(item.id);
                await load();
              }}
            />
          );
        }}
        ListEmptyComponent={
          <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {activeTab === "active" ? "No reminders" : "No archived reminders"}
            </ThemedText>
          </View>
        }
      />

      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: theme.backgroundRoot }]}
          >
            <ThemedText type="h3">Add Reminder</ThemedText>

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Title</ThemedText>
            <ThemedTextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Reminder title"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Date</ThemedText>
            <ThemedTextInput
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textSecondary}
              {...(Platform.OS === "web" ? { type: "date" as any } : {})}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Time</ThemedText>
            <ThemedTextInput
              value={time}
              onChangeText={setTime}
              placeholder="HH:MM"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Responsible Staff</ThemedText>
            <View style={styles.staffRow}>
              {staff.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setResponsibleStaff(s)}
                  style={[styles.staffChip, { backgroundColor: responsibleStaff === s ? theme.primary : theme.backgroundSecondary }]}
                >
                  <ThemedText type="small" style={{ color: responsibleStaff === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                </Pressable>
              ))}
            </View>

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Details</ThemedText>
            <ThemedTextInput
              value={details}
              onChangeText={setDetails}
              placeholder="Details or instructions"
              placeholderTextColor={theme.textSecondary}
              multiline
              style={[styles.textArea, { color: theme.text, borderColor: theme.border }]}
            />

            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Tasks</ThemedText>
            <View style={styles.taskRow}>
              <ThemedTextInput
                value={taskInput}
                onChangeText={setTaskInput}
                placeholder="Add task"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { flex: 1, color: theme.text, borderColor: theme.border }]}
              />
              <Pressable onPress={addTask} style={[styles.addTaskButton, { backgroundColor: theme.primary }]}
              >
                <Feather name="plus" size={16} color={theme.buttonText} />
              </Pressable>
            </View>
            {tasks.map((t, i) => (
              <View key={`${t}-${i}`} style={styles.taskItem}>
                <ThemedText type="small" style={{ color: theme.text }}>{t}</ThemedText>
                <Pressable onPress={() => removeTask(i)}>
                  <Feather name="x" size={14} color={theme.textSecondary} />
                </Pressable>
              </View>
            ))}

            <View style={styles.buttonRow}>
              <Button onPress={handleSave} style={{ flex: 1 }}>Save</Button>
              <Button onPress={() => setShowModal(false)}>Cancel</Button>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!viewingReminder} animationType="fade" transparent onRequestClose={() => setViewingReminder(null)}>
        <View style={styles.modalOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setViewingReminder(null)} />
          <View style={[styles.modalSheet, { backgroundColor: theme.backgroundRoot }]}
          >
            {viewingReminder && (
              <>
                <ThemedText type="h3">Reminder</ThemedText>
                <ThemedText type="body" style={{ marginTop: Spacing.sm }}>{viewingReminder.title}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Due: {viewingReminder.dueDate}</ThemedText>
                {viewingReminder.details ? (
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>{viewingReminder.details}</ThemedText>
                ) : null}
                {viewingReminder.tasks && viewingReminder.tasks.length > 0 ? (
                  <View style={{ marginTop: Spacing.sm }}>
                    {viewingReminder.tasks.map((t, i) => (
                      <ThemedText key={`${t}-${i}`} type="small" style={{ color: theme.textSecondary }}>
                        • {t}
                      </ThemedText>
                    ))}
                  </View>
                ) : null}
                <View style={styles.buttonRow}>
                  <Button onPress={() => setViewingReminder(null)} style={{ flex: 1 }}>Close</Button>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  tabs: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    borderWidth: 1,
  },
  emptyCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  archivedCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  restoreButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginLeft: Spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    padding: Spacing.lg,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    maxHeight: "90%",
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.xs,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.xs,
    height: 90,
  },
  staffRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.sm,
  },
  staffChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  addTaskButton: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.xs,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
});
