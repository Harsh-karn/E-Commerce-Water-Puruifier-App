import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../store/ThemeContext';
import { useAuth } from '../../store/AuthContext';
import { AppInput } from '../../components/ui/AppInput';
import { AppButton } from '../../components/ui/AppButton';
import { GlassCard } from '../../components/ui/GlassCard';
import { RADIUS } from '../../theme/tokens';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { register } = useAuth();

  const [role, setRole] = useState<'customer' | 'dealer'>('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      Alert.alert(
        'Check Details',
        'Please enter name, valid email, phone number, and a password of at least 6 characters.'
      );
      return;
    }
    if (role === 'dealer' && !businessName.trim()) {
      Alert.alert('Business Name Required', 'Dealers must provide their firm/store name.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name,
        email,
        phone,
        password,
        role,
        businessName,
        gstNumber,
        referralCodeInput,
      });
      router.replace('/');
    } catch (err: any) {
      Alert.alert('Registration Failed', err?.message || 'Unable to register account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backRow}>
          <Ionicons name="arrow-back" size={20} color={colors.text} />
          <Text style={[styles.backText, { color: colors.text }]}>Back to Sign In</Text>
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Join as a Retail Customer or apply for Wholesale Dealer pricing.
        </Text>

        <View
          style={[
            styles.roleSwitch,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {(['customer', 'dealer'] as const).map((item) => {
            const active = role === item;
            return (
              <TouchableOpacity
                key={item}
                onPress={() => setRole(item)}
                style={[
                  styles.roleTab,
                  active && { backgroundColor: colors.primary },
                ]}
              >
                <Ionicons
                  name={item === 'customer' ? 'person-outline' : 'business-outline'}
                  size={16}
                  color={active ? colors.primaryText : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.roleLabel,
                    { color: active ? colors.primaryText : colors.textSecondary },
                  ]}
                >
                  {item === 'customer' ? 'Customer' : 'Dealer (Wholesale)'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <GlassCard style={{ padding: 20 }}>
          <AppInput
            label="Full Name"
            placeholder="Aarav Sharma"
            value={name}
            onChangeText={setName}
          />
          <AppInput
            label="Email Address"
            placeholder="aarav@example.com"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <AppInput
            label="Mobile Number"
            placeholder="+91 9876543210"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <AppInput
            label="Password (min 6 chars)"
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {role === 'dealer' && (
            <>
              <AppInput
                label="Business / Firm Name *"
                placeholder="AquaTech Enterprises"
                value={businessName}
                onChangeText={setBusinessName}
              />
              <AppInput
                label="GSTIN (Optional)"
                placeholder="27AABCU9603R1ZM"
                autoCapitalize="characters"
                value={gstNumber}
                onChangeText={setGstNumber}
              />
            </>
          )}

          <AppInput
            label="Referral Code (Optional — Get ₹500 Credit)"
            placeholder="e.g. AQUA4812"
            autoCapitalize="characters"
            value={referralCodeInput}
            onChangeText={setReferralCodeInput}
          />

          <AppButton
            title={role === 'dealer' ? 'Apply for Dealer Account' : 'Create Customer Account'}
            onPress={handleRegister}
            loading={submitting}
          />
        </GlassCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 52,
    paddingBottom: 40,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },
  backText: {
    fontSize: 15,
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
    marginBottom: 18,
  },
  roleSwitch: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: 4,
    marginBottom: 16,
  },
  roleTab: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  roleLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
