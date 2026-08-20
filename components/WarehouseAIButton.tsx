import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { HemasTheme } from '@/constants/theme';

interface WarehouseAIButtonProps {
  onPress: () => void;
  bottomOffset?: number;
}

export function WarehouseAIButton({ onPress, bottomOffset = 24 }: WarehouseAIButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.fab, { bottom: bottomOffset }]}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityLabel="Warehouse AI Assistant"
    >
      <LinearGradient
        colors={['#F59E0B', '#D97706', '#B45309']}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 0.9, y: 0.9 }}
        style={styles.fabInner}
      >
        <Ionicons name="sparkles" size={26} color="#FFFFFF" />
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    zIndex: 999,
    ...HemasTheme.shadows.fab,
  },
  fabInner: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
