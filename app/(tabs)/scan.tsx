import React, { useState, useEffect, useRef } from 'react';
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
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { HemasTheme } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { WarehouseAIButton } from '@/components/WarehouseAIButton';
import { WarehouseAIModal } from '@/components/WarehouseAIModal';
import { ProductInventory } from '@/constants/mockData';

export default function ScanScreen() {
  const router = useRouter();
  const { recentScans, recordScan, products } = useApp();
  
  const [permission, requestPermission] = useCameraPermissions();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isScanningSimulated, setIsScanningSimulated] = useState(false);
  const [scannedResult, setScannedResult] = useState<{
    found: ProductInventory | null;
    rawText: string;
  } | null>(null);

  const [isManualModalVisible, setIsManualModalVisible] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [isAiModalVisible, setIsAiModalVisible] = useState(false);

  // Scanner laser animation
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isCameraActive || isScanningSimulated) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 1400,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 1400,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      scanLineAnim.setValue(0);
    }
  }, [isCameraActive, isScanningSimulated]);

  const handleStartCamera = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert(
          'Camera Permission',
          'Camera access is required to scan product and bin barcodes. You can also use manual entry.',
          [
            { text: 'Use Manual Entry', onPress: () => setIsManualModalVisible(true) },
            { text: 'Try Simulation', onPress: () => triggerSimulatedScan() },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
        return;
      }
    }
    setIsCameraActive((prev) => !prev);
  };

  const triggerSimulatedScan = () => {
    setIsScanningSimulated(true);
    setTimeout(() => {
      setIsScanningSimulated(false);
      processBarcode('DOM2405');
    }, 1800);
  };

  const processBarcode = (data: string) => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    const result = recordScan(data);
    setScannedResult({
      found: result.found,
      rawText: data,
    });
  };

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    if (!isCameraActive || scannedResult) return;
    processBarcode(data);
  };

  const handleManualSubmit = () => {
    if (!manualInput.trim()) {
      Alert.alert('Input Error', 'Please enter a valid SKU or Barcode.');
      return;
    }

    processBarcode(manualInput.trim());
    setIsManualModalVisible(false);
    setManualInput('');
  };

  const translateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 80],
  });

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Scan</Text>
          <Text style={styles.headerSubtitle}>Point the camera at a bin or product barcode</Text>
        </View>

        {/* Viewfinder Card */}
        <View style={styles.cameraCard}>
          {isCameraActive ? (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ['qr', 'ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'],
              }}
              onBarcodeScanned={handleBarcodeScanned}
            >
              <View style={styles.cameraOverlay}>
                <View style={styles.viewfinderFrame}>
                  <View style={styles.cornerTL} />
                  <View style={styles.cornerTR} />
                  <View style={styles.cornerBL} />
                  <View style={styles.cornerBR} />
                  <Animated.View style={[styles.laserLine, { transform: [{ translateY }] }]} />
                </View>
                <Text style={styles.cameraPromptLive}>Align barcode within viewfinder</Text>
              </View>
            </CameraView>
          ) : (
            <View style={styles.viewfinderBox}>
              <View style={styles.viewfinderFrame}>
                <View style={styles.cornerTL} />
                <View style={styles.cornerTR} />
                <View style={styles.cornerBL} />
                <View style={styles.cornerBR} />
                {isScanningSimulated ? (
                  <Animated.View style={[styles.laserLine, { transform: [{ translateY }] }]} />
                ) : (
                  <View style={styles.amberGlowBar} />
                )}
              </View>
              <Text style={styles.cameraPrompt}>
                {isScanningSimulated ? 'Detecting barcode in frame...' : 'Tap "Start camera" to scan'}
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleStartCamera}
            activeOpacity={0.85}
          >
            <Ionicons
              name={isCameraActive ? 'stop-circle-outline' : 'camera-outline'}
              size={20}
              color="#FFFFFF"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.primaryButtonText}>
              {isCameraActive ? 'Stop camera' : 'Start camera'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => setIsManualModalVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons
              name="keypad-outline"
              size={18}
              color={HemasTheme.colors.navyText}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.secondaryButtonText}>Enter manually</Text>
          </TouchableOpacity>
        </View>

        {/* Section: RECENT SCANS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>RECENT SCANS</Text>
        </View>

        {/* Recent Scans List */}
        <View style={styles.scansList}>
          {recentScans.map((scan) => (
            <TouchableOpacity
              key={scan.id}
              style={styles.scanCard}
              onPress={() => router.push(`/product/${scan.sku}` as any)}
              activeOpacity={0.85}
            >
              <View
                style={[
                  styles.checkIconBox,
                  scan.status === 'mismatch' && { backgroundColor: '#FEE2E2' },
                ]}
              >
                <Ionicons
                  name={scan.status === 'mismatch' ? 'alert-circle' : 'checkmark'}
                  size={20}
                  color={scan.status === 'mismatch' ? '#DC2626' : '#16A34A'}
                />
              </View>
              <View style={styles.scanDetails}>
                <Text style={styles.scanItemName}>{scan.name || scan.productName}</Text>
                <Text style={styles.scanItemBatch}>
                  {scan.sku} ·{' '}
                  <Text
                    style={[
                      styles.matchText,
                      scan.status === 'mismatch' && { color: '#DC2626' },
                    ]}
                  >
                    {scan.status === 'mismatch' ? '✗ not in stock' : '✓ match'}
                  </Text>
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={HemasTheme.colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Scanned Result Modal */}
      <Modal
        visible={!!scannedResult}
        transparent
        animationType="fade"
        onRequestClose={() => setScannedResult(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.matchedBadgeRow}>
                <View
                  style={[
                    styles.matchedIconCircle,
                    !scannedResult?.found && { backgroundColor: '#FEE2E2' },
                  ]}
                >
                  <Ionicons
                    name={scannedResult?.found ? 'checkmark-circle' : 'alert-circle'}
                    size={28}
                    color={scannedResult?.found ? '#16A34A' : '#DC2626'}
                  />
                </View>
                <View>
                  <Text style={styles.modalTitle}>
                    {scannedResult?.found ? 'Barcode Matched!' : 'Item Not Found'}
                  </Text>
                  <Text style={styles.modalSubtitle}>Raw code: {scannedResult?.rawText}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setScannedResult(null)}>
                <Ionicons name="close" size={22} color={HemasTheme.colors.navyText} />
              </TouchableOpacity>
            </View>

            {scannedResult?.found ? (
              <View style={styles.matchedInfoBox}>
                <Text style={styles.matchedProdName}>{scannedResult.found.name}</Text>
                <Text style={styles.matchedProdDetail}>
                  SKU: {scannedResult.found.sku} · Bin: {scannedResult.found.bin}
                </Text>
                <Text style={styles.matchedProdDetail}>
                  Live Stock: {scannedResult.found.quantityFormatted} units (Status: {scannedResult.found.status})
                </Text>
                <Text style={styles.matchedProdDetail}>
                  Batch: {scannedResult.found.batch} (Exp: {scannedResult.found.expiry})
                </Text>
              </View>
            ) : (
              <View style={styles.notFoundBox}>
                <Text style={styles.notFoundText}>
                  No direct inventory match found for "{scannedResult?.rawText}". You can adjust stock or assign it as a new product in Inventory.
                </Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setScannedResult(null)}
              >
                <Text style={styles.modalCancelText}>Dismiss</Text>
              </TouchableOpacity>

              {scannedResult?.found && (
                <TouchableOpacity
                  style={styles.modalSubmitBtn}
                  onPress={() => {
                    const sku = scannedResult.found?.sku;
                    setScannedResult(null);
                    if (sku) router.push(`/product/${sku}` as any);
                  }}
                >
                  <Text style={styles.modalSubmitText}>View Product</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Manual SKU Modal */}
      <Modal
        visible={isManualModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsManualModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Enter SKU / Barcode</Text>
              <TouchableOpacity onPress={() => setIsManualModalVisible(false)}>
                <Ionicons name="close" size={22} color={HemasTheme.colors.navyText} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Type product SKU, batch number or barcode manually:
            </Text>

            <TextInput
              style={styles.textInput}
              placeholder="e.g. DOM2405, AMX2312, or PAR2406"
              placeholderTextColor={HemasTheme.colors.textMuted}
              value={manualInput}
              onChangeText={setManualInput}
              autoCapitalize="characters"
              autoFocus
            />

            {/* Quick SKU suggestions */}
            <Text style={styles.suggestionsLabel}>QUICK SUGGESTIONS:</Text>
            <View style={styles.quickChipsRow}>
              {products.slice(0, 3).map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.quickChip}
                  onPress={() => setManualInput(p.sku)}
                >
                  <Text style={styles.quickChipText}>{p.sku}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setIsManualModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleManualSubmit}
              >
                <Text style={styles.modalSubmitText}>Verify & Match</Text>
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
  header: {
    marginBottom: 20,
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
  cameraCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E293B',
    position: 'relative',
  },
  cameraOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  viewfinderBox: {
    width: 140,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  viewfinderFrame: {
    width: 130,
    height: 90,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    position: 'relative',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 16,
    height: 16,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 16,
    height: 16,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 16,
    height: 16,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 16,
    height: 16,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  amberGlowBar: {
    width: '100%',
    height: 3,
    backgroundColor: '#D97706',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  laserLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2.5,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  cameraPrompt: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 10,
  },
  cameraPromptLive: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  buttonsContainer: {
    gap: 12,
    marginBottom: 28,
  },
  primaryButton: {
    backgroundColor: '#D97706',
    height: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...HemasTheme.shadows.button,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    height: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: {
    color: HemasTheme.colors.navyText,
    fontSize: 16,
    fontWeight: '700',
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
  scansList: {
    gap: 12,
  },
  scanCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EFEAE2',
    ...HemasTheme.shadows.card,
  },
  checkIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  scanDetails: {
    flex: 1,
  },
  scanItemName: {
    fontSize: 16,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 2,
  },
  scanItemBatch: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    fontWeight: '500',
  },
  matchText: {
    color: '#16A34A',
    fontWeight: '700',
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
  matchedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  matchedIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
  },
  modalSubtitle: {
    fontSize: 12,
    color: HemasTheme.colors.textSecondary,
  },
  matchedInfoBox: {
    backgroundColor: '#F8F6F2',
    borderRadius: 14,
    padding: 14,
    marginVertical: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  matchedProdName: {
    fontSize: 16,
    fontWeight: '800',
    color: HemasTheme.colors.navyText,
    marginBottom: 6,
  },
  matchedProdDetail: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    fontWeight: '500',
    marginBottom: 3,
  },
  notFoundBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 14,
    padding: 14,
    marginVertical: 14,
  },
  notFoundText: {
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
    lineHeight: 18,
  },
  textInput: {
    backgroundColor: '#F8F6F2',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    fontWeight: '600',
    color: HemasTheme.colors.navyText,
    marginBottom: 14,
  },
  suggestionsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 8,
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  quickChip: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  quickChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D97706',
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
