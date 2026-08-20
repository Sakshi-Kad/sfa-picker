import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { HemasTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function PickDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { pickLists, togglePickItem, completePickList } = useApp();

  const pickList = pickLists.find((l) => l.id === id) || pickLists[0];

  const pickedCount = pickList ? pickList.items.filter((i) => i.isPicked).length : 0;
  const totalCount = pickList ? pickList.items.length : 0;
  const isComplete = totalCount > 0 && pickedCount === totalCount;

  const handleToggle = (itemId: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
    togglePickItem(pickList.id, itemId);
  };

  const handleCompleteList = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    completePickList(pickList.id);
    Alert.alert(
      'Pick Order Completed',
      `✓ All items in ${pickList.id} verified and ready for staging/packing!`,
      [{ text: 'Return to Queue', onPress: () => router.push('/(tabs)/dashboard') }]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Pick Summary Card */}
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.pickId}>{pickList.id}</Text>
          <View style={[styles.statusBadge, isComplete && styles.statusBadgeDone]}>
            <Text style={[styles.statusText, isComplete && styles.statusTextDone]}>
              {isComplete ? 'COMPLETED' : 'IN PROGRESS'}
            </Text>
          </View>
        </View>

        <Text style={styles.customerText}>Customer: {pickList.customer || pickList.customerName}</Text>
        <Text style={styles.zoneText}>Assigned Zone: {pickList.zone} · {pickList.lines} Total Lines</Text>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressLabelRow}>
            <Text style={styles.progressLabel}>Picking Progress</Text>
            <Text style={styles.progressValue}>
              {pickedCount} / {totalCount} lines
            </Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: totalCount > 0 ? `${(pickedCount / totalCount) * 100}%` : '0%' },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Pick Items List */}
      <View style={styles.itemsSection}>
        <Text style={styles.sectionHeader}>PICK ITEMS ({pickList.items.length})</Text>

        <View style={styles.itemsList}>
          {pickList.items.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.itemCard, item.isPicked && styles.itemCardPicked]}
              onPress={() => handleToggle(item.id)}
              activeOpacity={0.8}
            >
              {/* Left Checkbox */}
              <View style={[styles.checkbox, item.isPicked && styles.checkboxActive]}>
                {item.isPicked && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
              </View>

              {/* Item Details */}
              <View style={styles.itemInfo}>
                <Text style={[styles.itemTitle, item.isPicked && styles.itemTitlePicked]}>
                  {item.name}
                </Text>
                <Text style={styles.itemMeta}>
                  SKU: {item.sku} · Bin: <Text style={styles.boldMeta}>{item.bin}</Text>
                </Text>
                <Text style={styles.itemMeta}>
                  Qty Required: <Text style={styles.qtyHighlight}>{item.qtyRequired} units</Text>
                </Text>

                {item.isFefo && (
                  <View style={styles.fefoBadge}>
                    <Ionicons name="sparkles" size={12} color="#16A34A" />
                    <Text style={styles.fefoBadgeText}>
                      FEFO Batch: {item.batch} (Exp: {item.expiry})
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Complete Button */}
      <TouchableOpacity
        style={[styles.completeBtn, isComplete && styles.completeBtnDone]}
        onPress={handleCompleteList}
        activeOpacity={0.85}
      >
        <Ionicons name="checkmark-done" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
        <Text style={styles.completeBtnText}>
          {isComplete ? 'Pick List Completed ✓' : 'Mark All As Picked'}
        </Text>
      </TouchableOpacity>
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
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pickId: {
    fontSize: 22,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  statusBadgeDone: {
    backgroundColor: '#DCFCE7',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
    letterSpacing: 0.5,
  },
  statusTextDone: {
    color: '#16A34A',
  },
  customerText: {
    fontSize: 15,
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
    marginBottom: 4,
  },
  zoneText: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    marginBottom: 16,
  },
  progressContainer: {
    marginTop: 6,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  progressValue: {
    fontSize: 12,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#D97706',
    borderRadius: 4,
  },
  itemsSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  itemsList: {
    gap: 12,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  itemCardPicked: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    opacity: 0.85,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: '#16A34A',
    borderColor: '#16A34A',
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 4,
  },
  itemTitlePicked: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  itemMeta: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    marginBottom: 2,
  },
  boldMeta: {
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
  },
  qtyHighlight: {
    fontWeight: '700',
    color: '#D97706',
  },
  fefoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DCFCE7',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  fefoBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#16A34A',
  },
  completeBtn: {
    backgroundColor: '#D97706',
    height: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...HemasTheme.shadows.button,
  },
  completeBtnDone: {
    backgroundColor: '#16A34A',
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
