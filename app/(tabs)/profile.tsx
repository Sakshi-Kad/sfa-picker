import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { HemasTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { WarehouseAIButton } from '@/components/WarehouseAIButton';
import { WarehouseAIModal } from '@/components/WarehouseAIModal';

export default function ProfileScreen() {
  const router = useRouter();
  const { picker, signOut, pickLists } = useApp();
  const [isProductivityModalVisible, setIsProductivityModalVisible] = useState(false);
  const [isAiModalVisible, setIsAiModalVisible] = useState(false);

  const completedPickLists = pickLists.filter(
    (l) => l.items.length > 0 && l.items.every((i) => i.isPicked)
  );

  const handleSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out of Shift 1?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          signOut();
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Header Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>{picker.avatar || picker.initials}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{picker.name}</Text>
            <Text style={styles.userRole}>{picker.role}</Text>
          </View>
        </View>

        {/* 2 Stats Cards */}
        <View style={styles.statsRow}>
          {/* Picks Today */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>PICKS TODAY</Text>
            <Text style={styles.statNavyValue}>{picker.picksToday}</Text>
          </View>

          {/* Accuracy */}
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>ACCURACY</Text>
            <Text style={styles.statGreenValue}>
              {picker.accuracy.includes('%') ? picker.accuracy : `${picker.accuracy}%`}
            </Text>
          </View>
        </View>

        {/* Options Menu Card */}
        <View style={styles.menuCard}>
          {/* My Productivity */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setIsProductivityModalVisible(true)}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconContainer}>
              <Ionicons name="trending-up" size={22} color="#D97706" />
            </View>
            <View style={styles.menuItemTextContainer}>
              <Text style={styles.menuItemTitle}>My productivity</Text>
              <Text style={styles.menuItemSubtitle}>Today's shift report</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={HemasTheme.colors.textMuted} />
          </TouchableOpacity>

          <View style={styles.divider} />

          {/* Sign out */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleSignOut}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconContainer}>
              <Ionicons name="log-out-outline" size={22} color="#D97706" />
            </View>
            <View style={styles.menuItemTextContainer}>
              <Text style={styles.menuItemTitle}>Sign out</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={HemasTheme.colors.textMuted} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Productivity Shift Report Modal */}
      <Modal
        visible={isProductivityModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsProductivityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Shift 1 Productivity Report</Text>
              <TouchableOpacity onPress={() => setIsProductivityModalVisible(false)}>
                <Ionicons name="close" size={22} color={HemasTheme.colors.navyText} />
              </TouchableOpacity>
            </View>

            <Text style={styles.reportDate}>Picker: {picker.name} · {picker.shift}</Text>

            <View style={styles.reportMetricsGrid}>
              <View style={styles.reportMetricItem}>
                <Text style={styles.reportMetricLabel}>Picks Completed</Text>
                <Text style={styles.reportMetricVal}>{picker.picksToday} units</Text>
              </View>
              <View style={styles.reportMetricItem}>
                <Text style={styles.reportMetricLabel}>Completed Lists</Text>
                <Text style={styles.reportMetricVal}>{completedPickLists.length} / {pickLists.length}</Text>
              </View>
              <View style={styles.reportMetricItem}>
                <Text style={styles.reportMetricLabel}>FEFO Compliance</Text>
                <Text style={[styles.reportMetricVal, { color: '#059669' }]}>100%</Text>
              </View>
              <View style={styles.reportMetricItem}>
                <Text style={styles.reportMetricLabel}>Overall Accuracy</Text>
                <Text style={[styles.reportMetricVal, { color: '#059669' }]}>{picker.accuracy}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeReportBtn}
              onPress={() => setIsProductivityModalVisible(false)}
            >
              <Text style={styles.closeReportBtnText}>Close Report</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  avatarBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#D97706',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 4,
  },
  userRole: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  statNavyValue: {
    fontSize: 24,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  statGreenValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#059669',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuItemTextContainer: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 12,
    color: HemasTheme.colors.textSecondary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginHorizontal: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    width: '100%',
    maxWidth: 400,
    ...HemasTheme.shadows.cardElevated,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  reportDate: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    marginBottom: 18,
  },
  reportMetricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  reportMetricItem: {
    width: '47%',
    backgroundColor: '#F8F6F2',
    borderRadius: 12,
    padding: 12,
  },
  reportMetricLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 4,
  },
  reportMetricVal: {
    fontSize: 16,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  closeReportBtn: {
    backgroundColor: '#D97706',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeReportBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
