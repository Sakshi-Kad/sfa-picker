import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HemasTheme } from '@/constants/theme';

export default function SyncScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.card}>
        <View style={styles.statusRow}>
          <Ionicons name="wifi" size={22} color={HemasTheme.colors.success} />
          <Text style={styles.statusText}>Network: Online 🟢</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Sync Engine Status</Text>

        <View style={styles.statBox}>
          <Text style={styles.statTitle}>Picking Tasks</Text>
          <Text style={styles.statValue}>12 Synced · 2 Pending · 1 Failed</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statTitle}>Inventory Records</Text>
          <Text style={styles.statValue}>500 Synced · 10 Pending</Text>
        </View>

        <View style={styles.statBox}>
          <Text style={styles.statTitle}>Attachments & Photos</Text>
          <Text style={styles.statValue}>8 Synced · 2 Pending</Text>
        </View>

        <TouchableOpacity style={styles.syncNowBtn} activeOpacity={0.85}>
          <Ionicons name="sync" size={20} color="#FFFFFF" />
          <Text style={styles.syncNowText}>Sync Now</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HemasTheme.colors.bgLight,
  },
  scrollContent: {
    padding: 20,
  },
  card: {
    backgroundColor: HemasTheme.colors.cardBg,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: HemasTheme.colors.border,
    ...HemasTheme.shadows.card,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
  },
  divider: {
    height: 1,
    backgroundColor: HemasTheme.colors.border,
    marginVertical: 18,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
    marginBottom: 12,
  },
  statBox: {
    backgroundColor: HemasTheme.colors.bgLight,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: HemasTheme.colors.border,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
  },
  statValue: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    marginTop: 4,
  },
  syncNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: HemasTheme.colors.primaryButton,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 14,
    ...HemasTheme.shadows.button,
  },
  syncNowText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
