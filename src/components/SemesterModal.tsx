import React, { useState } from 'react';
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
import { Semester } from '../types';

interface SemesterModalProps {
  visible: boolean;
  onClose: () => void;
  semesters: Semester[];
  activeSemesterId: string;
  onSelectSemester: (id: string) => void;
  onAddSemester: (name: string, year: string) => void;
  onDeleteSemester: (id: string) => void;
}

export function SemesterModal({
  visible,
  onClose,
  semesters,
  activeSemesterId,
  onSelectSemester,
  onAddSemester,
  onDeleteSemester,
}: SemesterModalProps) {
  const [name, setName] = useState('');
  const [year, setYear] = useState('2026 / 2027');

  const handleAdd = () => {
    if (!name.trim()) {
      Alert.alert('تنبيه', 'اكتب اسم الفصل الدراسي أولاً');
      return;
    }
    onAddSemester(name.trim(), year.trim() || '2026 / 2027');
    setName('');
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.title}>الفصول الدراسية</Text>
            <View style={{ width: 32 }} />
          </View>

          <ScrollView style={{ maxHeight: 240 }} contentContainerStyle={{ gap: 8 }}>
            {semesters.map((sem) => {
              const active = sem.id === activeSemesterId;
              return (
                <TouchableOpacity
                  key={sem.id}
                  style={[styles.semRow, active && styles.semRowActive]}
                  onPress={() => {
                    onSelectSemester(sem.id);
                    onClose();
                  }}
                >
                  <View style={styles.semRight}>
                    <Ionicons
                      name={active ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={active ? COLORS.primary : COLORS.textMuted}
                    />
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.semName, active && { color: COLORS.primary }]}>
                        {sem.name}
                      </Text>
                      <Text style={styles.semYear}>{sem.year}</Text>
                    </View>
                  </View>
                  {semesters.length > 1 ? (
                    <TouchableOpacity
                      onPress={() =>
                        Alert.alert(
                          'حذف الفصل',
                          `هل تريد حذف "${sem.name}" ومواده؟`,
                          [
                            { text: 'إلغاء', style: 'cancel' },
                            {
                              text: 'حذف',
                              style: 'destructive',
                              onPress: () => onDeleteSemester(sem.id),
                            },
                          ]
                        )
                      }
                      style={{ padding: 6 }}
                    >
                      <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                    </TouchableOpacity>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>إضافة فصل دراسي جديد</Text>
          <TextInput
            style={styles.input}
            placeholder="مثال: الفصل الصيفي"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={setName}
            textAlign="right"
          />
          <TextInput
            style={styles.input}
            placeholder="السنة الدراسية (2026 / 2027)"
            placeholderTextColor={COLORS.textMuted}
            value={year}
            onChangeText={setYear}
            textAlign="right"
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
            <Ionicons name="add-circle-outline" size={19} color="#FFFFFF" />
            <Text style={styles.addBtnText}>إضافة الفصل</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 18,
    gap: 10,
    paddingBottom: Platform.OS === 'ios' ? 22 : 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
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
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  semRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  semRowActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  semRight: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
  },
  semName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  semYear: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  addBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 2,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
