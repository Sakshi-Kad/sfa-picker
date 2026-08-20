import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { HemasTheme } from '@/constants/theme';
import { OtpInput } from '@/components/OtpInput';

export default function LoginScreen() {
  const router = useRouter();

  // Form states initialized with Demo Credentials
  const [pickerId, setPickerId] = useState('WP-22');
  const [otp, setOtp] = useState(['1', '2', '3', '4']);

  // Timer state (5 minutes = 300 seconds)
  const [secondsLeft, setSecondsLeft] = useState(300);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Countdown Timer Effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [secondsLeft]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleResendOtp = () => {
    setSecondsLeft(300);
    setErrorMessage(null);
    setInfoMessage('New OTP sent to your registered mobile: 1234');
    setTimeout(() => setInfoMessage(null), 4000);
  };

  const handleSignIn = () => {
    setErrorMessage(null);
    setInfoMessage(null);

    const cleanPickerId = pickerId.trim();
    const otpCode = otp.join('');

    // Input Validation
    if (!cleanPickerId) {
      setErrorMessage('Please enter your Picker ID.');
      return;
    }

    if (otpCode.length < 4) {
      setErrorMessage('Please enter the complete 4-digit OTP.');
      return;
    }

    setIsLoading(true);

    // Mock Authentication delay to simulate real mobile login
    setTimeout(() => {
      setIsLoading(false);

      // Demo Validation Rule
      if (cleanPickerId.toUpperCase() === 'WP-22' && otpCode === '1234') {
        router.replace('/dashboard' as any);
      } else {
        setErrorMessage('Invalid credentials. Use Picker ID: WP-22 and OTP: 1234');
      }
    }, 600);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={HemasTheme.colors.primary} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flexContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Brand Section */}
          <View style={styles.headerSection}>
            <View style={styles.logoSquare}>
              <Ionicons name="cube" size={40} color="#FFFFFF" />
            </View>
            <Text style={styles.brandTitle}>Hemas Pick</Text>
            <Text style={styles.brandSubtitle}>
              Warehouse picking & inventory with FEFO
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.cardContainer}>
            <View style={styles.card}>
              <Text style={styles.cardHeader}>Sign in</Text>
              <Text style={styles.cardDescription}>
                Enter your picker id and the OTP sent to your registered mobile.
              </Text>

              {/* Demo Credentials Callout */}
              <View style={styles.demoBanner}>
                <Ionicons name="information-circle" size={18} color={HemasTheme.colors.primary} />
                <Text style={styles.demoBannerText}>
                  Demo Credentials — Picker ID: <Text style={styles.boldText}>WP-22</Text> · OTP:{' '}
                  <Text style={styles.boldText}>1234</Text>
                </Text>
              </View>

              {/* Error Message Banner */}
              {errorMessage && (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={18} color={HemasTheme.colors.error} />
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              )}

              {/* Info Notification Banner */}
              {infoMessage && (
                <View style={styles.infoBanner}>
                  <Ionicons name="checkmark-circle" size={18} color={HemasTheme.colors.success} />
                  <Text style={styles.infoText}>{infoMessage}</Text>
                </View>
              )}

              {/* Picker ID Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>PICKER ID</Text>
                <TextInput
                  style={[styles.input, errorMessage ? styles.inputError : null]}
                  value={pickerId}
                  onChangeText={(text) => {
                    setPickerId(text);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="e.g. WP-22"
                  placeholderTextColor={HemasTheme.colors.textMuted}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  editable={!isLoading}
                />
              </View>

              {/* One-Time Password OTP Inputs */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>ONE-TIME PASSWORD</Text>
                <OtpInput
                  value={otp}
                  onChange={(newOtp) => {
                    setOtp(newOtp);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  hasError={!!errorMessage}
                />

                <View style={styles.timerRow}>
                  <Text style={styles.timerText}>
                    OTP valid for {formatTimer(secondsLeft)}
                  </Text>
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={isLoading}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={styles.resendText}>Resend</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[styles.signInButton, isLoading && styles.buttonDisabled]}
                onPress={handleSignIn}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.signInButtonText}>Sign in</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <Text style={styles.footerText}>
              Hemas Pharma · powered by Salesforce
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: HemasTheme.colors.primary,
  },
  flexContainer: {
    flex: 1,
    backgroundColor: HemasTheme.colors.bgLight,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: HemasTheme.colors.bgLight,
  },
  headerSection: {
    backgroundColor: HemasTheme.colors.primary,
    paddingTop: 16,
    paddingBottom: 64,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  logoSquare: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  brandTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontWeight: '500',
  },
  cardContainer: {
    marginTop: -40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: HemasTheme.colors.cardBg,
    borderRadius: 20,
    padding: 22,
    ...HemasTheme.shadows.card,
  },
  cardHeader: {
    fontSize: 22,
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 14,
    color: HemasTheme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  demoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HemasTheme.colors.demoBg,
    borderColor: HemasTheme.colors.demoBorder,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 18,
    gap: 8,
  },
  demoBannerText: {
    fontSize: 13,
    color: HemasTheme.colors.navyText,
    flex: 1,
  },
  boldText: {
    fontWeight: '700',
    color: HemasTheme.colors.primary,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HemasTheme.colors.errorBg,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    color: HemasTheme.colors.error,
    flex: 1,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HemasTheme.colors.successBg,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    fontWeight: '600',
    color: HemasTheme.colors.success,
    flex: 1,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: HemasTheme.colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  input: {
    height: 52,
    borderWidth: 1.5,
    borderColor: HemasTheme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
    color: HemasTheme.colors.navyText,
    backgroundColor: HemasTheme.colors.inputBg,
  },
  inputError: {
    borderColor: HemasTheme.colors.error,
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  timerText: {
    fontSize: 13,
    color: HemasTheme.colors.textSecondary,
    fontWeight: '500',
  },
  resendText: {
    fontSize: 13,
    color: HemasTheme.colors.primaryButton,
    fontWeight: '700',
  },
  signInButton: {
    height: 52,
    backgroundColor: HemasTheme.colors.primaryButton,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    ...HemasTheme.shadows.button,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  signInButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  footerText: {
    fontSize: 13,
    color: HemasTheme.colors.textMuted,
    marginTop: 32,
    marginBottom: 24,
    textAlign: 'center',
    fontWeight: '500',
  },
});
