import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { HemasTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, adjustProductStock } = useApp();

  const product =
    products.find(
      (p) =>
        p.sku.toLowerCase() === id?.toLowerCase() ||
        p.id.toLowerCase() === id?.toLowerCase() ||
        p.name.toLowerCase().includes(id?.toLowerCase() || '')
    ) || products[0];

  const [isAdjustModalVisible, setIsAdjustModalVisible] = useState(false);
  const [adjustQty, setAdjustQty] = useState('');

  const handleAdjust = () => {
    if (!adjustQty) return;
    const delta = parseInt(adjustQty, 10);
    if (isNaN(delta)) {
      Alert.alert('Error', 'Please enter a valid number.');
      return;
    }

    adjustProductStock(product.id, delta, false);
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    setIsAdjustModalVisible(false);
    setAdjustQty('');
    Alert.alert('Stock Updated', `✓ ${product.name} updated by ${delta > 0 ? '+' : ''}${delta} units.`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Product Summary Card */}
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.iconSquare}>
            <Text style={styles.boxEmoji}>📦</Text>
          </View>
          <View style={[styles.statusBadge, product.status === 'OK' && styles.statusOk, product.status === 'LOW' && styles.statusLow, product.status === 'OUT' && styles.statusOut]}>
            <Text style={[styles.statusText, product.status === 'OK' && styles.statusTextOk, product.status === 'LOW' && styles.statusTextLow, product.status === 'OUT' && styles.statusTextOut]}>
              {product.status} STOCK
            </Text>
          </View>
        </View>

        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.skuText}>SKU: {product.sku}</Text>
        <Text style={styles.locationText}>Location: {product.bin} (Default FEFO Bin)</Text>

        <View style={styles.divider} />

        {/* Live Stock Counter */}
        <View style={styles.stockSummaryRow}>
          <View>
            <Text style={styles.stockLabel}>Live Available Quantity</Text>
            <Text style={styles.stockQuantity}>{product.quantityFormatted} units</Text>
          </View>
          <TouchableOpacity
            style={styles.adjustBtn}
            onPress={() => setIsAdjustModalVisible(true)}
            activeOpacity={0.85}
          >
            <Text style={styles.adjustBtnText}>+ Adjust Stock</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Available Batches Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Available Batches (FEFO Tracked)</Text>

        {/* Recommended Batch */}
        <View style={styles.batchCardRecommended}>
          <View style={styles.badgeRecommended}>
            <Ionicons name="sparkles" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.badgeRecommendedText}>RECOMMENDED FEFO BATCH</Text>
          </View>
          <Text style={styles.batchNumber}>Batch: {product.batch}</Text>
          <Text style={styles.expiryText}>Expiry Date: {product.expiry}</Text>
          <Text style={styles.qtyText}>Batch Stock: {product.quantityFormatted} units</Text>
        </View>
      </View>

      {/* Adjust Modal */}
      <Modal
        visible={isAdjustModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAdjustModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Adjust Stock: {product.name}</Text>
            <Text style={styles.modalSubtitle}>Current: {product.quantityFormatted} units</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="e.g. +10 or -5"
              placeholderTextColor={HemasTheme.colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={adjustQty}
              onChangeText={setAdjustQty}
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsAdjustModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleAdjust}>
                <Text style={styles.modalSubmitText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    marginBottom: 16,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconSquare: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxEmoji: {
    fontSize: 24,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  statusOk: {
    backgroundColor: '#DCFCE7',
  },
  statusLow: {
    backgroundColor: '#FEF3C7',
  },
  statusOut: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusTextOk: {
    color: '#16A34A',
  },
  statusTextLow: {
    color: '#D97706',
  },
  statusTextOut: {
    color: '#DC2626',
  },
  productName: {
    fontSize: 22,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  skuText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D97706',
    marginTop: 3,
  },
  locationText: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    marginTop: 3,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  stockSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  stockQuantity: {
    fontSize: 22,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginTop: 2,
  },
  adjustBtn: {
    backgroundColor: '#D97706',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  adjustBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 12,
  },
  batchCardRecommended: {
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#16A34A',
  },
  badgeRecommended: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#16A34A',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginBottom: 10,
  },
  badgeRecommendedText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  batchNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 2,
  },
  expiryText: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    marginBottom: 4,
  },
  qtyText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16A34A',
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
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: '#F8F6F2',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    fontWeight: '600',
    color: HemasTheme.colors.navyText,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  modalCancelText: {
    color: HemasTheme.colors.navyText,
    fontWeight: '700',
  },
  modalSubmitBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#D97706',
  },
  modalSubmitText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
