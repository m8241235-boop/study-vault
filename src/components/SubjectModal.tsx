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
import { COLORS, SUBJECT_COLORS, SUBJECT_ICONS } from '../constants/theme';
import { Subject } from '../types';

interface SubjectModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (data: Omit<Subject, 'id' | 'createdAt'>) => void;
  onDelete?: () => void;
  initialSubject?: Subject | null;
  semesterId: string;
}

export function SubjectModal({
  visible,
  onClose,
  onSave,
  onDelete,
  initialSubject,
  semesterId,
}: SubjectModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [professor, setProfessor] = useState('');
  const [room, setRoom] = useState('');
  const [creditHours, setCreditHours] = useState('3');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [icon, setIcon] = useState<string>(SUBJECT_ICONS[0]);

  useEffect(() => {
    if (visible) {
      if (initialSubject) {
        setName(initialSubject.name);
        setCode(initialSubject.code);
        setProfessor(initialSubject.professor);
        setRoom(initialSubject.room);
        setCreditHours(String(initialSubject.creditHours || 3));
        setColor(initialSubject.color);
        setIcon(initialSubject.icon);
      } else {
        setName('');
        setCode('');
        setProfessor('');
        setRoom('');
        setCreditHours('3');
        setColor(SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)]);
        setIcon(SUBJECT_ICONS[0]);
      }
    }
  }, [visible, initialSubject]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('تنبيه', 'من فضلك اكتب اسم المادة أولاً');
      return;
    }
    onSave({
      semesterId: initialSubject?.semesterId || semesterId,
      name: name.trim(),
      code: code.trim().toUpperCase(),
      professor: professor.trim(),
      room: room.trim(),
      creditHours: Math.max(1, parseInt(creditHours, 10) || 3),
      color,
      icon,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.textSecondary} />
            </TouchableOpacity>
            <Text style={styles.title}>
              {initialSubject ? 'تعديل المادة' : 'إضافة مادة جديدة'}
            </Text>
            <View style={{ width: 34 }} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Preview Card */}
            <View style={[styles.previewCard, { backgroundColor: color }]}>
              <View style={styles.previewIcon}>
                <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={26} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={styles.previewTitle} numberOfLines={1}>
                  {name.trim() || 'اسم المادة الدراسية'}
                </Text>
                <Text style={styles.previewSub} numberOfLines={1}>
                  {[code.trim().toUpperCase() || 'CODE', professor.trim() || 'دكتور المادة']
                    .filter(Boolean)
                    .join(' • ')}
                </Text>
              </View>
            </View>

            <Text style={styles.label}>اسم المادة *</Text>
            <TextInput
              style={styles.input}
              placeholder="مثال: هياكل البيانات والخوارزميات"
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
              textAlign="right"
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>عدد الساعات</Text>
                <TextInput
                  style={styles.input}
                  placeholder="3"
                  placeholderTextColor={COLORS.textMuted}
                  value={creditHours}
                  onChangeText={setCreditHours}
                  keyboardType="number-pad"
                  textAlign="right"
                />
              </View>
              <View style={{ flex: 1.5 }}>
                <Text style={styles.label}>كود المادة</Text>
                <TextInput
                  style={styles.input}
                  placeholder="CS201"
                  placeholderTextColor={COLORS.textMuted}
                  value={code}
                  onChangeText={setCode}
                  autoCapitalize="characters"
                  textAlign="right"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>القاعة / المدرج</Text>
                <TextInput
                  style={styles.input}
                  placeholder="مدرج 3"
                  placeholderTextColor={COLORS.textMuted}
                  value={room}
                  onChangeText={setRoom}
                  textAlign="right"
                />
              </View>
              <View style={{ flex: 1.4 }}>
                <Text style={styles.label}>دكتور المادة</Text>
                <TextInput
                  style={styles.input}
                  placeholder="د. أحمد محمود"
                  placeholderTextColor={COLORS.textMuted}
                  value={professor}
                  onChangeText={setProfessor}
                  textAlign="right"
                />
              </View>
            </View>

            <Text style={styles.label}>لون المادة</Text>
            <View style={styles.colorsRow}>
              {SUBJECT_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    color === c && styles.colorDotSelected,
                  ]}
                >
                  {color === c ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>أيقونة المادة</Text>
            <View style={styles.iconsGrid}>
              {SUBJECT_ICONS.map((ic) => {
                const active = icon === ic;
                return (
                  <TouchableOpacity
                    key={ic}
                    onPress={() => setIcon(ic)}
                    style={[
                      styles.iconTile,
                      active && { backgroundColor: color, borderColor: color },
                    ]}
                  >
                    <Ionicons
                      name={ic as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color={active ? '#FFFFFF' : COLORS.textSecondary}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: color }]} onPress={handleSave}>
              <Text style={styles.saveBtnText}>
                {initialSubject ? 'حفظ التعديلات' : 'إضافة المادة'}
              </Text>
            </TouchableOpacity>

            {initialSubject && onDelete ? (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() =>
                  Alert.alert(
                    'حذف المادة',
                    'سيتم حذف المادة مع جميع ملفاتها وملاحظاتها ومواعيدها. هل أنت متأكد؟',
                    [
                      { text: 'إلغاء', style: 'cancel' },
                      {
                        text: 'حذف',
                        style: 'destructive',
                        onPress: () => {
                          onDelete();
                          onClose();
                        },
                      },
                    ]
                  )
                }
              >
                <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                <Text style={styles.deleteBtnText}>حذف المادة</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: '90%',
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
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  body: {
    padding: 18,
    gap: 10,
  },
  previewCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    marginBottom: 4,
  },
  previewIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  previewSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  input: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  colorsRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  colorDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  iconsGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    marginTop: 14,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 6,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.dangerLight,
  },
  deleteBtnText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '700',
  },
});
