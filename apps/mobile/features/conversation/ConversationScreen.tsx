import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  Modal,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Pressable,
  Linking,
  StyleSheet,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Plus,
  History,
  ArrowUpRight,
  ArrowDownLeft,
  Store,
  Receipt,
  ShoppingCart,
  PlusCircle,
  X,
  ChevronRight,
  Send,
} from 'lucide-react-native';
import { useAppStore, selectConversationMessages } from '../../store';
import type { TransactionType, TransactionInput, Message } from '@sms-app/core';
import {
  formatKES,
  formatMpesaDateTime,
  formatDateSeparator,
  TRANSACTION_LABELS,
  parseAmountToCents,
  calculateFee,
  validateTransactionInput,
  isOutgoing,
  isSameDay,
} from '@sms-app/core';

// ─── Colours (avoids broken dark: custom utilities) ───────────────────────────

function useColors() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  return {
    bg: dark ? '#121212' : '#f5f5f5',
    surface: dark ? '#1e1e1e' : '#ffffff',
    elevated: dark ? '#2a2a2a' : '#f3f4f6',
    border: dark ? '#2a2a2a' : '#f1f5f9',
    text: dark ? '#f3f4f6' : '#111827',
    subtext: dark ? '#9ca3af' : '#6b7280',
    separator: dark ? '#2a2a2a' : '#e5e7eb',
    isDark: dark,
  };
}

// ─── Transaction options ──────────────────────────────────────────────────────

type TxOption = { type: TransactionType; label: string; desc: string; color: string };
const TX_OPTIONS: TxOption[] = [
  { type: 'send_money',    label: 'Send Money',         desc: 'Send to mobile number',   color: '#2563eb' },
  { type: 'pochi',         label: 'Pochi la Biashara',  desc: 'Pay business wallet',      color: '#7c3aed' },
  { type: 'paybill',       label: 'Paybill',            desc: 'Pay bills & utilities',    color: '#ea580c' },
  { type: 'buy_goods',     label: 'Buy Goods',          desc: 'Pay at merchant till',     color: '#be185d' },
  { type: 'receive_money', label: 'Receive Money',      desc: 'Log received funds',       color: '#16a34a' },
  { type: 'update_balance',label: 'Update Balance',     desc: 'Top up your M-PESA',       color: '#0f766e' },
];

// ─── Date separator ───────────────────────────────────────────────────────────

function DateSep({ isoDate }: { isoDate: string }) {
  return (
    <View style={styles.dateSepRow}>
      <View style={styles.dateSepLine} />
      <Text style={styles.dateSepText}>{formatDateSeparator(isoDate)}</Text>
      <View style={styles.dateSepLine} />
    </View>
  );
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({ message, onDelete, isWallet }: { message: Message; onDelete: (id: string) => void; isWallet: boolean }) {
  const c = useColors();
  const isIncoming = message.isIncoming || isWallet;

  let hours = new Date(message.timestamp).getHours();
  const mins = String(new Date(message.timestamp).getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const time = `${hours}:${mins} ${ampm}`;

  const renderBody = () => {
    const pattern = /https?:\/\/[^\s]+|(?:\+?254|0)[\d*]{6,}/g;
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(message.body)) !== null) {
      if (match.index > cursor) parts.push(message.body.slice(cursor, match.index));
      const value = match[0];
      const isUrl = value.startsWith('http');
      const cleanUrl = isUrl ? value.replace(/[),.;!?]+$/, '') : value;
      const trailing = value.slice(cleanUrl.length);
      parts.push(
        <Text
          key={`${match.index}-${value}`}
          style={{ color: isIncoming ? '#60a5fa' : '#2563eb', textDecorationLine: 'underline' }}
          onPress={isUrl ? () => Linking.openURL(cleanUrl).catch(() => {}) : (!value.includes('*') ? () => Linking.openURL(`tel:${value}`).catch(() => {}) : undefined)}
        >{cleanUrl}</Text>
      );
      if (trailing) parts.push(trailing);
      cursor = match.index + value.length;
    }
    if (cursor < message.body.length) parts.push(message.body.slice(cursor));
    return parts;
  };

  const handleLongPress = () => {
    Alert.alert('Message', undefined, [
      { text: 'Share', onPress: () => Share.share({ message: message.body }) },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(message.id) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={[styles.bubbleRow, { alignItems: isIncoming ? 'flex-start' : 'flex-end' }]}>
      <Pressable
        onLongPress={handleLongPress}
        style={[
          styles.bubble,
          isIncoming
            ? { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderTopLeftRadius: 4 }
            : { backgroundColor: '#dcf8c6', borderTopRightRadius: 4 },
        ]}
      >
        <Text style={[styles.bubbleText, { color: isIncoming ? c.text : '#1a1a1a' }]}>
          {renderBody()}
        </Text>
      </Pressable>
      <Text style={[styles.bubbleTime, { alignSelf: isIncoming ? 'flex-start' : 'flex-end' }]}>
        {time}
      </Text>
    </View>
  );
}

// ─── Transaction form ─────────────────────────────────────────────────────────

function TxForm({
  type, currentBalance, fees, onSubmit, onCancel,
}: {
  type: TransactionType;
  currentBalance: number;
  fees: Parameters<typeof calculateFee>[1];
  onSubmit: (input: TransactionInput) => void;
  onCancel: () => void;
}) {
  const c = useColors();
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const upd = (k: string, v: string) => {
    setFields(f => ({ ...f, [k]: v }));
    setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const amountCents = parseAmountToCents(fields.amount ?? '') ?? 0;
  const feeCents = isOutgoing(type) ? calculateFee(amountCents, fees) : 0;
  const totalCents = amountCents + feeCents;
  const hasAmount = amountCents > 0;

  const buildInput = (): TransactionInput | null => {
    const a = parseAmountToCents(fields.amount ?? '');
    if (!a) return null;
    switch (type) {
      case 'send_money':    return { type, amountCents: a, recipientName: fields.rn ?? '', recipientPhone: fields.rp ?? '' };
      case 'pochi':         return { type, amountCents: a, businessName: fields.bn ?? '' };
      case 'paybill':       return { type, amountCents: a, businessName: fields.bn ?? '', paybillNumber: fields.pb ?? '', accountNumber: fields.ac ?? '' };
      case 'buy_goods':     return { type, amountCents: a, merchantName: fields.mn ?? '', tillNumber: fields.tn ?? '' };
      case 'receive_money': return { type, amountCents: a, senderName: fields.sn ?? '', senderPhone: fields.sp ?? '' };
      case 'update_balance':return { type, amountCents: a, senderName: fields.sn ?? '', senderPhone: fields.sp ?? '', note: fields.note };
    }
  };

  const submit = () => {
    const input = buildInput();
    if (!input) { setErrors({ amount: 'Enter a valid amount.' }); return; }
    const v = validateTransactionInput(input);
    if (!v.valid) { setErrors(v.errors); return; }
    if (isOutgoing(type) && totalCents > currentBalance) {
      setErrors({ amount: `Insufficient balance. Have ${formatKES(currentBalance)}.` }); return;
    }
    onSubmit(input);
  };

  const renderField = (label: string, fkey: string, placeholder: string, kb: TextInput['props']['keyboardType'] = 'default') => (
    <View style={{ marginBottom: 12 }}>
      <Text style={[styles.fieldLabel, { color: c.subtext }]}>{label}</Text>
      <TextInput
        value={fields[fkey] ?? ''}
        onChangeText={v => upd(fkey, v)}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType={kb}
        style={[styles.fieldInput, {
          backgroundColor: c.elevated,
          color: c.text,
          borderColor: errors[fkey] ? '#f87171' : c.separator,
        }]}
        returnKeyType="next"
      />
      {errors[fkey] ? <Text style={styles.fieldError}>{errors[fkey]}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Title */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: c.separator }}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: 'white', fontSize: 11, fontWeight: '900' }}>M</Text>
          </View>
          <Text style={[styles.modalTitle, { color: c.text }]}>{TRANSACTION_LABELS[type]}</Text>
        </View>

        {/* Amount */}
        <View style={{ marginBottom: 12 }}>
          <Text style={[styles.fieldLabel, { color: c.subtext }]}>Amount</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.kshPrefix, { backgroundColor: c.elevated, color: c.subtext, borderColor: c.separator }]}>Ksh</Text>
            <TextInput
              value={fields.amount ?? ''}
              onChangeText={v => upd('amount', v)}
              placeholder="0.00"
              placeholderTextColor="#9ca3af"
              keyboardType="decimal-pad"
              style={[styles.amountInput, { backgroundColor: c.elevated, color: c.text, borderColor: errors.amount ? '#f87171' : c.separator }]}
            />
          </View>
          {errors.amount ? <Text style={styles.fieldError}>{errors.amount}</Text> : null}
        </View>

        {type === 'send_money' && (<>
          {renderField('Recipient Name', 'rn', 'e.g. JOHN KAMAU')}
          {renderField('Phone Number', 'rp', 'e.g. 0712345678', 'phone-pad')}
        </>)}
        {type === 'pochi' && renderField('Business Name', 'bn', 'e.g. MAMA MBOGA')}
        {type === 'paybill' && (<>
          {renderField('Business Name', 'bn', 'e.g. KENYA POWER')}
          {renderField('Paybill Number', 'pb', 'e.g. 888880', 'numeric')}
          {renderField('Account Number', 'ac', 'Your account ref')}
        </>)}
        {type === 'buy_goods' && (<>
          {renderField('Merchant Name', 'mn', 'e.g. NAIVAS SUPERMARKET')}
          {renderField('Till Number', 'tn', 'e.g. 123456', 'numeric')}
        </>)}
        {(type === 'receive_money' || type === 'update_balance') && (<>
          {renderField('Sender Name', 'sn', 'e.g. SAMUEL MWAMBA')}
          {renderField('Sender Phone', 'sp', 'e.g. 0703123456', 'phone-pad')}
        </>)}

        {/* Summary */}
        {hasAmount && (
          <View style={[styles.summary, { backgroundColor: c.elevated }]}>
            {isOutgoing(type) ? (<>
              <View style={styles.summaryRow}>
                <Text style={{ color: c.subtext, fontSize: 12 }}>Amount</Text>
                <Text style={{ color: c.subtext, fontSize: 12 }}>{formatKES(amountCents)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={{ color: c.subtext, fontSize: 12 }}>Transaction cost</Text>
                <Text style={{ color: c.subtext, fontSize: 12 }}>{feeCents === 0 ? 'Ksh0.00' : formatKES(feeCents)}</Text>
              </View>
              <View style={[styles.summaryRow, { borderTopWidth: 1, borderTopColor: c.separator, paddingTop: 8, marginTop: 4 }]}>
                <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>Total</Text>
                <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>{formatKES(totalCents)}</Text>
              </View>
            </>) : (
              <View style={styles.summaryRow}>
                <Text style={{ color: '#16a34a', fontSize: 14, fontWeight: '600' }}>New balance</Text>
                <Text style={{ color: '#16a34a', fontSize: 14, fontWeight: '600' }}>{formatKES(currentBalance + amountCents)}</Text>
              </View>
            )}
          </View>
        )}

        {/* Actions */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
          <TouchableOpacity onPress={onCancel} style={[styles.btn, { backgroundColor: c.elevated, flex: 1 }]}>
            <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={submit} style={[styles.btn, { backgroundColor: '#16a34a', flex: 1 }]}>
            <Text style={{ color: 'white', fontSize: 14, fontWeight: '600' }}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Conversation screen ──────────────────────────────────────────────────────

export function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();

  const conversations = useAppStore(s => s.conversations);
  const balanceCents = useAppStore(s => s.balanceCents);
  const transactions = useAppStore(s => s.transactions);
  const settings = useAppStore(s => s.settings);
  const deleteMessage = useAppStore(s => s.deleteMessage);
  const submitTransaction = useAppStore(s => s.submitTransaction);

  const messages = useAppStore(id ? selectConversationMessages(id) : () => []);
  const conversation = conversations.find(cv => cv.id === id) ?? null;
  const isWallet = conversation?.isWallet ?? false;
  const walletTxns = transactions.filter(t => t.conversationId === id);

  const flatListRef = useRef<FlatList>(null);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [selectedType, setSelectedType] = useState<TransactionType | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [replyText, setReplyText] = useState('');

  const scrollToBottom = useCallback(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 150);
  }, []);

  React.useEffect(() => { scrollToBottom(); }, [messages.length, scrollToBottom]);

  const handleTxSubmit = useCallback((input: TransactionInput) => {
    if (!id) return;
    const result = submitTransaction(input, id);
    if (result.success) {
      setSelectedType(null);
      setShowTypeSelector(false);
      scrollToBottom();
    } else {
      const r = result as { success: false; error: string };
      Alert.alert('Transaction Failed', r.error);
    }
  }, [id, submitTransaction, scrollToBottom]);

  const sendReply = () => {
    const body = replyText.trim();
    if (!body || !id) return;
    useAppStore.getState().addMessage({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      conversationId: id,
      body,
      timestamp: new Date().toISOString(),
      isIncoming: false,
      isRead: true,
    });
    setReplyText('');
    scrollToBottom();
  };

  const isBusinessSender = isWallet || (!conversation?.senderPhone && conversation?.senderName !== 'Work Group');

  if (!conversation) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: c.subtext }}>Conversation not found</Text>
      </SafeAreaView>
    );
  }

  // Build list items
  type Item = { kind: 'sep'; id: string; date: string } | { kind: 'msg'; data: Message };
  const listData: Item[] = [];
  messages.forEach((msg, idx) => {
    const prev = messages[idx - 1];
    if (!prev || !isSameDay(prev.timestamp, msg.timestamp)) {
      listData.push({ kind: 'sep', id: `sep_${msg.id}`, date: msg.timestamp });
    }
    listData.push({ kind: 'msg', data: msg });
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom']}>

      {/* Header */}
      <View style={[styles.header, { backgroundColor: c.surface, borderBottomColor: c.border }]}>
        <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={styles.headerBack}>
          <ArrowLeft size={22} color={c.subtext} />
        </TouchableOpacity>

        <View style={[styles.headerAvatar, { backgroundColor: conversation.avatarColor }]}>
          <Text style={styles.headerAvatarText}>{conversation.avatarInitials.slice(0, 2)}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.headerName, { color: c.text }]} numberOfLines={1}>
            {conversation.senderName}
          </Text>
          {conversation.senderPhone ? (
            <Text style={[styles.headerPhone, { color: c.subtext }]} numberOfLines={1}>
              {conversation.senderPhone}
            </Text>
          ) : null}
        </View>

        {isWallet && (
          <TouchableOpacity onPress={() => setShowHistory(true)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ padding: 8 }}>
            <History size={20} color={c.subtext} />
          </TouchableOpacity>
        )}
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={listData}
        keyExtractor={item => item.kind === 'sep' ? item.id : item.data.id}
        renderItem={({ item }) =>
          item.kind === 'sep'
            ? <DateSep isoDate={item.date} />
            : <MessageBubble message={item.data} onDelete={deleteMessage} isWallet={isWallet} />
        }
        contentContainerStyle={{ padding: 12, paddingBottom: 8, flexGrow: 1, backgroundColor: c.bg }}
        showsVerticalScrollIndicator={false}
        onLayout={scrollToBottom}
      />

      {/* FAB */}
      {isWallet && (
        <View style={[styles.fabRow, { backgroundColor: c.bg }]}>
          <TouchableOpacity
            onPress={() => setShowTypeSelector(true)}
            style={styles.fab}
            activeOpacity={0.8}
          >
            <Plus size={28} color="white" />
          </TouchableOpacity>
        </View>
      )}

      {isBusinessSender ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.border }}>
          <Text style={{ color: c.subtext, fontSize: 12, textAlign: 'center' }}>
            Sender can't accept replies. Contact them directly.{' '}
            <Text style={{ color: '#60a5fa', textDecorationLine: 'underline' }} onPress={() => Alert.alert('Contact sender', 'This sender does not accept replies. Use the contact details provided in their message.')}>Learn more</Text>
          </Text>
        </View>
      ) : !isWallet ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.border }}>
          <TextInput
            value={replyText}
            onChangeText={setReplyText}
            placeholder="Text message"
            placeholderTextColor={c.subtext}
            multiline
            style={{ flex: 1, maxHeight: 100, minHeight: 42, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, color: c.text, backgroundColor: c.elevated, fontSize: 14 }}
          />
          <TouchableOpacity onPress={sendReply} disabled={!replyText.trim()} style={{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: replyText.trim() ? '#16a34a' : c.elevated }} accessibilityLabel="Send message">
            <Send size={18} color={replyText.trim() ? '#ffffff' : c.subtext} />
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Type selector modal */}
      <Modal visible={showTypeSelector && !selectedType} animationType="slide" transparent onRequestClose={() => setShowTypeSelector(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: c.surface }]}>
            <View style={[styles.handle, { backgroundColor: c.separator }]} />
            <View style={[styles.modalHeader, { borderBottomColor: c.border }]}>
              <Text style={[styles.modalTitle, { color: c.text }]}>M-PESA</Text>
              <TouchableOpacity onPress={() => setShowTypeSelector(false)}>
                <X size={20} color={c.subtext} />
              </TouchableOpacity>
            </View>
            {TX_OPTIONS.map(opt => (
              <TouchableOpacity
                key={opt.type}
                onPress={() => setSelectedType(opt.type)}
                style={[styles.txRow, { borderBottomColor: c.border }]}
                activeOpacity={0.7}
              >
                <View style={[styles.txIcon, { backgroundColor: opt.color + '20' }]}>
                  <Text style={{ fontSize: 16 }}>
                    {opt.type === 'send_money' ? '↗' : opt.type === 'pochi' ? '🏪' : opt.type === 'paybill' ? '🧾' : opt.type === 'buy_goods' ? '🛒' : opt.type === 'receive_money' ? '↙' : '➕'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.txLabel, { color: c.text }]}>{opt.label}</Text>
                  <Text style={[styles.txDesc, { color: c.subtext }]}>{opt.desc}</Text>
                </View>
                <ChevronRight size={16} color={c.separator} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Transaction form modal */}
      <Modal visible={!!selectedType} animationType="slide" transparent onRequestClose={() => setSelectedType(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: c.surface, maxHeight: '90%' }]}>
            <View style={[styles.handle, { backgroundColor: c.separator }]} />
            {selectedType && (
              <TxForm
                type={selectedType}
                currentBalance={balanceCents}
                fees={settings.fees}
                onSubmit={handleTxSubmit}
                onCancel={() => setSelectedType(null)}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* History modal */}
      <Modal visible={showHistory} animationType="slide" transparent onRequestClose={() => setShowHistory(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: c.surface, maxHeight: '90%' }]}>
            <View style={[styles.handle, { backgroundColor: c.separator }]} />
            <View style={[styles.modalHeader, { borderBottomColor: c.border }]}>
              <Text style={[styles.modalTitle, { color: c.text }]}>M-PESA History</Text>
              <TouchableOpacity onPress={() => setShowHistory(false)}>
                <X size={20} color={c.subtext} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {walletTxns.length === 0 ? (
                <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                  <Text style={{ color: c.subtext, fontSize: 14 }}>No transactions yet</Text>
                </View>
              ) : (
                [...walletTxns]
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map(tx => {
                    const isCredit = tx.type === 'receive_money' || tx.type === 'update_balance';
                    const party = tx.recipientName ?? tx.senderName ?? tx.businessName ?? tx.merchantName ?? '—';
                    return (
                      <View key={tx.id} style={[styles.histRow, { borderBottomColor: c.border }]}>
                        <View style={[styles.histIcon, { backgroundColor: isCredit ? '#16a34a20' : '#dc262620' }]}>
                          {isCredit
                            ? <ArrowDownLeft size={15} color="#16a34a" />
                            : <ArrowUpRight size={15} color="#dc2626" />}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: c.text, fontSize: 12, fontWeight: '600' }}>{TRANSACTION_LABELS[tx.type]}</Text>
                          <Text style={{ color: c.subtext, fontSize: 11 }} numberOfLines={1}>{party}</Text>
                          <Text style={{ color: c.subtext, fontSize: 10 }}>{formatMpesaDateTime(tx.timestamp)}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ color: isCredit ? '#16a34a' : '#dc2626', fontSize: 13, fontWeight: '700' }}>
                            {isCredit ? '+' : '-'}{formatKES(tx.amountCents)}
                          </Text>
                          <Text style={{ color: c.subtext, fontSize: 10 }}>bal {formatKES(tx.balanceAfter)}</Text>
                        </View>
                      </View>
                    );
                  })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 10, borderBottomWidth: 1 },
  headerBack: { padding: 8, marginLeft: -4 },
  headerAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  headerAvatarText: { color: 'white', fontSize: 13, fontWeight: '600' },
  headerName: { fontSize: 15, fontWeight: '600', lineHeight: 18 },
  headerPhone: { fontSize: 11, lineHeight: 15 },
  dateSepRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 12, paddingHorizontal: 16 },
  dateSepLine: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
  dateSepText: { fontSize: 11, color: '#9ca3af', marginHorizontal: 8 },
  bubbleRow: { marginBottom: 4 },
  bubble: { maxWidth: '85%', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 },
  bubbleText: { fontSize: 13.5, lineHeight: 20 },
  bubbleTime: { fontSize: 10, color: '#9ca3af', marginTop: 2, paddingHorizontal: 4 },
  fabRow: { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 8, flexDirection: 'row', justifyContent: 'flex-end' },
  fab: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center', elevation: 6, shadowColor: '#16a34a', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 20, paddingBottom: 32 },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 10, marginBottom: 4 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, marginBottom: 4 },
  modalTitle: { fontSize: 15, fontWeight: '600' },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, gap: 12 },
  txIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  txLabel: { fontSize: 14, fontWeight: '500' },
  txDesc: { fontSize: 12, marginTop: 1 },
  fieldLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  fieldInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  fieldError: { color: '#f87171', fontSize: 11, marginTop: 3 },
  kshPrefix: { borderWidth: 1, borderRightWidth: 0, borderTopLeftRadius: 12, borderBottomLeftRadius: 12, paddingHorizontal: 10, paddingVertical: 12, fontSize: 13, fontWeight: '600' },
  amountInput: { flex: 1, borderWidth: 1, borderTopRightRadius: 12, borderBottomRightRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  summary: { borderRadius: 12, padding: 14, marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  btn: { paddingVertical: 13, borderRadius: 12, alignItems: 'center' },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1 },
  histIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
