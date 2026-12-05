import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  useColorScheme,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sun, Moon, Monitor, RotateCcw, ChevronRight } from 'lucide-react-native';
import { useAppStore } from '../../store';
import { formatKES } from '@sms-app/core';

type Theme = 'light' | 'dark' | 'system';

export function SettingsScreen() {
  const settings = useAppStore(s => s.settings);
  const updateSettings = useAppStore(s => s.updateSettings);
  const resetApp = useAppStore(s => s.resetApp);
  const balanceCents = useAppStore(s => s.balanceCents);
  const transactions = useAppStore(s => s.transactions);

  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const c = {
    bg:       dark ? '#121212' : '#f5f5f5',
    surface:  dark ? '#1e1e1e' : '#ffffff',
    border:   dark ? '#2a2a2a' : '#f1f5f9',
    text:     dark ? '#f3f4f6' : '#111827',
    subtext:  dark ? '#9ca3af' : '#6b7280',
    sep:      dark ? '#2a2a2a' : '#e5e7eb',
  };

  const handleReset = () => {
    Alert.alert(
      'Reset App',
      'This will restore your starting balance of Ksh2,000.00, reset all conversations to default, and clear transaction history. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => resetApp() },
      ]
    );
  };

  const THEME_OPTS: { value: Theme; label: string; Icon: typeof Sun }[] = [
    { value: 'light',  label: 'Light',  Icon: Sun },
    { value: 'dark',   label: 'Dark',   Icon: Moon },
    { value: 'system', label: 'System', Icon: Monitor },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top']}>
      {/* Header */}
      <View style={[s.header, { backgroundColor: c.surface, borderBottomColor: c.border }]}>
        <Text style={[s.headerTitle, { color: c.text }]}>Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <Text style={[s.sectionLabel, { color: c.subtext }]}>Appearance</Text>
        <View style={s.themeRow}>
          {THEME_OPTS.map(({ value, label, Icon }) => {
            const active = settings.theme === value;
            return (
              <TouchableOpacity
                key={value}
                onPress={() => updateSettings({ theme: value })}
                style={[s.themeBtn, {
                  backgroundColor: active ? (dark ? '#163526' : '#f0fdf4') : c.surface,
                  borderColor: active ? '#16a34a' : c.sep,
                }]}
                activeOpacity={0.7}
              >
                <Icon size={16} color={active ? '#16a34a' : c.subtext} />
                <Text style={{ fontSize: 11, fontWeight: '500', marginTop: 4, color: active ? '#16a34a' : c.subtext }}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* M-PESA */}
        <Text style={[s.sectionLabel, { color: c.subtext }]}>M-PESA</Text>
        <View style={[s.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          <View style={s.cardRow}>
            <View style={{ flex: 1 }}>
              <Text style={[s.rowLabel, { color: c.text }]}>M-PESA Balance</Text>
              <Text style={[s.rowSub, { color: c.subtext }]}>
                {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
              </Text>
            </View>
            <Text style={{ color: '#16a34a', fontSize: 15, fontWeight: '700' }}>
              {formatKES(balanceCents)}
            </Text>
          </View>
        </View>

        {/* Messages */}
        <Text style={[s.sectionLabel, { color: c.subtext }]}>Messages</Text>
        <View style={[s.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          <TouchableOpacity style={s.cardRow} onPress={handleReset} activeOpacity={0.7}>
            <View style={{ flex: 1 }}>
              <Text style={[s.rowLabel, { color: c.text }]}>Restore sample messages</Text>
              <Text style={[s.rowSub, { color: c.subtext }]}>Reset inbox to default</Text>
            </View>
            <ChevronRight size={15} color={c.subtext} />
          </TouchableOpacity>
        </View>

        {/* About */}
        <Text style={[s.sectionLabel, { color: c.subtext }]}>About</Text>
        <View style={[s.card, { backgroundColor: c.surface, borderColor: c.border }]}>
          {[
            { label: 'App', value: 'SMS Messages' },
            { label: 'Version', value: '1.0.0' },
            { label: 'Platform', value: 'Android' },
          ].map((row, idx, arr) => (
            <View key={row.label} style={[s.cardRow, idx < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: c.sep }]}>
              <Text style={[s.rowLabel, { color: c.text }]}>{row.label}</Text>
              <Text style={[s.rowSub, { color: c.subtext }]}>{row.value}</Text>
            </View>
          ))}
        </View>

        {/* Reset */}
        <View style={{ paddingHorizontal: 16, paddingBottom: 32, marginTop: 8 }}>
          <TouchableOpacity onPress={handleReset} style={s.resetBtn} activeOpacity={0.8}>
            <RotateCcw size={15} color="white" />
            <Text style={{ color: 'white', fontSize: 14, fontWeight: '600', marginLeft: 8 }}>Reset App</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  headerTitle: { fontSize: 18, fontWeight: '600' },
  sectionLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, paddingHorizontal: 16, marginTop: 20, marginBottom: 8 },
  themeRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16 },
  themeBtn: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  card: { marginHorizontal: 16, borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 14 },
  rowLabel: { fontSize: 14, fontWeight: '500' },
  rowSub: { fontSize: 12, marginTop: 1 },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#dc2626', paddingVertical: 14, borderRadius: 12 },
});
