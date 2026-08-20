import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { HemasTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { ProductInventory } from '@/constants/mockData';
import { WarehouseAIButton } from '@/components/WarehouseAIButton';
import { WarehouseAIModal } from '@/components/WarehouseAIModal';

export default function InventoryScreen() {
  const router = useRouter();
  const { products, adjustProductStock, picker } = useApp();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdjustModalVisible, setIsAdjustModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductInventory | null>(null);
  const [adjustQty, setAdjustQty] = useState('');
  const [isDamagedFlag, setIsDamagedFlag] = useState(false);
  const [isAiModalVisible, setIsAiModalVisible] = useState(false);

  // Dynamic filter for SKU, name, or batch
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;
    const q = searchQuery.toLowerCase();
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.batch.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const handleOpenAdjust = (item?: ProductInventory) => {
    setSelectedProduct(item || products[0]);
    setAdjustQty('');
    setIsDamagedFlag(false);
    setIsAdjustModalVisible(true);
  };

  const handleSaveAdjustment = () => {
    if (!selectedProduct || !adjustQty) {
      Alert.alert('Error', 'Please enter a valid adjustment quantity.');
      return;
    }

    const delta = parseInt(adjustQty, 10);
    if (isNaN(delta)) {
      Alert.alert('Error', 'Quantity must be a valid number.');
      return;
    }

    adjustProductStock(selectedProduct.id, delta, isDamagedFlag);
    
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    setIsAdjustModalVisible(false);
    Alert.alert(
      'Stock Adjustment Saved',
      `✓ ${selectedProduct.name} adjusted by ${delta > 0 ? '+' : ''}${delta} units.${
        isDamagedFlag ? ' Marked as damaged & routed to Virtual WH.' : ''
      }`
    );
  };

  const handleProductPress = (item: ProductInventory) => {
    router.push(`/product/${item.sku}` as any);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerTitles}>
            <Text style={styles.headerTitle}>Inventory</Text>
            <Text style={styles.headerSubtitle}>Live stock · batch-tracked</Text>
          </View>

          {/* + Adjust Button */}
          <TouchableOpacity
            style={styles.adjustHeaderBtn}
            onPress={() => handleOpenAdjust()}
            activeOpacity={0.85}
          >
            <Text style={styles.adjustHeaderBtnText}>+ Adjust</Text>
          </TouchableOpacity>
        </View>

        {/* 2 Stat Summary Cards */}
        <View style={styles.statsRow}>
          {/* Card 1: Near-Expiry */}
          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.85}
            onPress={() =>
              Alert.alert(
                'Near-Expiry Batches (FEFO)',
                `There are ${picker.nearExpiryCount} SKUs flagged near-expiry. Earliest expiring: Amoxicillin (03/26) and DVA Syrup (07/26).`
              )
            }
          >
            <Text style={styles.statCardLabel}>NEAR-EXPIRY SKUS ›</Text>
            <Text style={styles.statAmberValue}>{picker.nearExpiryCount}</Text>
          </TouchableOpacity>

          {/* Card 2: Damaged Virtual WH */}
          <TouchableOpacity
            style={styles.statCard}
            activeOpacity={0.85}
            onPress={() =>
              Alert.alert(
                'Damaged Stock (Virtual WH)',
                `Currently ${picker.damagedUnits} quarantined in Virtual Warehouse for vendor return.`
              )
            }
          >
            <Text style={styles.statCardLabel}>DAMAGED (VIRTUAL WH) ›</Text>
            <Text style={styles.statRedValue}>{picker.damagedUnits}</Text>
          </TouchableOpacity>
        </View>

        {/* Search SKU or batch input */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={HemasTheme.colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search SKU or batch..."
            placeholderTextColor={HemasTheme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={HemasTheme.colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Inventory Item List */}
        <View style={styles.inventoryList}>
          {filteredProducts.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.itemCard}
              onPress={() => handleProductPress(item)}
              activeOpacity={0.85}
            >
              {/* Box Emoji / 3D Icon Container */}
              <View style={styles.boxIconContainer}>
                <Text style={styles.boxEmoji}>📦</Text>
              </View>

              {/* Middle Product Info */}
              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemBatch}>
                  {item.batch} {item.expiry !== '—' ? `· exp ${item.expiry}` : ''}
                </Text>
              </View>

              {/* Right Qty & Status Badge */}
              <View style={styles.itemRight}>
                <Text style={styles.itemQuantity}>{item.quantityFormatted || item.quantity}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    item.status === 'OK' && styles.statusBadgeOk,
                    item.status === 'LOW' && styles.statusBadgeLow,
                    item.status === 'OUT' && styles.statusBadgeOut,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      item.status === 'OK' && styles.statusTextOk,
                      item.status === 'LOW' && styles.statusTextLow,
                      item.status === 'OUT' && styles.statusTextOut,
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Quick Adjust Modal */}
      <Modal
        visible={isAdjustModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAdjustModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Stock Adjustment</Text>
              <TouchableOpacity onPress={() => setIsAdjustModalVisible(false)}>
                <Ionicons name="close" size={22} color={HemasTheme.colors.navyText} />
              </TouchableOpacity>
            </View>

            {selectedProduct && (
              <View style={styles.selectedItemPreview}>
                <Text style={styles.previewName}>{selectedProduct.name}</Text>
                <Text style={styles.previewSku}>
                  SKU: {selectedProduct.sku} · Current: {selectedProduct.quantityFormatted} units
                </Text>
              </View>
            )}

            <Text style={styles.inputLabel}>Adjustment Units (+ or -):</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. +20 or -5"
              placeholderTextColor={HemasTheme.colors.textMuted}
              keyboardType="numbers-and-punctuation"
              value={adjustQty}
              onChangeText={setAdjustQty}
              autoFocus
            />

            {/* Damaged Quarantine Toggle */}
            <TouchableOpacity
              style={styles.damageToggleRow}
              onPress={() => setIsDamagedFlag(!isDamagedFlag)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isDamagedFlag ? 'checkbox' : 'square-outline'}
                size={22}
                color={isDamagedFlag ? '#DC2626' : HemasTheme.colors.textMuted}
              />
              <Text style={styles.damageToggleText}>
                Route to Damaged (Virtual WH) quarantine
              </Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsAdjustModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleSaveAdjustment}
              >
                <Text style={styles.modalSubmitText}>Apply & Sync</Text>
              </TouchableOpacity>
            </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitles: {
    flex: 1,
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
  adjustHeaderBtn: {
    backgroundColor: '#D97706',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    ...HemasTheme.shadows.button,
  },
  adjustHeaderBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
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
  statCardLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  statAmberValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#B45309',
  },
  statRedValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#DC2626',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
    ...HemasTheme.shadows.card,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: HemasTheme.colors.navyText,
    padding: 0,
  },
  inventoryList: {
    gap: 12,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  boxIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  boxEmoji: {
    fontSize: 20,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 2,
  },
  itemBatch: {
    fontSize: 12,
    color: HemasTheme.colors.textSecondary,
    fontWeight: '500',
  },
  itemRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  itemQuantity: {
    fontSize: 15,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  statusBadgeOk: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgeLow: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeOut: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: 10,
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
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  selectedItemPreview: {
    backgroundColor: '#F8F6F2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  previewName: {
    fontSize: 15,
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
  },
  previewSku: {
    fontSize: 12,
    color: HemasTheme.colors.textSecondary,
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: HemasTheme.colors.textSecondary,
    marginBottom: 6,
  },
  modalInput: {
    backgroundColor: '#F8F6F2',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontWeight: '600',
    color: HemasTheme.colors.navyText,
    marginBottom: 14,
  },
  damageToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  damageToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: HemasTheme.colors.navyText,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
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
    fontSize: 14,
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
    fontSize: 14,
  },
});
