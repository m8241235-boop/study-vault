import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useStudy } from '../context/StudyContext';
import { Subject } from '../types';
import { EmptyState } from '../components/EmptyState';
import { SemesterModal } from '../components/SemesterModal';
import { SubjectModal } from '../components/SubjectModal';

interface SubjectsScreenProps {
  onOpenSubject: (subjectId: string) => void;
}

export function SubjectsScreen({ onOpenSubject }: SubjectsScreenProps) {
  const {
    data,
    activeSemester,
    activeSubjects,
    setActiveSemester,
    addSemester,
    deleteSemester,
    addSubject,
    updateSubject,
    deleteSubject,
  } = useStudy();

  const [semesterModalVisible, setSemesterModalVisible] = useState(false);
  const [subjectModalVisible, setSubjectModalVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const openAdd = () => {
    setEditingSubject(null);
    setSubjectModalVisible(true);
  };

  const openEdit = (sub: Subject) => {
    setEditingSubject(sub);
    setSubjectModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd} activeOpacity={0.85}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          <Text style={styles.title}>المواد الدراسية</Text>
          <TouchableOpacity
            style={styles.semesterChip}
            onPress={() => setSemesterModalVisible(true)}
          >
            <Ionicons name="chevron-down" size={14} color={COLORS.primary} />
            <Text style={styles.semesterChipText}>
              {activeSemester?.name} ({activeSemester?.year})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {activeSubjects.length === 0 ? (
          <EmptyState
            icon="book-outline"
            title="لا توجد مواد في هذا الفصل بعد"
            subtitle="أضف موادك الدراسية لتبدأ في حفظ ملفات PDF والصور والملخصات لكل مادة بشكل منظم."
            actionLabel="إضافة أول مادة"
            onAction={openAdd}
          />
        ) : (
          <View style={styles.grid}>
            {activeSubjects.map((sub) => {
              const filesCount = data.files.filter((f) => f.subjectId === sub.id).length;
              const notesCount = data.notes.filter((n) => n.subjectId === sub.id).length;
              const tasksCount = data.tasks.filter(
                (t) => t.subjectId === sub.id && !t.completed
              ).length;

              return (
                <TouchableOpacity
                  key={sub.id}
                  style={styles.card}
                  activeOpacity={0.85}
                  onPress={() => onOpenSubject(sub.id)}
                  onLongPress={() => openEdit(sub)}
                >
                  <View style={styles.cardTop}>
                    <TouchableOpacity
                      onPress={() => openEdit(sub)}
                      style={styles.moreBtn}
                      hitSlop={8}
                    >
                      <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textMuted} />
                    </TouchableOpacity>
                    <View style={[styles.iconBox, { backgroundColor: sub.color }]}>
                      <Ionicons
                        name={sub.icon as keyof typeof Ionicons.glyphMap}
                        size={24}
                        color="#FFFFFF"
                      />
                    </View>
                  </View>

                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {sub.name}
                  </Text>
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {[sub.code, sub.professor].filter(Boolean).join(' • ') || 'بدون تفاصيل إضافية'}
                  </Text>

                  <View style={styles.statsRow}>
                    <View style={styles.statPill}>
                      <Ionicons name="document-outline" size={13} color={sub.color} />
                      <Text style={styles.statText}>{filesCount} ملف</Text>
                    </View>
                    <View style={styles.statPill}>
                      <Ionicons name="create-outline" size={13} color={sub.color} />
                      <Text style={styles.statText}>{notesCount} ملاحظة</Text>
                    </View>
                    {tasksCount > 0 ? (
                      <View style={[styles.statPill, { backgroundColor: COLORS.warningLight }]}>
                        <Text style={[styles.statText, { color: COLORS.warning }]}>
                          {tasksCount} مهمة
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={styles.tipBox}>
          <Ionicons name="information-circle-outline" size={18} color={COLORS.primary} />
          <Text style={styles.tipText}>
            اضغط مطولاً على أي مادة أو على زر (⋯) لتعديل اسمها أو لونها أو أيقونتها.
          </Text>
        </View>
      </ScrollView>

      <SemesterModal
        visible={semesterModalVisible}
        onClose={() => setSemesterModalVisible(false)}
        semesters={data.semesters}
        activeSemesterId={data.activeSemesterId}
        onSelectSemester={setActiveSemester}
        onAddSemester={addSemester}
        onDeleteSemester={deleteSemester}
      />

      <SubjectModal
        visible={subjectModalVisible}
        onClose={() => setSubjectModalVisible(false)}
        semesterId={activeSemester?.id || data.activeSemesterId}
        initialSubject={editingSubject}
        onSave={(input) => {
          if (editingSubject) {
            updateSubject(editingSubject.id, input);
          } else {
            addSubject(input);
          }
        }}
        onDelete={editingSubject ? () => deleteSubject(editingSubject.id) : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  semesterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  semesterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: 16,
    paddingBottom: 100,
    gap: 14,
  },
  grid: {
    gap: 12,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreBtn: {
    padding: 4,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
  },
  cardMeta: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'right',
    marginTop: 3,
  },
  statsRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceAlt,
  },
  statPill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tipBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.primaryDark,
    textAlign: 'right',
    lineHeight: 18,
  },
});
