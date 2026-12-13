import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CORRECT_PIN = '0723';
const STORAGE_KEY = 'sms_app_unlocked';

interface PinLockProps {
  children: React.ReactNode;
}

export function PinLock({ children }: PinLockProps) {
  const [unlocked, setUnlocked] = useState<boolean | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(val => {
      setUnlocked(val === 'true');
    });
  }, []);

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleDigit = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setError(false);

    if (next.length === 4) {
      if (next === CORRECT_PIN) {
        AsyncStorage.setItem(STORAGE_KEY, 'true')
          .then(() => setTimeout(() => setUnlocked(true), 300))
          .catch(() => {
            setPin('');
            setError(true);
          });
      } else {
        setError(true);
        shake();
        setTimeout(() => { setPin(''); setError(false); }, 800);
      }
    }
  };

  const handleDelete = () => {
    setPin(p => p.slice(0, -1));
    setError(false);
  };

  if (unlocked === null) return null;
  if (unlocked) return <>{children}</>;

  const ROWS = [['1','2','3'],['4','5','6'],['7','8','9'],['','0','⌫']];

  return (
    <View style={s.container}>
      {/* Logo */}
      <View style={s.logoBox}>
        <Text style={s.logoM}>M</Text>
      </View>
      <Text style={s.appName}>SMS Messages</Text>
      <Text style={s.subtitle}>Enter your PIN to continue</Text>

      {/* Dots */}
      <Animated.View style={[s.dots, { transform: [{ translateX: shakeAnim }] }]}>
        {[0,1,2,3].map(i => (
          <View
            key={i}
            style={[
              s.dot,
              pin.length > i && (error ? s.dotError : s.dotFilled),
            ]}
          />
        ))}
      </Animated.View>

      {/* Keypad */}
      <View style={s.keypad}>
        {ROWS.map((row, ri) => (
          <View key={ri} style={s.row}>
            {row.map((d, di) => {
              if (d === '') return <View key={di} style={s.emptyKey} />;
              return (
                <TouchableOpacity
                  key={di}
                  style={[s.key, d === '⌫' && s.deleteKey]}
                  onPress={() => d === '⌫' ? handleDelete() : handleDigit(d)}
                  activeOpacity={0.6}
                >
                  <Text style={[s.keyText, d === '⌫' && s.deleteText]}>{d}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {error && <Text style={s.errorText}>Incorrect PIN. Try again.</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' },
  logoBox: { width: 64, height: 64, borderRadius: 16, backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: '#16a34a', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  logoM: { color: 'white', fontSize: 32, fontWeight: '900' },
  appName: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#9ca3af', marginBottom: 32 },
  dots: { flexDirection: 'row', gap: 16, marginBottom: 40 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#d1d5db', backgroundColor: 'transparent' },
  dotFilled: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  dotError: { backgroundColor: '#ef4444', borderColor: '#ef4444' },
  keypad: { gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  key: { width: 80, height: 56, borderRadius: 16, backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e5e7eb' },
  emptyKey: { width: 80, height: 56 },
  deleteKey: { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb' },
  keyText: { fontSize: 22, fontWeight: '600', color: '#111827' },
  deleteText: { fontSize: 20, color: '#6b7280' },
  errorText: { marginTop: 20, fontSize: 13, color: '#ef4444', fontWeight: '500' },
});
