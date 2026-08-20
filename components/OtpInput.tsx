import React, { useRef } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';
import { HemasTheme } from '@/constants/theme';

interface OtpInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  length?: number;
  hasError?: boolean;
}

export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  onChange,
  length = 4,
  hasError = false,
}) => {
  const inputsRef = useRef<(TextInput | null)[]>([]);

  const handleChangeText = (text: string, index: number) => {
    // Handle paste of full 4-digit code (e.g. "1234")
    if (text.length > 1) {
      const pastedDigits = text.replace(/[^0-9]/g, '').slice(0, length).split('');
      const updated = [...value];
      pastedDigits.forEach((digit, i) => {
        updated[i] = digit;
      });
      onChange(updated);
      const nextFocusIndex = Math.min(pastedDigits.length, length - 1);
      inputsRef.current[nextFocusIndex]?.focus();
      return;
    }

    const cleanText = text.replace(/[^0-9]/g, '');
    const updated = [...value];
    updated[index] = cleanText;
    onChange(updated);

    // Auto-advance focus to next box if digit typed
    if (cleanText !== '' && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (value[index] === '' && index > 0) {
        // Move focus backward when backspacing an empty box
        inputsRef.current[index - 1]?.focus();
        const updated = [...value];
        updated[index - 1] = '';
        onChange(updated);
      }
    }
  };

  return (
    <View style={styles.container}>
      {Array.from({ length }).map((_, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            inputsRef.current[index] = ref;
          }}
          style={[
            styles.otpBox,
            hasError && styles.otpBoxError,
            value[index] !== '' && styles.otpBoxFilled,
          ]}
          value={value[index] || ''}
          onChangeText={(text) => handleChangeText(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          keyboardType="number-pad"
          maxLength={index === 0 ? length : 1} // Allows paste in box 0
          selectTextOnFocus
          accessibilityLabel={`OTP digit ${index + 1}`}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  otpBox: {
    width: '22%',
    height: 56,
    borderWidth: 1.5,
    borderColor: HemasTheme.colors.border,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: HemasTheme.colors.navyText,
    backgroundColor: HemasTheme.colors.inputBg,
  },
  otpBoxFilled: {
    borderColor: HemasTheme.colors.primaryButton,
    backgroundColor: '#FFFDF9',
  },
  otpBoxError: {
    borderColor: HemasTheme.colors.error,
    backgroundColor: '#FEF2F2',
  },
});
