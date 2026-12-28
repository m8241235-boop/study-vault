import React, { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './src/constants/theme';
import { StudyProvider, useStudy } from './src/context/StudyContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { SubjectsScreen } from './src/screens/SubjectsScreen';
import { SubjectDetailScreen } from './src/screens/SubjectDetailScreen';
import { ScheduleScreen } from './src/screens/ScheduleScreen';
import { SearchScreen } from './src/screens/SearchScreen';

type MainTab = 'home' | 'subjects' | 'schedule' | 'search';

function AppShell() {
  const { isLoading } = useStudy();
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [openedSubjectId, setOpenedSubjectId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>جاري تحميل حقيبتك الدراسية...</Text>
      </View>
    );
  }

  const handleOpenSubject = (subjectId: string) => {
    setOpenedSubjectId(subjectId);
  };

  const handleTabPress = (tab: MainTab) => {
    setOpenedSubjectId(null);
    setActiveTab(tab);
  };

  const renderContent = () => {
    if (openedSubjectId) {
      return (
        <SubjectDetailScreen
          subjectId={openedSubjectId}
          onBack={() => setOpenedSubjectId(null)}
        />
      );
    }
    switch (activeTab) {
      case 'subjects':
        return <SubjectsScreen onOpenSubject={handleOpenSubject} />;
      case 'schedule':
        return <ScheduleScreen />;
      case 'search':
        return <SearchScreen onOpenSubject={handleOpenSubject} />;
      case 'home':
      default:
        return (
          <HomeScreen
            onOpenSubject={handleOpenSubject}
            onNavigateTab={handleTabPress}
          />
        );
    }
  };

  const tabs: Array<{
    id: MainTab;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
  }> = [
    { id: 'search', label: 'البحث', icon: 'search-outline', activeIcon: 'search' },
    { id: 'schedule', label: 'الجدول', icon: 'calendar-outline', activeIcon: 'calendar' },
    { id: 'subjects', label: 'المواد', icon: 'book-outline', activeIcon: 'book' },
    { id: 'home', label: 'الرئيسية', icon: 'home-outline', activeIcon: 'home' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style={openedSubjectId ? 'light' : 'dark'} />
      <View style={styles.content}>{renderContent()}</View>

      {!openedSubjectId ? (
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={styles.tabItem}
                onPress={() => handleTabPress(tab.id)}
                activeOpacity={0.75}
              >
                <View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}>
                  <Ionicons
                    name={active ? tab.activeIcon : tab.icon}
                    size={22}
                    color={active ? COLORS.primary : COLORS.textMuted}
                  />
                </View>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StudyProvider>
        <AppShell />
      </StudyProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingBottom: 6,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabIconWrap: {
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tabIconWrapActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
