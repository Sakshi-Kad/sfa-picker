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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { HemasTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { WarehouseAIButton } from '@/components/WarehouseAIButton';
import { WarehouseAIModal } from '@/components/WarehouseAIModal';

export default function PickQueueScreen() {
  const router = useRouter();
  const { picker, pickLists, returnsList } = useApp();
  const [isAiModalVisible, setIsAiModalVisible] = useState(false);

  const pendingReturns = returnsList.filter((r) => !r.completed && r.status !== 'completed');

  const handleNotificationPress = () => {
    Alert.alert(
      'Warehouse Shift Notifications',
      `• ${picker.openLists} active pick lists assigned to ${picker.shift}.\n• ${pendingReturns.length} pending returns requiring action.\n• Accuracy is tracking at ${picker.accuracy}.`,
      [{ text: 'Dismiss' }, { text: 'View Returns', onPress: () => router.push('/(tabs)/returns') }]
    );
  };

  const handleProfilePress = () => {
    router.push('/(tabs)/profile');
  };

  const handleScanModePress = () => {
    router.push('/(tabs)/scan');
  };

  const handlePickListPress = (pickId: string) => {
    router.push(`/pick/${pickId}` as any);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Orange Amber Gradient Header */}
        <LinearGradient
          colors={['#D97706', '#B45309', '#853106']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientHeader}
        >
          <SafeAreaView edges={['top']} style={styles.safeHeader}>
            <View style={styles.topRow}>
              <View style={styles.headerTitles}>
                <Text style={styles.locationSubtitle}>{picker.location}</Text>
                <Text style={styles.headerMainTitle}>Pick queue</Text>
              </View>

              <View style={styles.headerIcons}>
                {/* Bell Icon with Red Badge */}
                <TouchableOpacity
                  style={styles.glassIconButton}
                  onPress={handleNotificationPress}
                  activeOpacity={0.8}
                >
                  <Ionicons name="notifications" size={20} color="#FFFFFF" />
                  <View style={styles.bellBadge}>
                    <Text style={styles.bellBadgeText}>{pendingReturns.length + picker.openLists}</Text>
                  </View>
                </TouchableOpacity>

                {/* Avatar Initials WP */}
                <TouchableOpacity
                  style={styles.glassAvatarButton}
                  onPress={handleProfilePress}
                  activeOpacity={0.8}
                >
                  <Text style={styles.avatarInitials}>{picker.avatar || picker.initials}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 3 Metric Cards */}
            <View style={styles.metricsRow}>
              <TouchableOpacity
                style={styles.metricCard}
                activeOpacity={0.85}
                onPress={() =>
                  Alert.alert(
                    'Open Pick Lists',
                    `You currently have ${picker.openLists} open pick lists assigned to your shift.`
                  )
                }
              >
                <Text style={styles.metricNumber}>{picker.openLists}</Text>
                <Text style={styles.metricLabel}>Open lists ›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.metricCard}
                activeOpacity={0.85}
                onPress={() =>
                  Alert.alert(
                    'Lines Remaining',
                    `${picker.linesToPick} SKU lines remaining to pick today.`
                  )
                }
              >
                <Text style={styles.metricNumber}>{picker.linesToPick}</Text>
                <Text style={styles.metricLabel}>Lines to pick ›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.metricCard}
                activeOpacity={0.85}
                onPress={() => router.push('/(tabs)/profile')}
              >
                <Text style={styles.metricNumber}>
                  {picker.accuracy.includes('%') ? picker.accuracy : `${picker.accuracy}%`}
                </Text>
                <Text style={styles.metricLabel}>Accuracy ›</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>

        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>ASSIGNED PICK LISTS</Text>
          <TouchableOpacity onPress={handleScanModePress} activeOpacity={0.7}>
            <Text style={styles.scanModeLink}>Scan mode</Text>
          </TouchableOpacity>
        </View>

        {/* Pick List Cards */}
        <View style={styles.pickListContainer}>
          {pickLists.map((item) => {
            const completedCount = item.items.filter((i) => i.isPicked).length;
            const isAllPicked = completedCount === item.items.length && item.items.length > 0;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.pickCard,
                  isAllPicked && { borderColor: '#BBF7D0', backgroundColor: '#F0FDF4' },
                ]}
                onPress={() => handlePickListPress(item.id)}
                activeOpacity={0.85}
              >
                {/* Left Avatar Square */}
                <View
                  style={[
                    styles.cardAvatar,
                    { backgroundColor: isAllPicked ? '#DCFCE7' : item.avatarBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.cardAvatarText,
                      { color: isAllPicked ? '#16A34A' : item.avatarText },
                    ]}
                  >
                    {isAllPicked ? '✓' : item.avatarCode}
                  </Text>
                </View>

                {/* Middle Info */}
                <View style={styles.cardDetails}>
                  <View style={styles.cardTopTitleRow}>
                    <Text style={styles.cardPickId}>{item.id}</Text>
                    {isAllPicked && (
                      <View style={styles.completedBadge}>
                        <Text style={styles.completedBadgeText}>COMPLETED</Text>
                      </View>
                    )}
                  </View>

                  <Text style={styles.cardSubtitle}>
                    {item.customer || item.customerName} · {item.items.length} lines · {item.zone}
                  </Text>

                  {/* Badges Row */}
                  {(item.isPriority || item.isFefo) && !isAllPicked && (
                    <View style={styles.badgesRow}>
                      {item.isPriority && (
                        <View style={styles.priorityBadge}>
                          <Text style={styles.priorityBadgeText}>Priority</Text>
                        </View>
                      )}
                      {item.isFefo && (
                        <View style={styles.fefoBadge}>
                          <Text style={styles.fefoBadgeText}>FEFO</Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
                <Ionicons name="chevron-forward" size={18} color={HemasTheme.colors.textMuted} />
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Floating Action Button (FAB) for AI Assistant */}
      <WarehouseAIButton
        onPress={() => setIsAiModalVisible(true)}
        bottomOffset={Platform.OS === 'ios' ? 96 : 76}
      />

      {/* Warehouse AI Assistant Modal */}
      <WarehouseAIModal
        visible={isAiModalVisible}
        onClose={() => setIsAiModalVisible(false)}
      />
    </View>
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
    paddingBottom: 110,
  },
  gradientHeader: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  safeHeader: {
    paddingTop: Platform.OS === 'android' ? 12 : 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 22,
  },
  headerTitles: {
    flex: 1,
  },
  locationSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  headerMainTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  glassIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#B45309',
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  glassAvatarButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  avatarInitials: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  metricNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.6,
  },
  scanModeLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D97706',
  },
  pickListContainer: {
    paddingHorizontal: 20,
    gap: 14,
  },
  pickCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  cardAvatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardAvatarText: {
    fontSize: 18,
    fontWeight: '800',
  },
  cardDetails: {
    flex: 1,
  },
  cardTopTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardPickId: {
    fontSize: 17,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 2,
  },
  completedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  completedBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#16A34A',
  },
  cardSubtitle: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    fontWeight: '500',
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  priorityBadge: {
    backgroundColor: HemasTheme.colors.priorityBg,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  priorityBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: HemasTheme.colors.priorityText,
  },
  fefoBadge: {
    backgroundColor: HemasTheme.colors.fefoBg,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  fefoBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: HemasTheme.colors.fefoText,
  },
});
