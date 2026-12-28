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
import { ARABIC_DAYS, COLORS, SCHEDULE_TYPE_LABEL } from '../constants/theme';
import { ScheduleItem, Subject } from '../types';

interface AddScheduleModalProps {
  visible: boolean;
  onClose: () => void;
  subjects: Subject[];
  defaultSubjectId?: string;
  onSave: (item: Omit<ScheduleItem, 'id'>) => void;
}

export function AddScheduleModal({
  visible,
  onClose,
  subjects,
  defaultSubjectId,
  onSave,
}: AddScheduleModalProps) {
  const [subjectId, setSubjectId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<number>(new Date().getDay());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:30');
  const [room, setRoom] = useState('');
  const [type, setType] = useState<'lecture' | 'lab' | 'section'>('lecture');

  useEffect(() => {
    if (visible) {
      const initial = defaultSubjectId || subjects[0]?.id || '';
      setSubjectId(initial);
      const sub = subjects.find((s) => s.id === initial);
      setRoom(sub?.room || '');
      setStartTime('09:00');
      setEndTime('10:30');
      setType('lecture');
    }
  }, [visible, defaultSubjectId, subjects]);

  const handleSave = () => {
    if (!subjectId) {
      Alert.alert('تنبيه', 'أضف مادة دراسية أولاً قبل إضافة موعد للجدول.');
      return;
    }
    onSave({
      subjectId,
      dayOfWeek,
      startTime: startTime.trim() || '09:00',
      endTime: endTime.trim() || '10:30',
      room: room.trim(),
      type,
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
            <Text style={styles.title}>إضافة موعد للجدول</Text>
            <View style={{ width: 32 }} />
          </View>

          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.label}>المادة</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hRow}>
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

            <Text style={styles.label}>اليوم</Text>
            <View style={styles.daysWrap}>
              {ARABIC_DAYS.map((d) => {
                const active = dayOfWeek === d.index;
                return (
                  <TouchableOpacity
                    key={d.index}
                    onPress={() => setDayOfWeek(d.index)}
                    style={[styles.dayPill, active && styles.dayPillActive]}
                  >
                    <Text style={[styles.dayPillText, active && { color: '#FFFFFF' }]}>
                      {d.short}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>النوع</Text>
            <View style={styles.typeRow}>
              {(['lecture', 'section', 'lab'] as const).map((t) => {
                const active = type === t;
                return (
                  <TouchableOpacity
                    key={t}
                    onPress={() => setType(t)}
                    style={[styles.typeBtn, active && styles.typeBtnActive]}
                  >
                    <Text style={[styles.typeBtnText, active && { color: COLORS.primary }]}>
                      {SCHEDULE_TYPE_LABEL[t]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.timeRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>إلى</Text>
                <TextInput
                  style={styles.input}
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="10:30"
                  placeholderTextColor={COLORS.textMuted}
                  textAlign="center"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>من</Text>
                <TextInput
                  style={styles.input}
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="09:00"
                  placeholderTextColor={COLORS.textMuted}
                  textAlign="center"
                />
              </View>
            </View>

            <Text style={styles.label}>القاعة / المعمل</Text>
            <TextInput
              style={styles.input}
              value={room}
              onChangeText={setRoom}
              placeholder="مثال: مدرج 3 أو معمل 2"
              placeholderTextColor={COLORS.textMuted}
              textAlign="right"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveBtnText}>إضافة الموعد</Text>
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
  hRow: {
    gap: 8,
    paddingVertical: 4,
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
  daysWrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  typeRow: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  typeBtnActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  typeBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  timeRow: {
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
