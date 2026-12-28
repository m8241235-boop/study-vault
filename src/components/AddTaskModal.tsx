import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, PRIORITY_META } from '../constants/theme';
import { PriorityLevel, Subject, TaskItem } from '../types';

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  subjects: Subject[];
  defaultSubjectId?: string;
  onSave: (task: Omit<TaskItem, 'id' | 'createdAt' | 'completed'>) => void;
}

export function AddTaskModal({
  visible,
  onClose,
  subjects,
  defaultSubjectId,
  onSave,
}: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<string | undefined>(defaultSubjectId);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('medium');

  useEffect(() => {
    if (visible) {
      setTitle('');
      setSubjectId(defaultSubjectId);
      setDueDate('');
      setPriority('medium');
    }
  }, [visible, defaultSubjectId]);

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('تنبيه', 'اكتب عنوان المهمة أولاً');
      return;
    }
    const cleanDate = dueDate.trim();
    if (cleanDate && !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      Alert.alert('تنبيه', 'صيغة التاريخ المطلوبة YYYY-MM-DD أو اتركه فارغاً');
      return;
    }
    onSave({
      title: title.trim(),
      subjectId,
      dueDate: cleanDate || undefined,
      priority,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.title}>مهمة جديدة (To-Do)</Text>
            <View style={{ width: 32 }} />
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.label}>المهمة *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="مثال: تسليم شيت 3 أو مراجعة الفصل الثاني"
              placeholderTextColor={COLORS.textMuted}
              textAlign="right"
            />

            <Text style={styles.label}>المادة (اختياري)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <TouchableOpacity
                onPress={() => setSubjectId(undefined)}
                style={[styles.chip, !subjectId && styles.chipActiveGeneral]}
              >
                <Text style={[styles.chipText, !subjectId && { color: COLORS.primary }]}>
                  عامة
                </Text>
              </TouchableOpacity>
              {subjects.map((sub) => {
                const active = sub.id === subjectId;
                return (
                  <TouchableOpacity
                    key={sub.id}
                    onPress={() => setSubjectId(sub.id)}
                    style={[
                      styles.chip,
                      active && { backgroundColor: sub.color, borderColor: sub.color },
                    ]}
                  >
                    <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>
                      {sub.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text style={styles.label}>الأولوية</Text>
            <View style={styles.priorityRow}>
              {(['high', 'medium', 'low'] as PriorityLevel[]).map((level) => {
                const meta = PRIORITY_META[level];
                const active = priority === level;
                return (
                  <TouchableOpacity
                    key={level}
                    onPress={() => setPriority(level)}
                    style={[
                      styles.priorityBtn,
                      active && { backgroundColor: meta.bg, borderColor: meta.color },
                    ]}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        { color: active ? meta.color : COLORS.textSecondary },
                      ]}
                    >
                      {meta.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>موعد التسليم (اختياري: YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={dueDate}
              onChangeText={setDueDate}
              placeholder="2027-01-10"
              placeholderTextColor={COLORS.textMuted}
              textAlign="center"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>إضافة المهمة</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  body: {
    padding: 18,
    gap: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActiveGeneral: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  priorityRow: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  priorityBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtn: {
    marginTop: 12,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
