import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  COLORS,
  DAY_NAME_BY_INDEX,
  PRIORITY_META,
  SCHEDULE_TYPE_LABEL,
  detectFileCategory,
  formatArabicDate,
  formatFileSize,
  getCountdownLabel,
} from '../constants/theme';
import { useStudy } from '../context/StudyContext';
import { persistLocalFile } from '../storage/localStorage';
import { StudyFile, StudyNote } from '../types';
import { EmptyState } from '../components/EmptyState';
import { TagBadge } from '../components/TagBadge';
import { NoteEditorModal } from '../components/NoteEditorModal';
import { FileViewerModal } from '../components/FileViewerModal';
import { SubjectModal } from '../components/SubjectModal';
import { AddTaskModal } from '../components/AddTaskModal';

type DetailTab = 'files' | 'notes' | 'tasks' | 'info';

interface SubjectDetailScreenProps {
  subjectId: string;
  onBack: () => void;
}

export function SubjectDetailScreen({ subjectId, onBack }: SubjectDetailScreenProps) {
  const {
    data,
    getSubjectById,
    updateSubject,
    deleteSubject,
    addFile,
    updateFile,
    deleteFile,
    addNote,
    updateNote,
    togglePinNote,
    deleteNote,
    addTask,
    toggleTask,
    deleteTask,
  } = useStudy();

  const subject = getSubjectById(subjectId);
  const [tab, setTab] = useState<DetailTab>('files');
  const [fileFilter, setFileFilter] = useState<'all' | 'pdf' | 'image'>('all');

  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);
  const [selectedFile, setSelectedFile] = useState<StudyFile | null>(null);
  const [editSubjectVisible, setEditSubjectVisible] = useState(false);
  const [taskModalVisible, setTaskModalVisible] = useState(false);

  const subjectFiles = useMemo(() => {
    const all = data.files.filter((f) => f.subjectId === subjectId);
    if (fileFilter === 'all') return all;
    if (fileFilter === 'pdf') return all.filter((f) => f.category === 'pdf' || f.category === 'doc');
    return all.filter((f) => f.category === 'image');
  }, [data.files, subjectId, fileFilter]);

  const subjectNotes = useMemo(
    () =>
      data.notes
        .filter((n) => n.subjectId === subjectId)
        .sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        }),
    [data.notes, subjectId]
  );

  const subjectTasks = useMemo(
    () => data.tasks.filter((t) => t.subjectId === subjectId),
    [data.tasks, subjectId]
  );

  const subjectSchedule = useMemo(
    () => data.schedule.filter((s) => s.subjectId === subjectId),
    [data.schedule, subjectId]
  );

  const subjectExams = useMemo(
    () => data.exams.filter((e) => e.subjectId === subjectId),
    [data.exams, subjectId]
  );

  if (!subject) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Text style={{ fontSize: 16, color: COLORS.textSecondary, marginBottom: 12 }}>
          لم يتم العثور على هذه المادة
        </Text>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={{ color: COLORS.primary, fontWeight: '700' }}>العودة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const permanentUri = await persistLocalFile(asset.uri, asset.name);
      const category = detectFileCategory(asset.name, asset.mimeType || '');
      addFile({
        subjectId,
        title: asset.name.replace(/\.[^/.]+$/, ''),
        originalName: asset.name,
        uri: permanentUri,
        mimeType: asset.mimeType || 'application/octet-stream',
        size: asset.size || 0,
        category,
        tags: category === 'pdf' ? ['محاضرة'] : [],
      });
    } catch {
      Alert.alert('خطأ', 'تعذر إضافة الملف. حاول مرة أخرى.');
    }
  };

  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('إذن مطلوب', 'نحتاج إذن الوصول لمعرض الصور لإضافة صور المحاضرات.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const fileName = asset.fileName || `image_${Date.now()}.jpg`;
      const permanentUri = await persistLocalFile(asset.uri, fileName);
      addFile({
        subjectId,
        title: `صورة ${new Date().toLocaleDateString('ar-EG')}`,
        originalName: fileName,
        uri: permanentUri,
        mimeType: asset.mimeType || 'image/jpeg',
        size: asset.fileSize || 0,
        category: 'image',
        tags: ['محاضرة'],
      });
    } catch {
      Alert.alert('خطأ', 'تعذر اختيار الصورة.');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('إذن مطلوب', 'نحتاج إذن الكاميرا لتصوير السبورة أو الملخصات.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        quality: 0.85,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const fileName = `capture_${Date.now()}.jpg`;
      const permanentUri = await persistLocalFile(asset.uri, fileName);
      addFile({
        subjectId,
        title: `لقطة ${new Date().toLocaleDateString('ar-EG')}`,
        originalName: fileName,
        uri: permanentUri,
        mimeType: asset.mimeType || 'image/jpeg',
        size: asset.fileSize || 0,
        category: 'image',
        tags: ['محاضرة'],
      });
    } catch {
      Alert.alert('خطأ', 'تعذر فتح الكاميرا على هذا الجهاز.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Hero Header */}
      <View style={[styles.hero, { backgroundColor: subject.color }]}>
        <View style={styles.heroTop}>
          <TouchableOpacity onPress={() => setEditSubjectVisible(true)} style={styles.heroIconBtn}>
            <Ionicons name="create-outline" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={onBack} style={styles.heroIconBtn}>
            <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.heroInfo}>
          <View style={styles.heroBadge}>
            <Ionicons name={subject.icon as keyof typeof Ionicons.glyphMap} size={26} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Text style={styles.heroTitle}>{subject.name}</Text>
            <Text style={styles.heroSub}>
              {[subject.code, subject.professor, subject.room].filter(Boolean).join(' • ') ||
                'مادة دراسية'}
            </Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabsBar}>
        {([
          { id: 'info', label: 'المعلومات', icon: 'information-circle-outline' },
          { id: 'tasks', label: 'المهام', icon: 'checkbox-outline' },
          { id: 'notes', label: 'الملخصات', icon: 'create-outline' },
          { id: 'files', label: 'الملفات والصور', icon: 'folder-open-outline' },
        ] as const).map((t) => {
          const active = tab === t.id;
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => setTab(t.id)}
              style={[styles.tabBtn, active && { borderBottomColor: subject.color, borderBottomWidth: 3 }]}
            >
              <Text style={[styles.tabText, active && { color: subject.color, fontWeight: '800' }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {tab === 'files' ? (
          <>
            {/* Quick Upload Actions */}
            <View style={styles.uploadRow}>
              <TouchableOpacity
                style={[styles.uploadBtn, { borderColor: '#DC262633', backgroundColor: '#FEF2F2' }]}
                onPress={handlePickDocument}
              >
                <Ionicons name="document-text-outline" size={22} color="#DC2626" />
                <Text style={[styles.uploadLabel, { color: '#DC2626' }]}>ملف PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.uploadBtn, { borderColor: '#0EA5E933', backgroundColor: '#F0F9FF' }]}
                onPress={handlePickImage}
              >
                <Ionicons name="images-outline" size={22} color="#0EA5E9" />
                <Text style={[styles.uploadLabel, { color: '#0EA5E9' }]}>من المعرض</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.uploadBtn, { borderColor: '#10B98133', backgroundColor: '#ECFDF5' }]}
                onPress={handleTakePhoto}
              >
                <Ionicons name="camera-outline" size={22} color="#10B981" />
                <Text style={[styles.uploadLabel, { color: '#10B981' }]}>تصوير</Text>
              </TouchableOpacity>
            </View>

            {/* Filter Chips */}
            <View style={styles.filterRow}>
              {([
                { id: 'all', label: 'الكل' },
                { id: 'pdf', label: 'PDF ومستندات' },
                { id: 'image', label: 'الصور' },
              ] as const).map((f) => (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => setFileFilter(f.id)}
                  style={[
                    styles.filterChip,
                    fileFilter === f.id && { backgroundColor: subject.color },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      fileFilter === f.id && { color: '#FFFFFF' },
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {subjectFiles.length === 0 ? (
              <EmptyState
                icon="folder-open-outline"
                title="لا توجد ملفات أو صور بعد"
                subtitle="أضف ملفات PDF أو مستندات أو صوّر السبورة والمحاضرات ليتم حفظها على جهازك وتعمل بدون إنترنت."
              />
            ) : (
              <View style={{ gap: 10 }}>
                {subjectFiles.map((file) => (
                  <TouchableOpacity
                    key={file.id}
                    style={styles.fileCard}
                    activeOpacity={0.85}
                    onPress={() => setSelectedFile(file)}
                  >
                    <Ionicons name="chevron-back" size={18} color={COLORS.textMuted} />
                    <View style={{ flex: 1, alignItems: 'flex-end', marginHorizontal: 10 }}>
                      <Text style={styles.fileTitle} numberOfLines={1}>
                        {file.title}
                      </Text>
                      <Text style={styles.fileMeta}>
                        {formatArabicDate(file.createdAt)} • {formatFileSize(file.size)}
                      </Text>
                      {file.tags.length > 0 ? (
                        <View style={styles.tagsInline}>
                          {file.tags.slice(0, 3).map((tag) => (
                            <TagBadge
                              key={tag}
                              label={tag}
                              color={subject.color}
                              bgColor={`${subject.color}15`}
                            />
                          ))}
                        </View>
                      ) : null}
                    </View>
                    {file.category === 'image' ? (
                      <Image source={{ uri: file.uri }} style={styles.fileThumb} />
                    ) : (
                      <View
                        style={[
                          styles.fileIconBox,
                          {
                            backgroundColor:
                              file.category === 'pdf' ? '#FEF2F2' : COLORS.primaryLight,
                          },
                        ]}
                      >
                        <Ionicons
                          name={file.category === 'pdf' ? 'document-text' : 'document-attach'}
                          size={24}
                          color={file.category === 'pdf' ? '#DC2626' : COLORS.primary}
                        />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        ) : null}

        {tab === 'notes' ? (
          <>
            <TouchableOpacity
              style={[styles.primaryAction, { backgroundColor: subject.color }]}
              onPress={() => {
                setEditingNote(null);
                setNoteModalVisible(true);
              }}
            >
              <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.primaryActionText}>كتابة ملاحظة أو ملخص جديد</Text>
            </TouchableOpacity>

            {subjectNotes.length === 0 ? (
              <EmptyState
                icon="create-outline"
                title="لا توجد ملاحظات بعد"
                subtitle="دوّن أهم نقاط المحاضرة والقوانين والملخصات لتراجعها بسرعة قبل الامتحان."
              />
            ) : (
              subjectNotes.map((note) => (
                <TouchableOpacity
                  key={note.id}
                  style={styles.noteCard}
                  activeOpacity={0.85}
                  onPress={() => {
                    setEditingNote(note);
                    setNoteModalVisible(true);
                  }}
                >
                  <View style={styles.noteHeader}>
                    <TouchableOpacity onPress={() => togglePinNote(note.id)} hitSlop={8}>
                      <Ionicons
                        name={note.isPinned ? 'pin' : 'pin-outline'}
                        size={18}
                        color={note.isPinned ? COLORS.warning : COLORS.textMuted}
                      />
                    </TouchableOpacity>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                      <Text style={styles.noteTitle}>{note.title}</Text>
                      {note.lectureNumber ? (
                        <Text style={[styles.noteLecture, { color: subject.color }]}>
                          {note.lectureNumber}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                  <Text style={styles.noteSnippet} numberOfLines={3}>
                    {note.content}
                  </Text>
                  <View style={styles.noteFooter}>
                    <Text style={styles.noteDate}>{formatArabicDate(note.updatedAt)}</Text>
                    <View style={styles.tagsInline}>
                      {note.tags.slice(0, 3).map((tag) => (
                        <TagBadge
                          key={tag}
                          label={tag}
                          color={subject.color}
                          bgColor={`${subject.color}14`}
                        />
                      ))}
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        ) : null}

        {tab === 'tasks' ? (
          <>
            <TouchableOpacity
              style={[styles.primaryAction, { backgroundColor: subject.color }]}
              onPress={() => setTaskModalVisible(true)}
            >
              <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.primaryActionText}>إضافة مهمة لهذه المادة</Text>
            </TouchableOpacity>

            {subjectTasks.length === 0 ? (
              <EmptyState
                icon="checkbox-outline"
                title="لا توجد مهام حالياً"
                subtitle="أضف الواجبات والشيتات والمهام المطلوبة لهذه المادة."
              />
            ) : (
              subjectTasks.map((task) => {
                const meta = PRIORITY_META[task.priority];
                return (
                  <View key={task.id} style={styles.taskRow}>
                    <TouchableOpacity onPress={() => deleteTask(task.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}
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
                            styles.taskTitle,
                            task.completed && {
                              textDecorationLine: 'line-through',
                              color: COLORS.textMuted,
                            },
                          ]}
                        >
                          {task.title}
                        </Text>
                        <View style={{ flexDirection: 'row-reverse', gap: 6, marginTop: 4 }}>
                          <View style={[styles.prioPill, { backgroundColor: meta.bg }]}>
                            <Text style={[styles.prioText, { color: meta.color }]}>
                              {meta.label}
                            </Text>
                          </View>
                          {task.dueDate ? (
                            <Text style={styles.taskDate}>{formatArabicDate(task.dueDate)}</Text>
                          ) : null}
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </>
        ) : null}

        {tab === 'info' ? (
          <View style={{ gap: 12 }}>
            <View style={styles.infoCard}>
              <Text style={styles.infoSectionTitle}>بيانات المادة</Text>
              <InfoRow label="اسم المادة" value={subject.name} />
              <InfoRow label="كود المادة" value={subject.code || '—'} />
              <InfoRow label="الدكتور / المحاضر" value={subject.professor || '—'} />
              <InfoRow label="القاعة الافتراضية" value={subject.room || '—'} />
              <InfoRow label="عدد الساعات المعتمدة" value={`${subject.creditHours} ساعات`} />
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoSectionTitle}>مواعيد المحاضرات الأسبوعية</Text>
              {subjectSchedule.length === 0 ? (
                <Text style={styles.emptyInfoText}>لم يتم إضافة مواعيد لهذه المادة في الجدول.</Text>
              ) : (
                subjectSchedule.map((sc) => (
                  <InfoRow
                    key={sc.id}
                    label={`${DAY_NAME_BY_INDEX[sc.dayOfWeek]} (${SCHEDULE_TYPE_LABEL[sc.type]})`}
                    value={`${sc.startTime} - ${sc.endTime}${sc.room ? ` • ${sc.room}` : ''}`}
                  />
                ))
              )}
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoSectionTitle}>الامتحانات القادمة</Text>
              {subjectExams.length === 0 ? (
                <Text style={styles.emptyInfoText}>لا توجد امتحانات مسجلة لهذه المادة.</Text>
              ) : (
                subjectExams.map((ex) => {
                  const cd = getCountdownLabel(ex.date);
                  return (
                    <InfoRow
                      key={ex.id}
                      label={ex.title}
                      value={`${formatArabicDate(ex.date)} (${cd.label})`}
                    />
                  );
                })
              )}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <NoteEditorModal
        visible={noteModalVisible}
        onClose={() => setNoteModalVisible(false)}
        subjectId={subjectId}
        subjectColor={subject.color}
        initialNote={editingNote}
        onSave={(input) => {
          if (editingNote) updateNote(editingNote.id, input);
          else addNote(input);
        }}
        onDelete={editingNote ? () => deleteNote(editingNote.id) : undefined}
      />

      <FileViewerModal
        visible={Boolean(selectedFile)}
        file={
          selectedFile ? data.files.find((f) => f.id === selectedFile.id) || selectedFile : null
        }
        subjectColor={subject.color}
        onClose={() => setSelectedFile(null)}
        onUpdate={updateFile}
        onDelete={deleteFile}
      />

      <SubjectModal
        visible={editSubjectVisible}
        onClose={() => setEditSubjectVisible(false)}
        semesterId={subject.semesterId}
        initialSubject={subject}
        onSave={(input) => updateSubject(subject.id, input)}
        onDelete={() => {
          deleteSubject(subject.id);
          onBack();
        }}
      />

      <AddTaskModal
        visible={taskModalVisible}
        onClose={() => setTaskModalVisible(false)}
        subjects={[subject]}
        defaultSubjectId={subject.id}
        onSave={addTask}
      />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoValue}>{value}</Text>
      <Text style={styles.infoLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  backBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
  },
  hero: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heroIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInfo: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
  },
  heroBadge: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'right',
  },
  heroSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
    marginTop: 3,
    textAlign: 'right',
  },
  tabsBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 13,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  scroll: {
    padding: 16,
    paddingBottom: 100,
    gap: 12,
  },
  uploadRow: {
    flexDirection: 'row-reverse',
    gap: 10,
  },
  uploadBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  uploadLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fileThumb: {
    width: 54,
    height: 54,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
  },
  fileIconBox: {
    width: 54,
    height: 54,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  fileMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tagsInline: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 6,
  },
  primaryAction: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  noteCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'right',
  },
  noteLecture: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  noteSnippet: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    textAlign: 'right',
  },
  noteFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  noteDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'right',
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
  taskDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    alignSelf: 'center',
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceAlt,
  },
  infoLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '700',
    maxWidth: '60%',
    textAlign: 'left',
  },
  emptyInfoText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'right',
  },
});
