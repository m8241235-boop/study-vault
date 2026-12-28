import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DEFAULT_TAGS } from '../constants/theme';
import { StudyNote } from '../types';
import { TagBadge } from './TagBadge';

interface NoteEditorModalProps {
  visible: boolean;
  onClose: () => void;
  subjectId: string;
  subjectColor?: string;
  initialNote?: StudyNote | null;
  onSave: (data: Omit<StudyNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDelete?: () => void;
}

export function NoteEditorModal({
  visible,
  onClose,
  subjectId,
  subjectColor = COLORS.primary,
  initialNote,
  onSave,
  onDelete,
}: NoteEditorModalProps) {
  const [title, setTitle] = useState('');
  const [lectureNumber, setLectureNumber] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    if (visible) {
      if (initialNote) {
        setTitle(initialNote.title);
        setLectureNumber(initialNote.lectureNumber || '');
        setContent(initialNote.content);
        setTags(initialNote.tags || []);
        setIsPinned(initialNote.isPinned);
      } else {
        setTitle('');
        setLectureNumber('');
        setContent('');
        setTags(['ملخص']);
        setIsPinned(false);
      }
      setCustomTag('');
    }
  }, [visible, initialNote]);

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const cleaned = customTag.trim().replace(/^#/, '');
    if (!cleaned) return;
    if (!tags.includes(cleaned)) setTags((prev) => [...prev, cleaned]);
    setCustomTag('');
  };

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('تنبيه', 'اكتب عنواناً أو محتوى للملاحظة أولاً');
      return;
    }
    onSave({
      subjectId: initialNote?.subjectId || subjectId,
      title: title.trim() || 'ملاحظة بدون عنوان',
      content: content.trim(),
      lectureNumber: lectureNumber.trim() || undefined,
      tags,
      isPinned,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {initialNote ? 'تعديل الملاحظة' : 'ملاحظة / ملخص جديد'}
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => setIsPinned((p) => !p)}
              style={[
                styles.iconBtn,
                isPinned && { backgroundColor: COLORS.warningLight },
              ]}
            >
              <Ionicons
                name={isPinned ? 'pin' : 'pin-outline'}
                size={20}
                color={isPinned ? COLORS.warning : COLORS.textSecondary}
              />
            </TouchableOpacity>
            {initialNote && onDelete ? (
              <TouchableOpacity
                onPress={() =>
                  Alert.alert('حذف الملاحظة', 'هل تريد حذف هذه الملاحظة نهائياً؟', [
                    { text: 'إلغاء', style: 'cancel' },
                    {
                      text: 'حذف',
                      style: 'destructive',
                      onPress: () => {
                        onDelete();
                        onClose();
                      },
                    },
                  ])
                }
                style={[styles.iconBtn, { backgroundColor: COLORS.dangerLight }]}
              >
                <Ionicons name="trash-outline" size={19} color={COLORS.danger} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <TextInput
            style={styles.titleInput}
            placeholder="عنوان الملاحظة أو الملخص..."
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={setTitle}
            textAlign="right"
          />

          <TextInput
            style={styles.lectureInput}
            placeholder="رقم المحاضرة (اختياري، مثال: محاضرة 5)"
            placeholderTextColor={COLORS.textMuted}
            value={lectureNumber}
            onChangeText={setLectureNumber}
            textAlign="right"
          />

          <TextInput
            style={styles.contentInput}
            placeholder="اكتب ملاحظاتك، القوانين، النقاط المهمة أو ملخص المحاضرة هنا..."
            placeholderTextColor={COLORS.textMuted}
            value={content}
            onChangeText={setContent}
            multiline
            textAlign="right"
            textAlignVertical="top"
          />

          <Text style={styles.sectionTitle}>الوسوم (Tags)</Text>
          <View style={styles.tagsWrap}>
            {Array.from(new Set([...DEFAULT_TAGS, ...tags])).map((t) => (
              <TagBadge
                key={t}
                label={t}
                color={subjectColor}
                bgColor={COLORS.surfaceAlt}
                selected={tags.includes(t)}
                onPress={() => toggleTag(t)}
              />
            ))}
          </View>

          <View style={styles.addTagRow}>
            <TouchableOpacity
              onPress={addCustomTag}
              style={[styles.addTagBtn, { backgroundColor: subjectColor }]}
            >
              <Text style={styles.addTagBtnText}>إضافة وسم</Text>
            </TouchableOpacity>
            <TextInput
              style={styles.tagInput}
              placeholder="وسم مخصص..."
              placeholderTextColor={COLORS.textMuted}
              value={customTag}
              onChangeText={setCustomTag}
              textAlign="right"
              onSubmitEditing={addCustomTag}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: subjectColor }]}
            onPress={handleSave}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
            <Text style={styles.saveBtnText}>حفظ الملاحظة</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === 'ios' ? 50 : 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 16,
    gap: 12,
  },
  titleInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lectureInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  contentInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.text,
    minHeight: 220,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  tagsWrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  addTagRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  tagInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 14,
    color: COLORS.text,
  },
  addTagBtn: {
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTagBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  saveBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
