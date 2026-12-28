import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  DAY_NAME_BY_INDEX,
  PRIORITY_META,
  SCHEDULE_TYPE_LABEL,
  formatArabicDate,
  getCountdownLabel,
  getDaysUntil,
} from '../constants/theme';
import { useStudy } from '../context/StudyContext';

interface HomeScreenProps {
  onOpenSubject: (subjectId: string) => void;
  onNavigateTab: (tab: 'home' | 'subjects' | 'schedule' | 'search') => void;
}

export function HomeScreen({ onOpenSubject, onNavigateTab }: HomeScreenProps) {
  const { data, activeSemester, activeSubjects, getSubjectById, toggleTask } = useStudy();

  const todayIndex = new Date().getDay();

  const todayLectures = useMemo(
    () =>
      data.schedule
        .filter((sc) => sc.dayOfWeek === todayIndex)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [data.schedule, todayIndex]
  );

  const upcomingExams = useMemo(
    () =>
      data.exams
        .filter((ex) => getDaysUntil(ex.date) >= 0)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 3),
    [data.exams]
  );

  const pendingTasks = useMemo(
    () => data.tasks.filter((t) => !t.completed).slice(0, 4),
    [data.tasks]
  );

  const totalPendingTasks = useMemo(
    () => data.tasks.filter((t) => !t.completed).length,
    [data.tasks]
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Welcome Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerRow}>
            <TouchableOpacity
              style={styles.searchShortcut}
              onPress={() => onNavigateTab('search')}
            >
              <Ionicons name="search" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={styles.greeting}>حقيبتي الدراسية</Text>
              <Text style={styles.semesterText}>
                {activeSemester?.name} • {activeSemester?.year}
              </Text>
            </View>
          </View>

          <View style={styles.statsRow}>
            <StatTile
              icon="book-outline"
              value={activeSubjects.length}
              label="مواد"
              onPress={() => onNavigateTab('subjects')}
            />
            <StatTile
              icon="folder-open-outline"
              value={data.files.length}
              label="ملف وصورة"
              onPress={() => onNavigateTab('subjects')}
            />
            <StatTile
              icon="create-outline"
              value={data.notes.length}
              label="ملاحظة"
              onPress={() => onNavigateTab('search')}
            />
            <StatTile
              icon="checkbox-outline"
              value={totalPendingTasks}
              label="مهام"
              onPress={() => onNavigateTab('schedule')}
            />
          </View>
        </View>

        {/* Quick Subjects Carousel */}
        <View style={styles.sectionHeader}>
          <TouchableOpacity onPress={() => onNavigateTab('subjects')}>
            <Text style={styles.seeAll}>عرض الكل</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>موادك السريعة</Text>
        </View>
        {activeSubjects.length === 0 ? (
          <TouchableOpacity style={styles.emptyCard} onPress={() => onNavigateTab('subjects')}>
            <Ionicons name="add-circle-outline" size={22} color={COLORS.primary} />
            <Text style={styles.emptyCardText}>أضف أول مادة دراسية لتبدأ التنظيم</Text>
          </TouchableOpacity>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.subjectsScroll}
          >
            {activeSubjects.map((sub) => (
              <TouchableOpacity
                key={sub.id}
                style={[styles.subjectChip, { borderTopColor: sub.color }]}
                onPress={() => onOpenSubject(sub.id)}
                activeOpacity={0.85}
              >
                <View style={[styles.subjectIcon, { backgroundColor: `${sub.color}18` }]}>
                  <Ionicons
                    name={sub.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={sub.color}
                  />
                </View>
                <Text style={styles.subjectName} numberOfLines={1}>
                  {sub.name}
                </Text>
                <Text style={styles.subjectCode}>{sub.code || 'مادة'}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Today's Lectures */}
        <View style={styles.sectionHeader}>
          <TouchableOpacity onPress={() => onNavigateTab('schedule')}>
            <Text style={styles.seeAll}>الجدول الكامل</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>جدول اليوم ({DAY_NAME_BY_INDEX[todayIndex]})</Text>
        </View>
        {todayLectures.length === 0 ? (
          <View style={styles.quietCard}>
            <Ionicons name="sunny-outline" size={20} color={COLORS.warning} />
            <Text style={styles.quietText}>لا توجد محاضرات مسجلة اليوم. استمتع بوقتك أو راجع ملخصاتك!</Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {todayLectures.map((sc) => {
              const sub = getSubjectById(sc.subjectId);
              return (
                <TouchableOpacity
                  key={sc.id}
                  style={styles.lectureCard}
                  onPress={() => sub && onOpenSubject(sub.id)}
                >
                  <View style={styles.timeBadge}>
                    <Text style={styles.timeText}>{sc.startTime}</Text>
                    <Text style={styles.timeEnd}>{sc.endTime}</Text>
                  </View>
                  <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <Text style={styles.lectureTitle}>{sub?.name || 'مادة'}</Text>
                    <Text style={styles.lectureMeta}>
                      {SCHEDULE_TYPE_LABEL[sc.type]}
                      {sc.room ? ` • ${sc.room}` : ''}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.accentBar,
                      { backgroundColor: sub?.color || COLORS.primary },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Upcoming Exams */}
        <View style={styles.sectionHeader}>
          <TouchableOpacity onPress={() => onNavigateTab('schedule')}>
            <Text style={styles.seeAll}>كل الامتحانات</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>الامتحانات القادمة</Text>
        </View>
        {upcomingExams.length === 0 ? (
          <View style={styles.quietCard}>
            <Ionicons name="checkmark-done-circle-outline" size={20} color={COLORS.success} />
            <Text style={styles.quietText}>لا توجد امتحانات قريبة مسجلة حالياً.</Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {upcomingExams.map((ex) => {
              const sub = getSubjectById(ex.subjectId);
              const cd = getCountdownLabel(ex.date);
              return (
                <TouchableOpacity
                  key={ex.id}
                  style={styles.examCard}
                  onPress={() => sub && onOpenSubject(sub.id)}
                >
                  <View
                    style={[
                      styles.countdownPill,
                      { backgroundColor: cd.urgent ? COLORS.dangerLight : COLORS.primaryLight },
                    ]}
                  >
                    <Text
                      style={[
                        styles.countdownText,
                        { color: cd.urgent ? COLORS.danger : COLORS.primary },
                      ]}
                    >
                      {cd.label}
                    </Text>
                  </View>
                  <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <Text style={styles.examTitle}>{ex.title}</Text>
                    <Text style={styles.examSub}>
                      {sub?.name} • {formatArabicDate(ex.date)}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Pending Tasks */}
        <View style={styles.sectionHeader}>
          <TouchableOpacity onPress={() => onNavigateTab('schedule')}>
            <Text style={styles.seeAll}>إدارة المهام</Text>
          </TouchableOpacity>
          <Text style={styles.sectionTitle}>مهام قيد التنفيذ</Text>
        </View>
        {pendingTasks.length === 0 ? (
          <View style={styles.quietCard}>
            <Ionicons name="sparkles-outline" size={20} color={COLORS.primary} />
            <Text style={styles.quietText}>ممتاز! أنجزت جميع مهامك الدراسية.</Text>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {pendingTasks.map((task) => {
              const sub = getSubjectById(task.subjectId);
              const meta = PRIORITY_META[task.priority];
              return (
                <TouchableOpacity
                  key={task.id}
                  style={styles.taskCard}
                  onPress={() => toggleTask(task.id)}
                >
                  <View style={[styles.prioDot, { backgroundColor: meta.color }]} />
                  <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <Text style={styles.taskTitle}>{task.title}</Text>
                    <Text style={styles.taskSub}>
                      {sub?.name || 'مهمة عامة'}
                      {task.dueDate ? ` • ${formatArabicDate(task.dueDate)}` : ''}
                    </Text>
                  </View>
                  <Ionicons name="ellipse-outline" size={22} color={COLORS.textMuted} />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function StatTile({
  icon,
  value,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.statTile} onPress={onPress} activeOpacity={0.8}>
      <Ionicons name={icon} size={18} color="#FFFFFF" />
      <Text style={styles.statVal}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    padding: 16,
    paddingBottom: 100,
    gap: 12,
  },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 22,
    padding: 18,
    gap: 16,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: 23,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  semesterText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 2,
  },
  searchShortcut: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  statTile: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  subjectsScroll: {
    gap: 10,
    paddingVertical: 2,
  },
  subjectChip: {
    width: 138,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderTopWidth: 4,
    alignItems: 'flex-end',
    gap: 6,
  },
  subjectIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'right',
    width: '100%',
  },
  subjectCode: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  emptyCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    padding: 16,
    borderRadius: 16,
  },
  emptyCardText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  quietCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quietText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  lectureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  accentBar: {
    width: 5,
    height: 40,
    borderRadius: 4,
  },
  timeBadge: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
  },
  timeText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  timeEnd: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  lectureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  lectureMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  examCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  countdownPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  countdownText: {
    fontSize: 12,
    fontWeight: '800',
  },
  examTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  examSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  prioDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  taskSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
