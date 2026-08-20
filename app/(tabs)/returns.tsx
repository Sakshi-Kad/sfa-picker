import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { HemasTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { InwardReturn } from '@/constants/mockData';
import { WarehouseAIButton } from '@/components/WarehouseAIButton';
import { WarehouseAIModal } from '@/components/WarehouseAIModal';

export default function ReturnsScreen() {
  const { returnsList, processReturnAction } = useApp();
  const [isAiModalVisible, setIsAiModalVisible] = useState(false);

  const handleAction = (item: InwardReturn) => {
    if (item.actionType === 'putaway') {
      Alert.alert(
        'Confirm FEFO Putaway',
        `Putaway ${item.name} (${item.code}) to bin B-03-01 with FEFO batch registration?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Confirm Putaway',
            onPress: () => {
              processReturnAction(item.id);
              try {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              } catch {}
              Alert.alert(
                'Putaway Completed',
                `✓ ${item.name} returned to active stock and verified under FEFO queue.`
              );
            },
          },
        ]
      );
    } else {
      Alert.alert(
        'Route to Virtual Warehouse',
        `Route ${item.name} (${item.code}) to Virtual Quarantine Warehouse for damaged inspection?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Route Item',
            onPress: () => {
              processReturnAction(item.id);
              try {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              } catch {}
              Alert.alert(
                'Routing Confirmed',
                `✓ ${item.name} moved to Damaged (Virtual WH) quarantine.`
              );
            },
          },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Returns & exceptions</Text>
          <Text style={styles.headerSubtitle}>
            FEFO putaway, damaged routing & pick exceptions
          </Text>
        </View>

        {/* Section Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>INWARD RETURNS</Text>
        </View>

        {/* Returns List */}
        <View style={styles.returnsList}>
          {returnsList.map((item) => {
            const isCompleted = item.completed || item.status === 'completed';

            return (
              <View key={item.id} style={styles.returnCard}>
                {/* Card Header Row */}
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.returnCode}>{item.code}</Text>
                  <View
                    style={[
                      styles.tagBadge,
                      item.tag === 'NEAR-EXPIRY' ? styles.tagNearExpiry : styles.tagDamaged,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagBadgeText,
                        item.tag === 'NEAR-EXPIRY'
                          ? styles.tagTextNearExpiry
                          : styles.tagTextDamaged,
                      ]}
                    >
                      {item.tag}
                    </Text>
                  </View>
                </View>

                {/* Item Title */}
                <Text style={styles.itemName}>{item.name}</Text>

                {/* Action Button */}
                {isCompleted ? (
                  <View style={styles.completedBox}>
                    <Text style={styles.completedText}>✓ Processed & Synced</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleAction(item)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.actionBtnText}>{item.actionLabel}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Floating Action Button (FAB) */}
      <WarehouseAIButton
        onPress={() => setIsAiModalVisible(true)}
        bottomOffset={Platform.OS === 'ios' ? 96 : 76}
      />

      {/* AI Assistant Modal */}
      <WarehouseAIModal
        visible={isAiModalVisible}
        onClose={() => setIsAiModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HemasTheme.colors.bgLight,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: HemasTheme.colors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
  },
  returnsList: {
    gap: 16,
  },
  returnCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  returnCode: {
    fontSize: 15,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  tagBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  tagNearExpiry: {
    backgroundColor: '#FEF3C7',
  },
  tagDamaged: {
    backgroundColor: '#FEE2E2',
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  tagTextNearExpiry: {
    color: '#B45309',
  },
  tagTextDamaged: {
    color: '#DC2626',
  },
  itemName: {
    fontSize: 17,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginVertical: 10,
  },
  actionBtn: {
    backgroundColor: '#D97706',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    ...HemasTheme.shadows.button,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  completedBox: {
    backgroundColor: '#DCFCE7',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  completedText: {
    color: '#16A34A',
    fontSize: 14,
    fontWeight: '700',
  },
});
