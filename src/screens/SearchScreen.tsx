import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, DEFAULT_TAGS, formatArabicDate, formatFileSize } from '../constants/theme';
import { useStudy } from '../context/StudyContext';
import { StudyFile, StudyNote } from '../types';
import { TagBadge } from '../components/TagBadge';
import { EmptyState } from '../components/EmptyState';
import { FileViewerModal } from '../components/FileViewerModal';
import { NoteEditorModal } from '../components/NoteEditorModal';

interface SearchScreenProps {
  onOpenSubject: (subjectId: string) => void;
}

export function SearchScreen({ onOpenSubject }: SearchScreenProps) {
  const {
    data,
    allTags,
    getSubjectById,
    updateFile,
    deleteFile,
    updateNote,
    deleteNote,
  } = useStudy();

  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<StudyFile | null>(null);
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);

  const availableTags = useMemo(
    () => Array.from(new Set([...DEFAULT_TAGS, ...allTags])),
    [allTags]
  );

  const q = query.trim().toLowerCase();

  const matchedSubjects = useMemo(() => {
    if (selectedTag) return [];
    if (!q) return [];
    return data.subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.professor.toLowerCase().includes(q)
    );
  }, [data.subjects, q, selectedTag]);

  const matchedFiles = useMemo(
    () =>
      data.files.filter((f) => {
        if (selectedTag && !f.tags.includes(selectedTag)) return false;
        if (!q) return true;
        return (
          f.title.toLowerCase().includes(q) ||
          f.originalName.toLowerCase().includes(q) ||
          (f.description || '').toLowerCase().includes(q) ||
          f.tags.some((t) => t.toLowerCase().includes(q))
        );
      }),
    [data.files, q, selectedTag]
  );

  const matchedNotes = useMemo(
    () =>
      data.notes.filter((n) => {
        if (selectedTag && !n.tags.includes(selectedTag)) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          (n.lectureNumber || '').toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
        );
      }),
    [data.notes, q, selectedTag]
  );

  const hasResults =
    matchedSubjects.length > 0 || matchedFiles.length > 0 || matchedNotes.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>البحث والوسوم</Text>
        <View style={styles.searchBox}>
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث في الملفات، الملاحظات، المواد..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
            textAlign="right"
          />
          <Ionicons name="search" size={20} color={COLORS.primary} />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagsRow}
        >
          <TagBadge
            label="الكل"
            selected={!selectedTag}
            onPress={() => setSelectedTag(null)}
          />
          {availableTags.map((tag) => (
            <TagBadge
              key={tag}
              label={tag}
              selected={selectedTag === tag}
              onPress={() => setSelectedTag((prev) => (prev === tag ? null : tag))}
            />
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {!hasResults ? (
          <EmptyState
            icon="search-outline"
            title="لا توجد نتائج مطابقة"
            subtitle="جرّب كلمة بحث أخرى أو غيّر الوسم المحدد."
          />
        ) : (
          <>
            {matchedSubjects.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>المواد ({matchedSubjects.length})</Text>
                {matchedSubjects.map((sub) => (
                  <TouchableOpacity
                    key={sub.id}
                    style={styles.resultRow}
                    onPress={() => onOpenSubject(sub.id)}
                  >
                    <Ionicons name="chevron-back" size={18} color={COLORS.textMuted} />
                    <View style={{ flex: 1, alignItems: 'flex-end', marginHorizontal: 10 }}>
                      <Text style={styles.resultTitle}>{sub.name}</Text>
                      <Text style={styles.resultSub}>
                        {[sub.code, sub.professor].filter(Boolean).join(' • ')}
                      </Text>
                    </View>
                    <View style={[styles.iconCircle, { backgroundColor: sub.color }]}>
                      <Ionicons
                        name={sub.icon as keyof typeof Ionicons.glyphMap}
                        size={18}
                        color="#FFFFFF"
                      />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            {matchedFiles.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>الملفات والصور ({matchedFiles.length})</Text>
                {matchedFiles.map((file) => {
                  const sub = getSubjectById(file.subjectId);
                  return (
                    <TouchableOpacity
                      key={file.id}
                      style={styles.resultRow}
                      onPress={() => setSelectedFile(file)}
                    >
                      <Ionicons name="chevron-back" size={18} color={COLORS.textMuted} />
                      <View style={{ flex: 1, alignItems: 'flex-end', marginHorizontal: 10 }}>
                        <Text style={styles.resultTitle} numberOfLines={1}>
                          {file.title}
                        </Text>
                        <Text style={styles.resultSub}>
                          {sub?.name || 'مادة'} • {formatFileSize(file.size)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.iconCircle,
                          {
                            backgroundColor:
                              file.category === 'pdf'
                                ? '#DC2626'
                                : file.category === 'image'
                                ? '#0EA5E9'
                                : COLORS.primary,
                          },
                        ]}
                      >
                        <Ionicons
                          name={
                            file.category === 'pdf'
                              ? 'document-text'
                              : file.category === 'image'
                              ? 'image'
                              : 'document-attach'
                          }
                          size={18}
                          color="#FFFFFF"
                        />
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}

            {matchedNotes.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>الملاحظات والملخصات ({matchedNotes.length})</Text>
                {matchedNotes.map((note) => {
                  const sub = getSubjectById(note.subjectId);
                  return (
                    <TouchableOpacity
                      key={note.id}
                      style={styles.noteRow}
                      onPress={() => setEditingNote(note)}
                    >
                      <View style={styles.noteTop}>
                        <Text style={styles.noteDate}>{formatArabicDate(note.updatedAt)}</Text>
                        <Text style={styles.resultTitle} numberOfLines={1}>
                          {note.title}
                        </Text>
                      </View>
                      <Text style={styles.noteSnippet} numberOfLines={2}>
                        {note.content}
                      </Text>
                      <View style={styles.noteFooter}>
                        <Text style={[styles.subjectLabel, { color: sub?.color || COLORS.primary }]}>
                          {sub?.name || 'مادة'}
                        </Text>
                        <View style={styles.miniTags}>
                          {note.tags.slice(0, 3).map((t) => (
                            <TagBadge key={t} label={t} color={sub?.color || COLORS.primary} />
                          ))}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <FileViewerModal
        visible={Boolean(selectedFile)}
        file={
          selectedFile ? data.files.find((f) => f.id === selectedFile.id) || selectedFile : null
        }
        subjectColor={getSubjectById(selectedFile?.subjectId)?.color}
        onClose={() => setSelectedFile(null)}
        onUpdate={updateFile}
        onDelete={deleteFile}
      />

      <NoteEditorModal
        visible={Boolean(editingNote)}
        subjectId={editingNote?.subjectId || ''}
        subjectColor={getSubjectById(editingNote?.subjectId)?.color}
        initialNote={editingNote}
        onClose={() => setEditingNote(null)}
        onSave={(input) => {
          if (editingNote) updateNote(editingNote.id, input);
        }}
        onDelete={editingNote ? () => deleteNote(editingNote.id) : undefined}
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
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'right',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  tagsRow: {
    gap: 7,
    paddingVertical: 2,
  },
  scroll: {
    padding: 16,
    paddingBottom: 100,
    gap: 16,
  },
  group: {
    gap: 8,
  },
  groupTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'right',
  },
  resultSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  noteRow: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  noteTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  noteDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  noteSnippet: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'right',
    lineHeight: 19,
  },
  noteFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  subjectLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  miniTags: {
    flexDirection: 'row-reverse',
    gap: 5,
  },
});
