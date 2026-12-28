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
import { COLORS } from '../constants/theme';
import { ExamItem, Subject } from '../types';

interface AddExamModalProps {
  visible: boolean;
  onClose: () => void;
  subjects: Subject[];
  defaultSubjectId?: string;
  onSave: (exam: Omit<ExamItem, 'id'>) => void;
}

function defaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export function AddExamModal({
  visible,
  onClose,
  subjects,
  defaultSubjectId,
  onSave,
}: AddExamModalProps) {
  const [subjectId, setSubjectId] = useState('');
  const [title, setTitle] = useState('امتحان منتصف الفصل');
  const [date, setDate] = useState(defaultExamDate());
  const [time, setTime] = useState('10:00');
  const [room, setRoom] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (visible) {
      const initial = defaultSubjectId || subjects[0]?.id || '';
      setSubjectId(initial);
      const sub = subjects.find((s) => s.id === initial);
      setTitle('امتحان منتصف الفصل');
      setDate(defaultExamDate());
      setTime('10:00');
      setRoom(sub?.room || '');
      setNotes('');
    }
  }, [visible, defaultSubjectId, subjects]);

  const handleSave = () => {
    if (!subjectId) {
      Alert.alert('تنبيه', 'أضف مادة دراسية أولاً.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('تنبيه', 'اكتب اسم الامتحان.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      Alert.alert('تنبيه', 'اكتب التاريخ بصيغة YYYY-MM-DD (مثال: 2027-01-15)');
      return;
    }
    onSave({
      subjectId,
      title: title.trim(),
      date: date.trim(),
      time: time.trim() || '10:00',
      room: room.trim(),
      notes: notes.trim() || undefined,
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
            <Text style={styles.title}>إضافة موعد امتحان</Text>
            <View style={{ width: 32 }} />
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.label}>المادة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {subjects.map((sub) => {
                const active = sub.id === subjectId;
                return (
                  <TouchableOpacity
                    key={sub.id}
                    onPress={() => {
                      setSubjectId(sub.id);
                      if (!room) setRoom(sub.room);
                    }}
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

            <Text style={styles.label}>عنوان الامتحان</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="مثال: Midterm / كويز 2 / عملي"
              placeholderTextColor={COLORS.textMuted}
              textAlign="right"
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>الوقت</Text>
                <TextInput
                  style={styles.input}
                  value={time}
                  onChangeText={setTime}
                  placeholder="10:00"
                  placeholderTextColor={COLORS.textMuted}
                  textAlign="center"
                />
              </View>
              <View style={{ flex: 1.5 }}>
                <Text style={styles.label}>التاريخ (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={date}
                  onChangeText={setDate}
                  placeholder="2027-01-15"
                  placeholderTextColor={COLORS.textMuted}
                  textAlign="center"
                />
              </View>
            </View>

            <Text style={styles.label}>القاعة / اللجنة</Text>
            <TextInput
              style={styles.input}
              value={room}
              onChangeText={setRoom}
              placeholder="مدرج 1"
              placeholderTextColor={COLORS.textMuted}
              textAlign="right"
            />

            <Text style={styles.label}>ملاحظات (اختياري)</Text>
            <TextInput
              style={[styles.input, { minHeight: 70 }]}
              value={notes}
              onChangeText={setNotes}
              multiline
              placeholder="الفصول الداخلة في الامتحان أو تعليمات الدكتور..."
              placeholderTextColor={COLORS.textMuted}
              textAlign="right"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>حفظ الامتحان</Text>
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
    maxHeight: '88%',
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
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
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
  saveBtn: {
    marginTop: 12,
    backgroundColor: COLORS.danger,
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
