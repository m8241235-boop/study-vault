import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import { SEED_DATA } from '../data/seedData';
import { StudyDataState } from '../types';

const STORAGE_KEY = '@study_vault_state_v1';
const FILES_DIR = `${FileSystem.documentDirectory || ''}study_vault_files/`;

export async function loadStudyData(): Promise<StudyDataState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
      return SEED_DATA;
    }
    const parsed = JSON.parse(raw) as Partial<StudyDataState>;
    return {
      semesters: parsed.semesters?.length ? parsed.semesters : SEED_DATA.semesters,
      subjects: parsed.subjects || [],
      files: parsed.files || [],
      notes: parsed.notes || [],
      schedule: parsed.schedule || [],
      exams: parsed.exams || [],
      tasks: parsed.tasks || [],
      activeSemesterId:
        parsed.activeSemesterId ||
        parsed.semesters?.[0]?.id ||
        SEED_DATA.activeSemesterId,
    };
  } catch (error) {
    console.warn('Failed to load study data:', error);
    return SEED_DATA;
  }
}

export async function saveStudyData(state: StudyDataState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Failed to save study data:', error);
  }
}

async function ensureFilesDir(): Promise<void> {
  if (Platform.OS === 'web' || !FileSystem.documentDirectory) return;
  const info = await FileSystem.getInfoAsync(FILES_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(FILES_DIR, { intermediates: true });
  }
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-\u0600-\u06FF]/g, '_');
}

/**
 * Copies a picked file or captured photo into the app's permanent document directory
 * so it remains available offline even after the system clears temporary cache files.
 */
export async function persistLocalFile(sourceUri: string, originalName: string): Promise<string> {
  if (Platform.OS === 'web' || !FileSystem.documentDirectory) {
    return sourceUri;
  }
  try {
    await ensureFilesDir();
    const safeName = `${Date.now()}_${sanitizeFileName(originalName || 'file')}`;
    const destination = `${FILES_DIR}${safeName}`;
    await FileSystem.copyAsync({
      from: sourceUri,
      to: destination,
    });
    return destination;
  } catch (error) {
    console.warn('Failed to copy file to permanent storage, keeping source URI:', error);
    return sourceUri;
  }
}

export async function deleteLocalFile(uri: string): Promise<void> {
  if (Platform.OS === 'web' || !uri || !uri.startsWith(FILES_DIR)) return;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  } catch (error) {
    console.warn('Failed to delete local file:', error);
  }
}
