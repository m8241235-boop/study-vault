import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DEFAULT_TAGS, formatArabicDate, formatFileSize } from '../constants/theme';
import { StudyFile } from '../types';
import { TagBadge } from './TagBadge';

interface FileViewerModalProps {
  visible: boolean;
  file: StudyFile | null;
  subjectColor?: string;
  onClose: () => void;
  onUpdate: (id: string, input: Partial<Pick<StudyFile, 'title' | 'tags' | 'description'>>) => void;
  onDelete: (id: string) => void;
}

export function FileViewerModal({
  visible,
  file,
  subjectColor = COLORS.primary,
  onClose,
  onUpdate,
  onDelete,
}: FileViewerModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (file && visible) {
      setTitle(file.title);
      setDescription(file.description || '');
      setTags(file.tags || []);
      setEditing(false);
    }
  }, [file, visible]);

  if (!file) return null;

  const handleOpenOrShare = async () => {
    try {
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        Alert.alert('تنبيه', 'مشاركة الملفات غير متاحة على هذا الجهاز حالياً.');
        return;
      }
      await Sharing.shareAsync(file.uri, {
        mimeType: file.mimeType || undefined,
        dialogTitle: file.title,
      });
    } catch {
      Alert.alert('تعذر الفتح', 'حدث خطأ أثناء محاولة فتح أو مشاركة الملف.');
    }
  };

  const toggleTag = (tag: string) => {
    const updated = tags.includes(tag)
      ? tags.filter((t) => t !== tag)
      : [...tags, tag];
    setTags(updated);
    onUpdate(file.id, { tags: updated });
  };

  const handleSaveMeta = () => {
    onUpdate(file.id, {
      title: title.trim() || file.originalName,
      description: description.trim() || undefined,
      tags,
    });
    setEditing(false);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <Ionicons name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {file.title}
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => setEditing((e) => !e)} style={styles.iconBtn}>
              <Ionicons
                name={editing ? 'checkmark' : 'create-outline'}
                size={20}
                color={editing ? COLORS.success : COLORS.textSecondary}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                Alert.alert('حذف الملف', `هل تريد حذف "${file.title}" نهائياً من الجهاز؟`, [
                  { text: 'إلغاء', style: 'cancel' },
                  {
                    text: 'حذف',
                    style: 'destructive',
                    onPress: () => {
                      onDelete(file.id);
                      onClose();
                    },
                  },
                ])
              }
              style={[styles.iconBtn, { backgroundColor: COLORS.dangerLight }]}
            >
              <Ionicons name="trash-outline" size={19} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          {file.category === 'image' ? (
            <View style={styles.imageBox}>
              <Image
                source={{ uri: file.uri }}
                style={styles.image}
                resizeMode="contain"
              />
            </View>
          ) : (
            <View style={styles.docPreview}>
              <View style={[styles.docIconCircle, { backgroundColor: `${subjectColor}18` }]}>
                <Ionicons
                  name={file.category === 'pdf' ? 'document-text' : 'document-attach'}
                  size={52}
                  color={file.category === 'pdf' ? '#DC2626' : subjectColor}
                />
              </View>
              <Text style={styles.docName}>{file.originalName}</Text>
              <Text style={styles.docMeta}>
                {file.category === 'pdf' ? 'ملف PDF' : 'مستند'} • {formatFileSize(file.size)}
              </Text>
              <TouchableOpacity
                style={[styles.openBtn, { backgroundColor: subjectColor }]}
                onPress={handleOpenOrShare}
              >
                <Ionicons name="open-outline" size={20} color="#FFFFFF" />
                <Text style={styles.openBtnText}>فتح / مشاركة الملف</Text>
              </TouchableOpacity>
              <Text style={styles.hint}>
                الملف محفوظ محلياً داخل التطبيق ويعمل بدون إنترنت. اضغط «فتح» لعرضه بقارئ PDF أو مشاركته.
              </Text>
            </View>
          )}

          <View style={styles.infoCard}>
            {editing ? (
              <>
                <Text style={styles.label}>عنوان الملف</Text>
                <TextInput
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                  textAlign="right"
                />
                <Text style={styles.label}>وصف / ملاحظة قصيرة</Text>
                <TextInput
                  style={[styles.input, { minHeight: 70 }]}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  placeholder="أضف وصفاً يساعدك على تذكر محتوى الملف..."
                  placeholderTextColor={COLORS.textMuted}
                  textAlign="right"
                />
                <TouchableOpacity
                  style={[styles.saveMetaBtn, { backgroundColor: subjectColor }]}
                  onPress={handleSaveMeta}
                >
                  <Text style={styles.saveMetaText}>حفظ التفاصيل</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.metaRow}>
                  <Text style={styles.metaValue}>{file.originalName}</Text>
                  <Text style={styles.metaLabel}>اسم الملف</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaValue}>{formatFileSize(file.size)}</Text>
                  <Text style={styles.metaLabel}>الحجم</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaValue}>{formatArabicDate(file.createdAt)}</Text>
                  <Text style={styles.metaLabel}>تاريخ الإضافة</Text>
                </View>
                {file.description ? (
                  <View style={{ marginTop: 8 }}>
                    <Text style={styles.metaLabel}>الوصف</Text>
                    <Text style={styles.descText}>{file.description}</Text>
                  </View>
                ) : null}
              </>
            )}

            <Text style={[styles.metaLabel, { marginTop: 12, marginBottom: 8 }]}>الوسوم</Text>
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
          </View>

          {file.category === 'image' ? (
            <TouchableOpacity style={styles.shareSecondary} onPress={handleOpenOrShare}>
              <Ionicons name="share-outline" size={19} color={COLORS.primary} />
              <Text style={styles.shareSecondaryText}>مشاركة الصورة</Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </View>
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
    gap: 10,
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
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
    gap: 14,
    paddingBottom: 40,
  },
  imageBox: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    overflow: 'hidden',
    height: 360,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  docPreview: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  docIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  docName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  docMeta: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 18,
  },
  openBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 14,
  },
  openBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  hint: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 19,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceAlt,
  },
  metaLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    textAlign: 'right',
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    maxWidth: '65%',
  },
  descText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
    textAlign: 'right',
    marginTop: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  saveMetaBtn: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveMetaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  tagsWrap: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  shareSecondary: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 13,
    borderRadius: 14,
  },
  shareSecondaryText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});
