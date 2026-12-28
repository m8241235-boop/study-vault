import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ARABIC_DAYS,
  COLORS,
  PRIORITY_META,
  SCHEDULE_TYPE_LABEL,
  formatArabicDate,
  getCountdownLabel,
} from '../constants/theme';
import { useStudy } from '../context/StudyContext';
import { EmptyState } from '../components/EmptyState';
import { AddScheduleModal } from '../components/AddScheduleModal';
import { AddExamModal } from '../components/AddExamModal';
import { AddTaskModal } from '../components/AddTaskModal';

type SubTab = 'schedule' | 'exams' | 'tasks';

export function ScheduleScreen() {
  const {
    data,
    activeSubjects,
    getSubjectById,
    addScheduleItem,
    deleteScheduleItem,
    addExam,
    deleteExam,
    addTask,
    toggleTask,
    deleteTask,
  } = useStudy();

  const [subTab, setSubTab] = useState<SubTab>('schedule');
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDay());

  const [scheduleModal, setScheduleModal] = useState(false);
  const [examModal, setExamModal] = useState(false);
  const [taskModal, setTaskModal] = useState(false);

  const dayItems = useMemo(
    () =>
      data.schedule
        .filter((s) => s.dayOfWeek === selectedDay)
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [data.schedule, selectedDay]
  );

  const sortedExams = useMemo(
    () => [...data.exams].sort((a, b) => a.date.localeCompare(b.date)),
    [data.exams]
  );

  const sortedTasks = useMemo(
    () =>
      [...data.tasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }),
    [data.tasks]
  );

  const handleAddPress = () => {
    if (subTab === 'schedule') setScheduleModal(true);
    else if (subTab === 'exams') setExamModal(true);
    else setTaskModal(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.addBtn} onPress={handleAddPress}>
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>الجدول والمهام</Text>
      </View>

      {/* Segmented Control */}
      <View style={styles.segmentWrap}>
        <View style={styles.segmentBar}>
          {([
            { id: 'tasks', label: 'المهام' },
            { id: 'exams', label: 'الامتحانات' },
            { id: 'schedule', label: 'الأسبوع' },
          ] as const).map((item) => {
            const active = subTab === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setSubTab(item.id)}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {subTab === 'schedule' ? (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.daysScroll}
          >
            {ARABIC_DAYS.map((day) => {
              const active = selectedDay === day.index;
              const count = data.schedule.filter((s) => s.dayOfWeek === day.index).length;
              return (
                <TouchableOpacity
                  key={day.index}
                  onPress={() => setSelectedDay(day.index)}
                  style={[styles.dayCard, active && styles.dayCardActive]}
                >
                  <Text style={[styles.dayText, active && { color: '#FFFFFF' }]}>
                    {day.short}
                  </Text>
                  <View
                    style={[
                      styles.dayBadge,
                      active && { backgroundColor: 'rgba(255,255,255,0.25)' },
                    ]}
                  >
                    <Text style={[styles.dayCount, active && { color: '#FFFFFF' }]}>
                      {count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {dayItems.length === 0 ? (
              <EmptyState
                icon="calendar-outline"
                title="لا توجد محاضرات في هذا اليوم"
                subtitle="أضف محاضراتك ومعاملك وسكاشنك لتتابع جدولك الأسبوعي بسهولة."
                actionLabel="إضافة موعد"
                onAction={() => setScheduleModal(true)}
              />
            ) : (
              dayItems.map((sc) => {
                const sub = getSubjectById(sc.subjectId);
                return (
                  <View key={sc.id} style={styles.scheduleCard}>
                    <TouchableOpacity
                      onPress={() => deleteScheduleItem(sc.id)}
                      hitSlop={8}
                      style={{ padding: 4 }}
                    >
                      <Ionicons name="trash-outline" size={18} color={COLORS.textMuted} />
                    </TouchableOpacity>
                    <View style={styles.timeCol}>
                      <Text style={styles.timeStart}>{sc.startTime}</Text>
                      <Text style={styles.timeEnd}>{sc.endTime}</Text>
                    </View>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Text style={styles.cardTitle}>{sub?.name || 'مادة'}</Text>
                      <Text style={styles.cardSub}>
                        {SCHEDULE_TYPE_LABEL[sc.type]}
                        {sc.room ? ` • ${sc.room}` : ''}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.colorStripe,
                        { backgroundColor: sub?.color || COLORS.primary },
                      ]}
                    />
                  </View>
                );
              })
            )}
          </ScrollView>
        </>
      ) : null}

      {subTab === 'exams' ? (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {sortedExams.length === 0 ? (
            <EmptyState
              icon="alarm-outline"
              title="لا توجد امتحانات مسجلة"
              subtitle="أضف مواعيد الكويزات والميدترم والفاينال مع عدّاد الأيام المتبقية."
              actionLabel="إضافة امتحان"
              onAction={() => setExamModal(true)}
            />
          ) : (
            sortedExams.map((ex) => {
              const sub = getSubjectById(ex.subjectId);
              const cd = getCountdownLabel(ex.date);
              return (
                <View key={ex.id} style={styles.examCard}>
                  <View style={styles.examTop}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <TouchableOpacity onPress={() => deleteExam(ex.id)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={18} color={COLORS.textMuted} />
                      </TouchableOpacity>
                      <View
                        style={[
                          styles.cdBadge,
                          {
                            backgroundColor: cd.urgent
                              ? COLORS.dangerLight
                              : COLORS.primaryLight,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.cdText,
                            { color: cd.urgent ? COLORS.danger : COLORS.primary },
                          ]}
                        >
                          {cd.label}
                        </Text>
                      </View>
                    </View>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Text style={styles.cardTitle}>{ex.title}</Text>
                      <Text style={[styles.examSubject, { color: sub?.color || COLORS.primary }]}>
                        {sub?.name || 'مادة'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.examMetaRow}>
                    <Text style={styles.examMetaText}>
                      {formatArabicDate(ex.date)} • {ex.time}
                      {ex.room ? ` • ${ex.room}` : ''}
                    </Text>
                  </View>
                  {ex.notes ? <Text style={styles.examNotes}>{ex.notes}</Text> : null}
                </View>
              );
            })
          )}
        </ScrollView>
      ) : null}

      {subTab === 'tasks' ? (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {sortedTasks.length === 0 ? (
            <EmptyState
              icon="checkbox-outline"
              title="قائمة المهام فارغة"
              subtitle="أضف واجباتك والشيتات والمهام المطلوبة وتابع إنجازها."
              actionLabel="إضافة مهمة"
              onAction={() => setTaskModal(true)}
            />
          ) : (
            sortedTasks.map((task) => {
              const sub = getSubjectById(task.subjectId);
              const meta = PRIORITY_META[task.priority];
              return (
                <View key={task.id} style={styles.taskCard}>
                  <TouchableOpacity onPress={() => deleteTask(task.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color={COLORS.textMuted} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      flexDirection: 'row-reverse',
                      alignItems: 'center',
                      gap: 10,
                    }}
                    onPress={() => toggleTask(task.id)}
                  >
                    <Ionicons
                      name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
                      size={24}
                      color={task.completed ? COLORS.success : COLORS.textMuted}
                    />
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Text
                        style={[
                          styles.cardTitle,
                          task.completed && {
                            textDecorationLine: 'line-through',
                            color: COLORS.textMuted,
                          },
                        ]}
                      >
                        {task.title}
                      </Text>
                      <View style={styles.taskBadges}>
                        <View style={[styles.prioPill, { backgroundColor: meta.bg }]}>
                          <Text style={[styles.prioText, { color: meta.color }]}>
                            {meta.label}
                          </Text>
                        </View>
                        {sub ? (
                          <View
                            style={[
                              styles.prioPill,
                              { backgroundColor: `${sub.color}18` },
                            ]}
                          >
                            <Text style={[styles.prioText, { color: sub.color }]}>
                              {sub.name}
                            </Text>
                          </View>
                        ) : null}
                        {task.dueDate ? (
                          <Text style={styles.dueText}>{formatArabicDate(task.dueDate)}</Text>
                        ) : null}
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </ScrollView>
      ) : null}

      <AddScheduleModal
        visible={scheduleModal}
        onClose={() => setScheduleModal(false)}
        subjects={activeSubjects.length ? activeSubjects : data.subjects}
        onSave={addScheduleItem}
      />
      <AddExamModal
        visible={examModal}
        onClose={() => setExamModal(false)}
        subjects={activeSubjects.length ? activeSubjects : data.subjects}
        onSave={addExam}
      />
      <AddTaskModal
        visible={taskModal}
        onClose={() => setTaskModal(false)}
        subjects={activeSubjects.length ? activeSubjects : data.subjects}
        onSave={addTask}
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
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  segmentBar: {
    flexDirection: 'row',
    backgroundColor: '#E8ECF4',
    borderRadius: 14,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: COLORS.surface,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  segmentTextActive: {
    color: COLORS.primary,
  },
  daysScroll: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    maxHeight: 82,
  },
  dayCard: {
    width: 60,
    height: 64,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  dayBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: COLORS.surfaceAlt,
  },
  dayCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  scroll: {
    padding: 16,
    paddingBottom: 100,
    gap: 10,
  },
  scheduleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  colorStripe: {
    width: 5,
    height: 44,
    borderRadius: 4,
  },
  timeCol: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: 'center',
  },
  timeStart: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },
  timeEnd: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'right',
  },
  cardSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  examCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  examTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  cdBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  cdText: {
    fontSize: 12,
    fontWeight: '800',
  },
  examSubject: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  examMetaRow: {
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceAlt,
  },
  examMetaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'right',
    fontWeight: '600',
  },
  examNotes: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'right',
    lineHeight: 18,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  taskBadges: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
    alignItems: 'center',
  },
  prioPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  prioText: {
    fontSize: 11,
    fontWeight: '700',
  },
  dueText: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
