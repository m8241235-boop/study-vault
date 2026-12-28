import React from 'react';
import { Text, StyleSheet, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/theme';

interface TagBadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  selected?: boolean;
  onPress?: () => void;
}

export function TagBadge({
  label,
  color = COLORS.primary,
  bgColor = COLORS.primaryLight,
  selected = false,
  onPress,
}: TagBadgeProps) {
  const containerStyle = [
    styles.badge,
    {
      backgroundColor: selected ? color : bgColor,
      borderColor: selected ? color : 'transparent',
    },
  ];
  const textStyle = [styles.text, { color: selected ? '#FFFFFF' : color }];

  if (onPress) {
    return (
      <TouchableOpacity style={containerStyle} onPress={onPress} activeOpacity={0.75}>
        <Text style={textStyle}>#{label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={containerStyle}>
      <Text style={textStyle}>#{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
