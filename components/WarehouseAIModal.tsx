import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HemasTheme } from '@/constants/theme';
import { AI_SUGGESTED_QUESTIONS } from '@/constants/mockData';
import { useApp } from '@/context/AppContext';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

interface WarehouseAIModalProps {
  visible: boolean;
  onClose: () => void;
}

export function WarehouseAIModal({ visible, onClose }: WarehouseAIModalProps) {
  const { picker, pickLists, products } = useApp();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: `Hi ${picker.name.split(' ')[0]} 👋 I can tell you what to pick first, flag near-expiry batches, or find a bin. What do you need?`,
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');

  const generateLiveAIResponse = (userQuery: string): string => {
    const query = userQuery.toLowerCase();

    if (query.includes('pick first') || query.includes('priority') || query.includes('what should i pick')) {
      const openPriority = pickLists.find((l) =>
        l.tags.includes('Priority') && l.items.some((i) => !i.isPicked)
      );
      if (openPriority) {
        return `Start with ${openPriority.id} (${openPriority.customerName}). It is marked Priority and has ${openPriority.items.filter((i) => !i.isPicked).length} lines remaining.`;
      }
      return `All priority pick lists are completed! You have ${picker.openLists} open pick lists containing ${picker.linesToPick} lines left.`;
    }

    if (query.includes('damaged') || query.includes('flag') || query.includes('virtual wh')) {
      return `Use the Adjust option in Inventory to record damaged stock. Currently, damaged Virtual WH stock is ${picker.damagedUnits}.`;
    }

    if (query.includes('domperidone') || query.includes('dom2405')) {
      const dom = products.find((p) => p.sku === 'DOM2405');
      if (dom) {
        return `${dom.name} (SKU ${dom.sku}) has ${dom.quantityFormatted} units in ${dom.bin} with status ${dom.status}. Batch expires ${dom.expiry}.`;
      }
    }

    if (query.includes('near-expiry') || query.includes('near expiry') || query.includes('fefo')) {
      return `There are ${picker.nearExpiryCount} NEAR-EXPIRY SKUs tracked. Earliest expiring item in stock is Amoxicillin 500mg (exp 03/26). Always prioritize FEFO items!`;
    }

    if (query.includes('amoxicillin')) {
      const amx = products.find((p) => p.sku === 'AMX2312');
      if (amx) {
        return `${amx.name} (SKU ${amx.sku}) has ${amx.quantityFormatted} units in ${amx.bin}. Current status is ${amx.status}.`;
      }
    }

    return `I can help with live pick priority (${picker.openLists} open lists), inventory stock levels, near-expiry batches, damaged units (${picker.damagedUnits}), and bin locations.`;
  };

  const handleSend = (queryText?: string) => {
    const textToSend = queryText || inputText.trim();
    if (!textToSend) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const aiReplyText = generateLiveAIResponse(textToSend);
    const aiMsg: Message = {
      id: `ai-${Date.now() + 1}`,
      sender: 'ai',
      text: aiReplyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    if (!queryText) {
      setInputText('');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.aiBadge}>
                <Ionicons name="sparkles" size={20} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Warehouse AI</Text>
                <View style={styles.onlineRow}>
                  <Text style={styles.agentforceText}>Agentforce AI</Text>
                  <Text style={styles.dotSeparator}>·</Text>
                  <View style={styles.onlineDot} />
                  <Text style={styles.onlineText}>online</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Messages Body */}
          <ScrollView
            style={styles.messagesScroll}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageBubble,
                  msg.sender === 'user' ? styles.userBubble : styles.aiBubble,
                ]}
              >
                {msg.sender === 'ai' && (
                  <View style={styles.msgAvatar}>
                    <Ionicons name="sparkles" size={12} color={HemasTheme.colors.primary} />
                  </View>
                )}
                <View style={styles.msgTextContainer}>
                  <Text
                    style={[
                      styles.msgText,
                      msg.sender === 'user' ? styles.userMsgText : styles.aiMsgText,
                    ]}
                  >
                    {msg.text}
                  </Text>
                </View>
              </View>
            ))}

            {/* Suggested Question Chips */}
            <Text style={styles.suggestedLabel}>SUGGESTED QUESTIONS</Text>
            <View style={styles.chipsContainer}>
              {AI_SUGGESTED_QUESTIONS.map((q: string, idx: number) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.chip}
                  onPress={() => handleSend(q)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={14}
                    color={HemasTheme.colors.primary}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.chipText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Input Bar */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.input}
              placeholder="Ask Warehouse AI..."
              placeholderTextColor={HemasTheme.colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                { opacity: inputText.trim() ? 1 : 0.6 },
              ]}
              onPress={() => handleSend()}
              disabled={!inputText.trim()}
              activeOpacity={0.8}
            >
              <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HemasTheme.colors.bgLight,
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    backgroundColor: HemasTheme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  aiBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  agentforceText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
  dotSeparator: {
    color: 'rgba(255, 255, 255, 0.6)',
    marginHorizontal: 4,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 4,
  },
  onlineText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesScroll: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messagesContent: {
    paddingVertical: 20,
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: 14,
    maxWidth: '85%',
  },
  aiBubble: {
    alignSelf: 'flex-start',
  },
  userBubble: {
    alignSelf: 'flex-end',
  },
  msgAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 4,
  },
  msgTextContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  aiMsgText: {
    backgroundColor: '#FFFFFF',
    color: HemasTheme.colors.navyText,
    borderWidth: 1,
    borderColor: HemasTheme.colors.border,
    fontSize: 15,
    lineHeight: 21,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  userMsgText: {
    backgroundColor: HemasTheme.colors.primary,
    color: '#FFFFFF',
    fontSize: 15,
    lineHeight: 21,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  msgText: {
    overflow: 'hidden',
  },
  suggestedLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: HemasTheme.colors.textSecondary,
    letterSpacing: 0.8,
    marginTop: 16,
    marginBottom: 10,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    ...HemasTheme.shadows.card,
  },
  chipText: {
    fontSize: 13,
    color: HemasTheme.colors.navyText,
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: HemasTheme.colors.border,
  },
  input: {
    flex: 1,
    height: 46,
    backgroundColor: HemasTheme.colors.bgLight,
    borderRadius: 23,
    paddingHorizontal: 18,
    fontSize: 15,
    color: HemasTheme.colors.textPrimary,
    borderWidth: 1,
    borderColor: HemasTheme.colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: HemasTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
});
